import connect from '../../../lib/db'
import Project from '../../../models/Project'
import { verify } from '../../../lib/auth'

export default async function handler(req, res) {
  await connect()
  const token = req.headers.authorization?.split(' ')[1]
  const user = verify(token)
  if (!user) return res.status(401).json({ error: 'Unauthorized' })

  const { id } = req.query
  if (req.method === 'GET') {
    const project = await Project.findById(id)
    if (!project) return res.status(404).json({ error: 'Not found' })
    if (String(project.owner) !== String(user.id)) return res.status(403).json({ error: 'Forbidden' })
    return res.json({ project })
  }

  if (req.method === 'PUT') {
    const payload = req.body
    const project = await Project.findById(id)
    if (!project) return res.status(404).json({ error: 'Not found' })
    if (String(project.owner) !== String(user.id)) return res.status(403).json({ error: 'Forbidden' })

    // Only allow updating certain fields
    const allowed = ['title', 'data', 'media', 'videoPath', 'type']
    allowed.forEach(k => {
      if (payload[k] !== undefined) project[k] = payload[k]
    })
    await project.save()
    return res.json({ project })
  }

  return res.status(405).end()
}
