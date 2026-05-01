const jwt = require('jsonwebtoken')
const JWT_SECRET = process.env.JWT_SECRET || 'change_this_secret'

function sign(user) {
  return jwt.sign({ id: user._id, email: user.email }, JWT_SECRET, { expiresIn: '7d' })
}

function verify(token) {
  try {
    return jwt.verify(token, JWT_SECRET)
  } catch (e) {
    return null
  }
}

module.exports = { sign, verify }
