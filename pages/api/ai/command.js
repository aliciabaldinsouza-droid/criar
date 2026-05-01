const { verify } = require('../../../lib/auth')
const connect = require('../../../lib/db')
const { parseCommandToActions, executeActions } = require('../../../lib/aiCore')

export default async function handler(req, res) {
  await connect()
  const token = req.headers.authorization?.split(' ')[1]
  const user = verify(token)
  if (!user) return res.status(401).json({ error: 'Unauthorized' })
  if (req.method !== 'POST') return res.status(405).end()

  const { command, projectId } = req.body
  if (!command || !projectId) return res.status(400).json({ error: 'Missing command or projectId' })

  try {
    const Project = require('../../../models/Project')
    const project = await Project.findById(projectId)
    if (!project) return res.status(404).json({ error: 'Project not found' })

    // parse to actions
    const actions = await parseCommandToActions(user, project, command)

    // preview mode: return planned actions without executing
    if (req.body.preview || req.query.preview === 'true') {
      return res.json({ actions })
    }

    // execute actions
    const results = await executeActions(user, projectId, actions)

    return res.json({ message: 'Executed', actions, results })
  } catch (e) {
    console.error(e)
    return res.status(500).json({ error: 'Command failed', details: e.message || e })
  }
}
