const mongoose = require('mongoose')

let cached = global._mongoClientPromise

if (!cached) {
  cached = global._mongoClientPromise = { conn: null }
}

async function connect() {
  if (cached.conn) return cached.conn
  const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/ai-video-studio'
  if (!MONGODB_URI) throw new Error('Please define the MONGODB_URI environment variable')
  const conn = await mongoose.connect(MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
  })
  cached.conn = conn
  return conn
}

module.exports = connect
