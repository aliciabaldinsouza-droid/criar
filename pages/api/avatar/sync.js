const { verify } = require('../../../lib/auth')
const connect = require('../../../lib/db')
const fs = require('fs')
const path = require('path')
const { createTalkingHead } = require('../../../lib/did')

export default async function handler(req, res) {
  await connect()
  const token = req.headers.authorization?.split(' ')[1]
  const user = verify(token)
  if (!user) return res.status(401).json({ error: 'Unauthorized' })
  if (req.method !== 'POST') return res.status(405).end()

  const { imageDataUrl, imageUrl, audioUrl, projectId, mouthOnly } = req.body
  if (!audioUrl) return res.status(400).json({ error: 'Missing audioUrl' })
  if (!imageDataUrl && !imageUrl) return res.status(400).json({ error: 'Missing image' })

  try {
    let sourceUrl = imageUrl
    if (imageDataUrl) {
      const matches = imageDataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/)
      if (!matches) return res.status(400).json({ error: 'Invalid image data' })
      const ext = (matches[1].split('/')[1] || 'png')
      const buffer = Buffer.from(matches[2], 'base64')
      const uploadsDir = path.join(process.cwd(), 'public', 'uploads')
      if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true })
      const safe = `avatar-${Date.now()}.${ext}`
      const savePath = path.join(uploadsDir, safe)
      fs.writeFileSync(savePath, buffer)
      sourceUrl = `${process.env.NEXT_PUBLIC_API_URL || ''}/uploads/${safe}`
    }

    // Prepare script as audio reference for D-ID
    const script = { audio_url: `${process.env.NEXT_PUBLIC_API_URL || ''}${audioUrl}` }
    const resData = await createTalkingHead({ source_url: sourceUrl, script, voice: null })

    // Optionally we could try to request minimal movement; for now rely on D-ID options
    const Project = require('../../../models/Project')
    const project = await Project.findById(projectId)
    if (project) {
      project.media = project.media || []
      project.media.push(resData)
      await project.save()
    }

    return res.json({ url: resData })
  } catch (e) {
    console.error(e)
    return res.status(500).json({ error: 'Avatar sync failed', details: e.message || e })
  }
}
