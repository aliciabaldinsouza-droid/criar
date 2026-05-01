import connect from '../../../lib/db'
import Project from '../../../models/Project'
import { verify } from '../../../lib/auth'

export default async function handler(req, res) {
  await connect()
  const token = req.headers.authorization?.split(' ')[1]
  const user = verify(token)
  if (!user) return res.status(401).json({ error: 'Unauthorized' })

  if (req.method === 'GET') {
    const projects = await Project.find({ owner: user.id }).sort({ createdAt: -1 })
    return res.json({ projects })
  }

  if (req.method === 'POST') {
    const { title, data, videoPath } = req.body
    const project = await Project.create({ title, data, videoPath, owner: user.id })
    return res.status(201).json({ project })
  }

  return res.status(405).end()
}
