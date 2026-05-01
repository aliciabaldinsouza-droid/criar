const axios = require('axios')
const fs = require('fs')
const path = require('path')

const D_ID_KEY = process.env.D_ID_API_KEY
const D_ID_API = 'https://api.d-id.com'

async function createTalkingHead({ source_url, script, voice = null }) {
  if (!D_ID_KEY) throw new Error('D_ID_API_KEY not configured')
  const url = `${D_ID_API}/v1/talks`
  const headers = { Authorization: `Bearer ${D_ID_KEY}`, 'Content-Type': 'application/json' }
  let body = { source_url }

  // script may be a string (text) or an object { type: 'audio', audio_url: '...' } or { type: 'text', input: '...' }
  if (typeof script === 'string') {
    body.script = { type: 'text', input: script }
  } else if (script && typeof script === 'object') {
    if (script.audio_url) body.script = { type: 'audio', audio_url: script.audio_url }
    else if (script.type === 'text') body.script = { type: 'text', input: script.input }
    else body.script = script
  } else {
    body.script = { type: 'text', input: 'Olá' }
  }

  if (voice) body.voice = voice
  const res = await axios.post(url, body, { headers })
  const id = res.data?.id || res.data?.result?.id
  if (!id) return res.data

  // Polling for result
  const statusUrl = `${D_ID_API}/v1/talks/${id}`
  for (let i = 0; i < 30; i++) {
    await new Promise(r => setTimeout(r, 2000))
    const statusRes = await axios.get(statusUrl, { headers })
    if (statusRes.data?.status === 'done' && statusRes.data?.result_url) {
      return statusRes.data.result_url
    }
  }
  return { id, message: 'Processing, check later' }
}

module.exports = { createTalkingHead }
