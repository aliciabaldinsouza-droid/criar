const { verify } = require('../../../lib/auth')
const connect = require('../../../lib/db')
const { chatCompletion } = require('../../../lib/openai')
const Project = require('../../../models/Project')

export default async function handler(req, res) {
  await connect()
  const token = req.headers.authorization?.split(' ')[1]
  const user = verify(token)
  if (!user) return res.status(401).json({ error: 'Unauthorized' })
  if (req.method !== 'POST') return res.status(405).end()

  const { project } = req.body
  if (!project) return res.status(400).json({ error: 'Missing project' })

  try {
    // Build a rich prompt asking for creative, unique edits and concrete suggestions
    const userRecent = await Project.find({ owner: user.id }).sort({ createdAt: -1 }).limit(8)
    const history = userRecent.map(p => `${p.title} (${p.type || 'project'})`).join('; ')

    const system = `Você é um editor criativo multimídia. Gere uma versão melhorada do roteiro e sugestões visuais únicas. Evite repetir os formatos do usuário (lista: ${history || 'nenhum'}). Seja prático: proponha mudanças no texto, corte sugestões, vozes sugeridas, paletas de cor, transições e cenas. Exemplos de tom/estilo que você pode usar como referência: (1) Dramático — cortes fortes, contraste alto, música intensa; (2) Minimalista — fundo limpo, tipografia forte, transições suaves; (3) Desenho/Cartoon — cores saturadas, movimentos exagerados, personagens caricatos; (4) Cinemático — gradação de cores, vocais profundos, cortes largos; (5) Documentário — tom sóbrio, narração clara, imagens reais.`
    const messages = [
      { role: 'system', content: system },
      { role: 'user', content: `Projeto atual: ${project.title}. Dados: ${JSON.stringify(project.data || {})}` }
    ]

    const ai = await chatCompletion(messages, { temperature: 0.92, max_tokens: 700 })
    const reply = ai.choices?.[0]?.message?.content || ''

    // Attempt to parse the AI reply for a new text section using simple heuristics
    const editedTextMatch = reply.match(/\n?TEXTO REESCRITO:\s*([\s\S]*)/i)
    const editedText = editedTextMatch ? editedTextMatch[1].trim() : (project.data?.text ? `${project.data.text}\n\n(Melhorado pela IA)` : project.data?.text)

    const suggestions = { raw: reply }

    // save edited text back to project (but keep original)
    const proj = await Project.findById(project._id)
    if (proj) {
      proj.data = proj.data || {}
      proj.data.prev_text = proj.data.text || proj.data.prev_text || ''
      proj.data.text = editedText
      proj.data.suggestions = suggestions
      await proj.save()
    }

    return res.json({ edited: proj || project, suggestions })
  } catch (e) {
    console.error(e)
    return res.status(500).json({ error: 'AI edit error', details: e.message || e })
  }
}
