import fs from 'fs'
import path from 'path'
import connect from '../../../lib/db'
import Project from '../../../models/Project'
import { verify } from '../../../lib/auth'

export default async function handler(req, res) {
  await connect()
  const token = req.headers.authorization?.split(' ')[1]
  const user = verify(token)
  if (!user) return res.status(401).json({ error: 'Unauthorized' })
  if (req.method !== 'POST') return res.status(405).end()
  const { prompt } = req.body
  if (!prompt) return res.status(400).json({ error: 'Missing prompt' })

  // MVP placeholder: create a tiny data URL PNG using text (not a real image generator).
  const uploadsDir = path.join(process.cwd(), 'public', 'uploads')
  if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true })
  const filename = `image-${Date.now()}.png`
  const filePath = path.join(uploadsDir, filename)
  // Save a simple text file as placeholder for image. Replace with real AI integration.
  fs.writeFileSync(filePath, `Placeholder image for prompt: ${prompt}`)

  const project = await Project.create({ title: `Imagem: ${prompt.slice(0,40)}`, owner: user.id, type: 'image', media: [`/uploads/${filename}`] })
  return res.status(201).json({ url: `/uploads/${filename}`, project })
}
