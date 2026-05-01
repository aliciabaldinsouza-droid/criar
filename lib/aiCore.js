const { chatCompletion } = require('./openai')
const { generateImage, transcribeAudio } = require('./openai')
const { textToSpeech } = require('./elevenlabs')
const { createTalkingHead } = require('./did')
const fs = require('fs')
const path = require('path')
const axios = require('axios')
const Project = require('../models/Project')

// Helper: save remote URL or base64 to uploads and return public path
async function saveBufferToUploads(buffer, filename) {
  const uploadsDir = path.join(process.cwd(), 'public', 'uploads')
  if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true })
  const safe = `${Date.now()}-${filename}`
  const filePath = path.join(uploadsDir, safe)
  fs.writeFileSync(filePath, buffer)
  return `/uploads/${safe}`
}

async function fetchAndSaveUrl(url, filename) {
  const res = await axios.get(url, { responseType: 'arraybuffer' })
  return await saveBufferToUploads(Buffer.from(res.data), filename)
}

async function parseCommandToActions(user, project, command) {
  // Gather short session history from project to provide context and avoid repetition
  const history = (project && project.data && project.data.sessionHistory) ? project.data.sessionHistory.slice(-10) : []

  // Ask OpenAI to produce structured response (JSON actions)
  const system = `Você é um assistente que transforma comandos do usuário em um array JSON de ações concretas para um editor multimídia. Responda apenas com JSON válido no formato: { "actions": [ {"type":"update_text"|"replace_image"|"change_color"|"generate_tts"|"create_avatar"|"render"|"suggest","priority":number,"params":{...} } ] }. Use o campo \"priority\" (1-10) para indicar ordem de execução quando houver múltiplas ações. Não altere partes não solicitadas. Inclua apenas ações necessárias. Exemplos:\n{ "actions": [ { "type": "update_text", "priority": 5, "params": { "text": "Texto reescrito..." } }, { "type": "replace_image", "priority": 7, "params": { "prompt": "imagem moderna minimalista" } } ] }`

  const userMsg = `Usuário: "${command}"\nProjeto título: "${project?.title || ''}". Histórico recente: ${history.map(h=>h.command||h.summary||h.action||'').join(' | ')}. Forneça ações JSON.`

  const ai = await chatCompletion([{ role: 'system', content: system }, { role: 'user', content: userMsg }], { temperature: 0.95, max_tokens: 800 })
  const text = ai.choices?.[0]?.message?.content || ai.choices?.[0]?.text || ''
  try {
    // Try to find JSON in reply
    const jsonStart = text.indexOf('{')
    const jsonText = jsonStart >= 0 ? text.slice(jsonStart) : text
    const parsed = JSON.parse(jsonText)
    // normalize priority and params
    const actions = (parsed.actions || []).map(a => ({ type: a.type, priority: a.priority || 5, params: a.params || {} }))
    // sort by priority desc (higher first)
    actions.sort((x,y)=> (y.priority||0)-(x.priority||0))
    return actions
  } catch (e) {
    // fallback: single suggest action
    return [{ type: 'suggest', priority: 5, params: { message: text } }]
  }
}

async function executeActions(user, projectId, actions) {
  const project = await Project.findById(projectId)
  if (!project) throw new Error('Project not found')
  const results = []
  for (const a of actions) {
    const t = a.type
    const p = a.params || {}
    if (t === 'update_text') {
      project.data = project.data || {}
      const prev = project.data.text || ''
      project.data.prev_text = prev
      project.data.text = p.text || project.data.text
      await project.save()
      results.push({ action: t, ok: true, info: 'Texto atualizado', revert: { type: 'restore_text', prev_text: prev } })
    } else if (t === 'change_color') {
      project.data = project.data || {}
      const prevColor = project.data.color || null
      project.data.prev_color = prevColor
      project.data.color = p.color
      await project.save()
      results.push({ action: t, ok: true, info: `Cor alterada para ${p.color}`, revert: { type: 'restore_color', prev_color: prevColor } })
    } else if (t === 'replace_image') {
      // generate image via OpenAI and save
      const imgUrl = await generateImage(p.prompt || p.description || 'illustration')
      const saved = await fetchAndSaveUrl(imgUrl, 'generated.png')
      project.media = project.media || []
      project.media.push(saved)
      await project.save()
      results.push({ action: t, ok: true, info: `Imagem gerada e adicionada: ${saved}`, revert: { type: 'remove_media', path: saved } })
    } else if (t === 'generate_tts') {
      // call elevenlabs
      const text = p.text || project.data?.text || ''
      const voice = p.voice || (project.data && project.data.narrator) || 'alloy'
      const uploadsDir = path.join(process.cwd(), 'public', 'uploads')
      if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true })
      const filename = `tts-${Date.now()}.mp3`
      const savePath = path.join(uploadsDir, filename)
      await textToSpeech(text, voice, savePath)
      project.media = project.media || []
      const mediaPath = `/uploads/${filename}`
      project.media.push(mediaPath)
      await project.save()
      results.push({ action: t, ok: true, info: `Áudio gerado: ${mediaPath}`, revert: { type: 'remove_media', path: mediaPath } })
    } else if (t === 'create_avatar') {
      // create talking head via D-ID
      const imagePath = p.imageUrl || project.media?.find(m=>m.endsWith('.png')||m.endsWith('.jpg'))
      const script = p.script || project.data?.text || 'Olá'
      const res = await createTalkingHead({ source_url: `${process.env.NEXT_PUBLIC_API_URL || ''}${imagePath}`, script, voice: p.voice })
      project.media = project.media || []
      const avatarPath = typeof res === 'string' ? res : (res.result_url || JSON.stringify(res))
      project.media.push(avatarPath)
      await project.save()
      results.push({ action: t, ok: true, info: `Avatar criado: ${avatarPath}`, revert: { type: 'remove_media', path: avatarPath } })
    } else if (t === 'render') {
      // attempt to call internal render endpoint to produce final video
      const avatar = p.avatarUrl || project.media?.find(m=>m.endsWith('.mp4'))
      const audio = p.audioUrl || project.media?.find(m=>m.endsWith('.mp3'))
      if (!avatar || !audio) {
        results.push({ action: t, ok: false, info: 'Avatar ou áudio faltando para render' })
      } else {
        const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'
        const r = await axios.post(`${apiBase}/api/render/render`, { projectId: project._id, avatarUrl: avatar, audioUrl: audio })
        const outUrl = r.data?.url || `/videos/render-${Date.now()}.mp4`
        results.push({ action: t, ok: true, info: `Render iniciado: ${outUrl}`, revert: { type: 'remove_media', path: outUrl, restore_videoPath: project.videoPath || null } })
      }
    } else if (t === 'suggest') {
      results.push({ action: t, ok: true, info: p.message || 'Sugestão recebida' })
    } else {
      results.push({ action: t, ok: false, info: 'Ação não suportada' })
    }
  }
  // Save session history entry
  try {
    project.data = project.data || {}
    project.data.sessionHistory = project.data.sessionHistory || []
    project.data.sessionHistory.push({ timestamp: Date.now(), actions, results, summary: actions.map(a=>a.type).join(', ') })
    // limit history length
    if (project.data.sessionHistory.length > 200) project.data.sessionHistory = project.data.sessionHistory.slice(-200)
    await project.save()
  } catch (e) {
    console.error('Failed to save session history', e)
  }

  return { project: await Project.findById(projectId), results }
}

module.exports = { parseCommandToActions, executeActions }
