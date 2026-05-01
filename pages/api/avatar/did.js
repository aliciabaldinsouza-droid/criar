import { createTalkingHead } from '../../../lib/did'
import path from 'path'
import fs from 'fs'
import connect from '../../../lib/db'
import Project from '../../../models/Project'
import { verify } from '../../../lib/auth'

export const config = { api: { bodyParser: { sizeLimit: '200mb' } } }

export default async function handler(req, res) {
  await connect()
  const token = req.headers.authorization?.split(' ')[1]
  const user = verify(token)
  if (!user) return res.status(401).json({ error: 'Unauthorized' })
  if (req.method !== 'POST') return res.status(405).end()

  const { imageUrl, imageData, script, voice, projectId } = req.body
  if (!imageUrl && !imageData) return res.status(400).json({ error: 'Missing image' })

  try {
    let sourceUrl = imageUrl
    if (!sourceUrl && imageData) {
      // save base64 image
      const uploadsDir = path.join(process.cwd(), 'public', 'uploads')
      if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true })
      const filename = `avatar-${Date.now()}.png`
      const filePath = path.join(uploadsDir, filename)
      const buffer = Buffer.from(imageData, 'base64')
      fs.writeFileSync(filePath, buffer)
      sourceUrl = `/uploads/${filename}`
    }

    const result = await createTalkingHead({ source_url: `${process.env.NEXT_PUBLIC_API_URL || ''}${sourceUrl}`, script: script || 'Olá', voice })

    // If result is URL, optionally attach to project
    if (projectId) {
      const project = await Project.findById(projectId)
      if (project && typeof result === 'string') {
        project.media = project.media || []
        project.media.push(result)
        await project.save()
      }
    }

    return res.json({ result })
  } catch (e) {
    console.error(e.message || e)
    return res.status(500).json({ error: 'D-ID error', details: e.message })
  }
}
