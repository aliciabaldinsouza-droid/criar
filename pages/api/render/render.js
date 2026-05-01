import connect from '../../../lib/db'
import Project from '../../../models/Project'
import { verify } from '../../../lib/auth'
import fs from 'fs'
import path from 'path'
import ffmpeg from 'fluent-ffmpeg'

export const config = { api: { bodyParser: { sizeLimit: '200mb' } } }

export default async function handler(req, res) {
  await connect()
  const token = req.headers.authorization?.split(' ')[1]
  const user = verify(token)
  if (!user) return res.status(401).json({ error: 'Unauthorized' })
  if (req.method !== 'POST') return res.status(405).end()

  const { projectId, avatarUrl, audioUrl } = req.body
  if (!projectId || !avatarUrl || !audioUrl) return res.status(400).json({ error: 'Missing fields' })

  try {
    const tmpDir = path.join(process.cwd(), 'tmp')
    if (!fs.existsSync(tmpDir)) fs.mkdirSync(tmpDir, { recursive: true })

    // download avatar and audio (simple fetch)
    const fetchFile = async (url, dest) => {
      const axios = require('axios')
      const writer = fs.createWriteStream(dest)
      const res = await axios.get(url.startsWith('http') ? url : `${process.env.NEXT_PUBLIC_API_URL || ''}${url}`, { responseType: 'stream' })
      await new Promise((resolve, reject) => {
        res.data.pipe(writer)
        writer.on('finish', resolve)
        writer.on('error', reject)
      })
    }

    const avatarPath = path.join(tmpDir, `avatar-${Date.now()}.mp4`)
    const audioPath = path.join(tmpDir, `audio-${Date.now()}.mp3`)
    await fetchFile(avatarUrl, avatarPath)
    await fetchFile(audioUrl, audioPath)

    const outDir = path.join(process.cwd(), 'public', 'videos')
    if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true })
    const outName = `render-${Date.now()}.mp4`
    const outPath = path.join(outDir, outName)

    // If ffmpeg binary path provided, configure
    if (process.env.FFMPEG_PATH) ffmpeg.setFfmpegPath(process.env.FFMPEG_PATH)

    await new Promise((resolve, reject) => {
      ffmpeg()
        .input(avatarPath)
        .input(audioPath)
        .outputOptions(['-c:v copy', '-c:a aac', '-map 0:v:0', '-map 1:a:0'])
        .on('end', resolve)
        .on('error', reject)
        .save(outPath)
    })

    // Attach to project
    const project = await Project.findById(projectId)
    if (project) {
      project.videoPath = `/videos/${outName}`
      project.media = project.media || []
      project.media.push(`/videos/${outName}`)
      await project.save()
    }

    // cleanup tmp files
    try { fs.unlinkSync(avatarPath) } catch (e) {}
    try { fs.unlinkSync(audioPath) } catch (e) {}

    return res.json({ url: `/videos/${outName}`, project })
  } catch (e) {
    console.error(e)
    return res.status(500).json({ error: 'Render error', details: e.message || e })
  }
}
