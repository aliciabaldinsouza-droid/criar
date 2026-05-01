const { verify } = require('../../../lib/auth')
const connect = require('../../../lib/db')
const { textToSpeech } = require('../../../lib/elevenlabs')
const fs = require('fs')
const path = require('path')

export default async function handler(req, res) {
  await connect()
  const token = req.headers.authorization?.split(' ')[1]
  const user = verify(token)
  if (!user) return res.status(401).json({ error: 'Unauthorized' })
  if (req.method !== 'POST') return res.status(405).end()

  const { text, voice, rate, volume, pitch, preview, projectId } = req.body
  if (!text) return res.status(400).json({ error: 'Missing text' })

  try {
    const uploadsDir = path.join(process.cwd(), 'public', 'uploads')
    if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true })
    const filename = `tts-${Date.now()}.mp3`
    const savePath = path.join(uploadsDir, filename)

    const options = { rate: rate || 1, volume: volume || 1, pitch: pitch || 1 }
    await textToSpeech(text, voice || 'alloy', savePath, options)

    const publicPath = `/uploads/${filename}`

    if (preview) {
      // return short preview URL (first 8 seconds) - for simplicity return full file and client can play part
      return res.json({ url: publicPath })
    }

    // attach to project if provided
    if (projectId) {
      const Project = require('../../../models/Project')
      const project = await Project.findById(projectId)
      if (project) {
        project.media = project.media || []
        project.media.push(publicPath)
        await project.save()
      }
    }

    return res.json({ url: publicPath })
  } catch (e) {
    console.error(e)
    return res.status(500).json({ error: 'TTS generation failed', details: e.message || e })
  }
}
