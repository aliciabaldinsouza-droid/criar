// Simple AI assistant placeholder. Integrate with OpenAI or other LLM provider.
const { verify } = require('../../../lib/auth')
const connect = require('../../../lib/db')
const { chatCompletion, transcribeAudio } = require('../../../lib/openai')
const fs = require('fs')
const path = require('path')

export default async function handler(req, res) {
  await connect()
  const token = req.headers.authorization?.split(' ')[1]
  const user = verify(token)
  if (!user) return res.status(401).json({ error: 'Unauthorized' })
  if (req.method !== 'POST') return res.status(405).end()

  const { message, attachment } = req.body
  if (!message && !attachment) return res.status(400).json({ error: 'Missing message or attachment' })

  // Fetch recent user projects to provide context and avoid repetition
  let userHistory = ''
  try {
    const Project = require('../../../models/Project')
    const recent = await Project.find({ owner: user.id }).sort({ createdAt: -1 }).limit(10)
    if (recent.length) {
      userHistory = recent.map(r => `${r.title} (${r.type || 'project'})`).join('; ')
    }
  } catch (e) {
    console.error('Error loading projects for user context', e)
  }

  // Build a creative system prompt that forces uniqueness and variety and provides tone examples
  const systemPrompt = `Você é um assistente criativo de multimídia. Sempre gere ideias, roteiros e ajustes originais e variados para cada usuário. Não repita formatos já usados pelo usuário (lista: ${userHistory || 'nenhum'}). Adapte o tom ao pedido do usuário, sugira elementos visuais, cores, estilo e narração. Priorize originalidade e surpreenda com opções distintas. Exemplos de tom/estilo: Dramático (contraste alto, trilha intensa), Minimalista (limpo, tipografia), Desenho/Cartoon (cores saturadas, movimentos exagerados), Cinemático (gradação, vocais profundos), Documentário (sério, informativo).`

  let messages = [{ role: 'system', content: systemPrompt }]

  // Save and describe attachment if present
  if (attachment && attachment.data && attachment.filename) {
    try {
      const uploadsDir = path.join(process.cwd(), 'public', 'uploads')
      if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true })
      const safeName = `${Date.now()}-${attachment.filename}`
      const filePath = path.join(uploadsDir, safeName)
      const buffer = Buffer.from(attachment.data, 'base64')
      fs.writeFileSync(filePath, buffer)

      if (attachment.type && attachment.type.startsWith('audio')) {
        try {
          const text = await transcribeAudio(filePath)
          messages.push({ role: 'user', content: `O usuário enviou um áudio. Transcrição: ${text}` })
        } catch (e) {
          messages.push({ role: 'user', content: `O usuário enviou um áudio em /uploads/${safeName}. A transcrição falhou.` })
        }
      } else if (attachment.type && attachment.type.startsWith('image')) {
        messages.push({ role: 'user', content: `O usuário enviou uma imagem em /uploads/${safeName}. Descreva como usá-la criativamente.` })
      } else {
        messages.push({ role: 'user', content: `O usuário enviou um arquivo em /uploads/${safeName}.` })
      }
    } catch (e) {
      console.error('Attachment save error', e)
    }
  }

  if (message) messages.push({ role: 'user', content: message })

  try {
    // Use higher temperature for creativity
    const ai = await chatCompletion(messages, { temperature: 0.95, max_tokens: 800 })
    const reply = ai.choices?.[0]?.message?.content || 'Sem resposta'
    return res.json({ reply })
  } catch (e) {
    console.error(e.message || e)
    return res.status(500).json({ error: 'AI error', details: e.message })
  }
}
