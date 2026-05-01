import { textToSpeech } from '../../../lib/elevenlabs'
import path from 'path'
import fs from 'fs'
import connect from '../../../lib/db'
import Project from '../../../models/Project'
import { verify } from '../../../lib/auth'

export const config = { api: { bodyParser: { sizeLimit: '50mb' } } }

export default async function handler(req, res) {
  await connect()
  const token = req.headers.authorization?.split(' ')[1]
  const user = verify(token)
  if (!user) return res.status(401).json({ error: 'Unauthorized' })
  if (req.method !== 'POST') return res.status(405).end()

  const { text, voice, projectId } = req.body
  if (!text) return res.status(400).json({ error: 'Missing text' })

  try {
    const uploadsDir = path.join(process.cwd(), 'public', 'uploads')
    if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true })
    const filename = `tts-${Date.now()}.mp3`
    const savePath = path.join(uploadsDir, filename)
    // call elevenlabs wrapper
    // voice param may be an id from the voices list
    const saved = await textToSpeech(text, voice || 'alloy', savePath)
    // if projectId provided, attach to project
    if (projectId) {
      const project = await Project.findById(projectId)
      if (project) {
        project.media = project.media || []
        project.media.push(`/uploads/${filename}`)
        await project.save()
      }
    }

    return res.json({ url: `/uploads/${filename}` })
  } catch (e) {
    console.error(e.message || e)
    return res.status(500).json({ error: 'TTS error', details: e.message })
  }
}
