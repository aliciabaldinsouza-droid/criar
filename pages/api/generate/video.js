import connect from '../../../lib/db'
import Project from '../../../models/Project'
import { verify } from '../../../lib/auth'
import fs from 'fs'
import path from 'path'

export const config = {
  api: {
    bodyParser: { sizeLimit: '50mb' }
  }
}

export default async function handler(req, res) {
  await connect()
  const token = req.headers.authorization?.split(' ')[1]
  const user = verify(token)
  if (!user) return res.status(401).json({ error: 'Unauthorized' })

  if (req.method !== 'POST') return res.status(405).end()
  const { title, text } = req.body
  if (!title || !text) return res.status(400).json({ error: 'Missing fields' })

  // MVP: Create a placeholder "video" file containing the text. Replace with real AI + ffmpeg pipeline.
  const uploadsDir = path.join(process.cwd(), 'public', 'videos')
  if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true })
  const filename = `video-${Date.now()}.mp4`
  const filePath = path.join(uploadsDir, filename)
  fs.writeFileSync(filePath, `Placeholder video for project: ${title}\n\n${text}`)

  const project = await Project.create({ title, data: { text }, videoPath: `/videos/${filename}`, owner: user.id })
  return res.status(201).json({ project, download: `/videos/${filename}` })
}
