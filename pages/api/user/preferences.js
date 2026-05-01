const { verify } = require('../../../lib/auth')
const connect = require('../../../lib/db')
const User = require('../../../models/User')

export default async function handler(req, res) {
  await connect()
  const token = req.headers.authorization?.split(' ')[1]
  const user = verify(token)
  if (!user) return res.status(401).json({ error: 'Unauthorized' })

  if (req.method === 'GET') {
    const u = await User.findById(user.id)
    if (!u) return res.status(404).json({ error: 'User not found' })
    return res.json({ preferences: u.preferences || {} })
  }

  if (req.method === 'PUT') {
    const body = req.body || {}
    const u = await User.findById(user.id)
    if (!u) return res.status(404).json({ error: 'User not found' })
    u.preferences = Object.assign({}, u.preferences || {}, body)
    await u.save()
    return res.json({ preferences: u.preferences })
  }

  return res.status(405).end()
}
