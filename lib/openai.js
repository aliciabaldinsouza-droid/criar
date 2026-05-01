const { Configuration, OpenAIApi } = require('openai')

const OPENAI_KEY = process.env.OPENAI_KEY
let client = null
if (OPENAI_KEY) {
  const configuration = new Configuration({ apiKey: OPENAI_KEY })
  client = new OpenAIApi(configuration)
}

/**
 * messages: [{role, content}]
 * options: { model, temperature, max_tokens }
 */
async function chatCompletion(messages, options = {}) {
  if (!client) throw new Error('OPENAI_KEY not configured')
  const model = options.model || 'gpt-4o-mini'
  const temperature = typeof options.temperature === 'number' ? options.temperature : 0.9
  const params = { model, messages, temperature }
  if (options.max_tokens) params.max_tokens = options.max_tokens
  const res = await client.createChatCompletion(params)
  return res.data
}

async function transcribeAudio(filePath) {
  if (!client) throw new Error('OPENAI_KEY not configured')
  const fs = require('fs')
  const stream = fs.createReadStream(filePath)
  try {
    const resp = await client.createTranscription(stream, 'whisper-1')
    return resp.data?.text || resp?.data || ''
  } catch (e) {
    throw e
  }
}

async function chatWithSystem(systemPrompt, userMessage, options = {}) {
  const messages = [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userMessage }
  ]
  const res = await chatCompletion(messages, options)
  return res
}

async function generateImage(prompt, size = '1024x1024') {
  if (!client) throw new Error('OPENAI_KEY not configured')
  try {
    const resp = await client.createImage({ prompt, n: 1, size })
    const url = resp.data?.data?.[0]?.url
    return url
  } catch (e) {
    throw e
  }
}

module.exports = { chatCompletion, chatWithSystem, generateImage, transcribeAudio }

