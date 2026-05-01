const axios = require('axios')
const fs = require('fs')
const path = require('path')

const ELEVEN_KEY = process.env.ELEVENLABS_KEY
const ELEVEN_API = 'https://api.elevenlabs.io/v1'

const ffmpeg = require('fluent-ffmpeg')

async function textToSpeech(text, voice = 'alloy', savePath = null, options = {}) {
  if (!ELEVEN_KEY) throw new Error('ELEVENLABS_KEY not configured')
  const url = `${ELEVEN_API}/text-to-speech/${voice}`
  const headers = { 'xi-api-key': ELEVEN_KEY, Accept: 'audio/mpeg', 'Content-Type': 'application/json' }
  const body = { text }
  // pass through simple options if supported by API
  if (options.voice_settings) body.voice_settings = options.voice_settings
  const res = await axios.post(url, body, { headers, responseType: 'arraybuffer' })
  const buffer = Buffer.from(res.data)
  if (savePath) {
    const dir = path.dirname(savePath)
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
    fs.writeFileSync(savePath, buffer)

    // post-process for rate/volume adjustments when requested
    if (options.rate || options.volume || options.pitch) {
      const tmp = `${savePath}.tmp.mp3`
      fs.writeFileSync(tmp, buffer)
      await new Promise((resolve, reject) => {
        let cmd = ffmpeg(tmp).audioCodec('libmp3lame')
        if (options.rate && options.rate !== 1) {
          // change tempo without altering pitch using atempo (supported range 0.5-2.0)
          const atempo = Math.max(0.5, Math.min(2.0, options.rate))
          cmd = cmd.audioFilters(`atempo=${atempo}`)
        }
        if (options.volume && options.volume !== 1) {
          cmd = cmd.audioFilters(`volume=${options.volume}`)
        }
        // note: pitch shifting is complex; use asetrate approach as a simple approximation if provided
        if (options.pitch && options.pitch !== 1) {
          cmd = cmd.audioFilters(`asetrate=44100*${options.pitch},aresample=44100`)
        }
        cmd.on('end', () => {
          try { fs.unlinkSync(tmp) } catch (e) {}
          resolve()
        }).on('error', (err) => reject(err)).save(savePath)
      })
    }

    return savePath
  }
  return buffer
}

async function getVoices() {
  if (!ELEVEN_KEY) throw new Error('ELEVENLABS_KEY not configured')
  const url = `${ELEVEN_API}/voices`
  const headers = { 'xi-api-key': ELEVEN_KEY }
  const res = await axios.get(url, { headers })
  // return array of { id, name, category, preview_url }
  return res.data || []
}

module.exports = { textToSpeech, getVoices }

