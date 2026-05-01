/*
  Migration script (manual run): copy Projects and Users from MongoDB to Supabase.
  Requirements:
    - Set MONGO_URI, SUPABASE_URL, SUPABASE_KEY env vars
    - Run: node scripts/migrate-to-supabase.js
  This script is best-effort and idempotent for simple datasets.
*/

const mongoose = require('mongoose')
const supabase = require('../lib/supabase')
const Project = require('../models/Project')
const User = require('../models/User')

async function main() {
  const mongoUri = process.env.MONGO_URI
  if (!mongoUri) throw new Error('Please set MONGO_URI')
  await mongoose.connect(mongoUri, { useNewUrlParser: true, useUnifiedTopology: true })
  console.log('Connected to MongoDB')

  // Users
  const users = await User.find({}).lean()
  console.log(`Found ${users.length} users`) 
  for (const u of users) {
    const { id } = await supabase.from('users').upsert({ id: String(u._id), email: u.email, name: u.name || null }).select('id')
  }

  // Projects
  const projects = await Project.find({}).lean()
  console.log(`Found ${projects.length} projects`)
  for (const p of projects) {
    const row = {
      id: String(p._id),
      title: p.title || 'Untitled',
      owner: String(p.owner || ''),
      type: p.type || 'project',
      data: JSON.stringify(p.data || {}),
      media: JSON.stringify(p.media || []),
      videoPath: p.videoPath || null,
      createdAt: p.createdAt || new Date()
    }
    await supabase.from('projects').upsert(row).select('id')
  }

  console.log('Migration finished')
  process.exit(0)
}

main().catch(e=>{ console.error(e); process.exit(1) })
