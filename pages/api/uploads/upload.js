import fs from 'fs'
import path from 'path'
import { verify } from '../../../lib/auth'
import connect from '../../../lib/db'
import Project from '../../../models/Project'

export const config = { api: { bodyParser: { sizeLimit: '100mb' } } }

export default async function handler(req, res) {
  await connect()
  const token = req.headers.authorization?.split(' ')[1]
  const user = verify(token)
  if (!user) return res.status(401).json({ error: 'Unauthorized' })
  if (req.method !== 'POST') return res.status(405).end()

  const { filename, data, title, type } = req.body
  if (!filename || !data) return res.status(400).json({ error: 'Missing file data' })

  const uploadsDir = path.join(process.cwd(), 'public', 'uploads')
  if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true })
  const safeName = `${Date.now()}-${filename}`
  const filePath = path.join(uploadsDir, safeName)
  const buffer = Buffer.from(data, 'base64')
  fs.writeFileSync(filePath, buffer)

  const project = await Project.create({ title: title || filename, owner: user.id, type: type || 'asset', media: [`/uploads/${safeName}`] })
  return res.status(201).json({ url: `/uploads/${safeName}`, project })
}
