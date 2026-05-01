const mongoose = require('mongoose')

const ProjectSchema = new mongoose.Schema({
  title: { type: String, required: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  type: { type: String, default: 'project' }, // 'video' | 'image' | 'presentation' | 'asset'
  data: { type: Object, default: {} },
  media: { type: [String], default: [] },
  videoPath: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now }
})

module.exports = mongoose.models.Project || mongoose.model('Project', ProjectSchema)
