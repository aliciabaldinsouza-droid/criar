const { getVoices } = require('../../../lib/elevenlabs')
const connect = require('../../../lib/db')
const { verify } = require('../../../lib/auth')

export default async function handler(req, res) {
  await connect()
  const token = req.headers.authorization?.split(' ')[1]
  const user = verify(token)
  if (!user) return res.status(401).json({ error: 'Unauthorized' })
  if (req.method !== 'GET') return res.status(405).end()
  try {
    const voices = await getVoices()
    return res.json({ voices })
  } catch (e) {
    console.error(e)
    return res.status(500).json({ error: 'Failed to fetch voices', details: e.message || e })
  }
}
