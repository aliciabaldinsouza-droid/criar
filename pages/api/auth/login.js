import connect from '../../../lib/db'
import User from '../../../models/User'
import bcrypt from 'bcryptjs'
import { sign } from '../../../lib/auth'

export default async function handler(req, res) {
  await connect()
  if (req.method !== 'POST') return res.status(405).end()
  const { email, password } = req.body
  
  // Local DB auth (Mongo). Supabase auth can be handled on the client via `lib/supabaseClient`.
  const user = await User.findOne({ email })
  if (!user) return res.status(401).json({ error: 'Invalid credentials' })
  const ok = bcrypt.compareSync(password, user.passwordHash)
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' })
  const token = sign(user)
  return res.json({ token, user: { id: user._id, name: user.name, email: user.email } })
}
