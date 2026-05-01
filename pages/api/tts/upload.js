const { verify } = require('../../../lib/auth')
const connect = require('../../../lib/db')
const fs = require('fs')
const path = require('path')

export default async function handler(req, res) {
  await connect()
  const token = req.headers.authorization?.split(' ')[1]
  const user = verify(token)
  if (!user) return res.status(401).json({ error: 'Unauthorized' })
  if (req.method !== 'POST') return res.status(405).end()

  const { dataUrl, filename, projectId } = req.body
  if (!dataUrl) return res.status(400).json({ error: 'Missing dataUrl' })

  try {
    const matches = dataUrl.match(/^data:(audio\/[a-zA-Z0-9.+-]+);base64,(.+)$/)
    if (!matches) return res.status(400).json({ error: 'Invalid dataUrl' })
    const ext = (matches[1].split('/')[1] || 'wav')
    const buffer = Buffer.from(matches[2], 'base64')
    const uploadsDir = path.join(process.cwd(), 'public', 'uploads')
    if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true })
    const safe = filename ? `${Date.now()}-${filename}` : `upload-${Date.now()}.${ext}`
    const savePath = path.join(uploadsDir, safe)
    fs.writeFileSync(savePath, buffer)

    const publicPath = `/uploads/${safe}`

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
    return res.status(500).json({ error: 'Upload failed', details: e.message || e })
  }
}
