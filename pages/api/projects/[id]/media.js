const connect = require('../../../../lib/db')
const { verify } = require('../../../../lib/auth')
const Project = require('../../../../models/Project')

export default async function handler(req, res) {
  await connect()
  const token = req.headers.authorization?.split(' ')[1]
  const user = verify(token)
  if (!user) return res.status(401).json({ error: 'Unauthorized' })
  const { id } = req.query
  if (!id) return res.status(400).json({ error: 'Missing project id' })

  if (req.method === 'POST') {
    const { path } = req.body
    if (!path) return res.status(400).json({ error: 'Missing path' })
    try {
      const project = await Project.findById(id)
      if (!project) return res.status(404).json({ error: 'Project not found' })
      project.media = project.media || []
      project.media.push(path)
      await project.save()
      return res.json({ project })
    } catch (e) { console.error(e); return res.status(500).json({ error: 'Failed to add media' }) }
  }

  if (req.method === 'PUT') {
    const { oldPath, newPath } = req.body
    if (!oldPath || !newPath) return res.status(400).json({ error: 'Missing paths' })
    try {
      const project = await Project.findById(id)
      if (!project) return res.status(404).json({ error: 'Project not found' })
      project.media = project.media || []
      const idx = project.media.indexOf(oldPath)
      if (idx === -1) return res.status(404).json({ error: 'Old path not found' })
      project.media[idx] = newPath
      await project.save()
      return res.json({ project })
    } catch (e) { console.error(e); return res.status(500).json({ error: 'Failed to replace media' }) }
  }

  return res.status(405).end()
}
