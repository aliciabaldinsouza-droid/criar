import connect from '../../../lib/db'
import User from '../../../models/User'
import bcrypt from 'bcryptjs'

export default async function handler(req, res) {
  await connect()
  if (req.method !== 'POST') return res.status(405).end()
  const { name, email, password } = req.body
  if (!email || !password || !name) return res.status(400).json({ error: 'Missing fields' })
  const exist = await User.findOne({ email })
  if (exist) return res.status(400).json({ error: 'User exists' })
  const salt = await bcrypt.genSalt(10)
  const passwordHash = await bcrypt.hash(password, salt)
  const user = await User.create({ name, email, passwordHash })
  return res.status(201).json({ id: user._id, email: user.email, name: user.name })
}
