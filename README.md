# AI Video Studio (MVP)

Projeto MVP para criação automática de vídeos com IA.

Tecnologias:
- Next.js (Frontend + API routes)
- TailwindCSS
- MongoDB (Mongoose)
- Autenticação JWT
- Armazenamento local em `public/videos`

Rápido para rodar:

1. Copie `.env.example` para `.env` e ajuste `MONGODB_URI` e `JWT_SECRET`.
2. Instale dependências:

```bash
npm install
```

3. Rode em modo dev:

```bash
npm run dev
```

Endpoints principais:
- `POST /api/auth/register` — criar conta
- `POST /api/auth/login` — login, retorna `token`
- `GET|POST /api/projects` — listar/criar projetos
- `POST /api/generate/video` — gerar vídeo (MVP: placeholder)

Observações e próximos passos:
- O endpoint de geração cria um arquivo placeholder em `public/videos` — substituir por pipeline real: chamadas a APIs de TTS (ElevenLabs), avatar (D-ID), e renderização (ffmpeg).
- Melhorias: timeline, editor com canvas, sincronização labial, clonagem de voz, integração com provedores reais.

Arquitetura:
- `pages/api/*` — rotas backend (MVP)
- `models/*` — Mongoose models
- `lib/*` — utilitários (db, auth)
- `components/*` — componentes React

Se quiser, eu prossigo com:
- Integrar ElevenLabs + D-ID (com variáveis de ambiente e exemplos)
- Implementar renderização real via ffmpeg
- Melhorar UI e adicionar editor timeline

Configuração necessária (pré-requisitos):

- Instale o FFmpeg no sistema e aponte `FFMPEG_PATH` no `.env` se necessário.
- Adicione as chaves de API no `.env`:
	- `OPENAI_KEY` (OpenAI)
	- `ELEVENLABS_KEY` (ElevenLabs TTS)
	- `D_ID_API_KEY` (D-ID avatar)

Endpoints implementados para integrações:

- `POST /api/tts/elevenlabs` — gerar TTS e salvar em `public/uploads`.
- `POST /api/avatar/did` — criar avatar falante usando D-ID (envia imagem ou URL).
- `POST /api/render/render` — pipeline que baixa avatar + áudio e usa FFmpeg para combinar em MP4.
- `POST /api/ai/chat` — chat usando OpenAI (suporta upload de anexos base64).

Como rodar (resumo):

```bash
cp .env.example .env
# editar .env com suas chaves e, se necessário, FFMPEG_PATH
npm install
npm run dev
```

Deploy (tornar o site acessível na internet)

Opção A — Deploy rápido (Vercel) — recomendado para protótipos:
- Crie uma conta em Vercel e conecte o repositório.
- Configure as variáveis de ambiente em Settings (OPENAI_KEY, ELEVENLABS_KEY, D_ID_API_KEY, JWT_SECRET, MONGODB_URI).
- Observação: funções serverless em Vercel têm limitações (tempo de execução, armazenamento temporário). O FFmpeg pode não funcionar corretamente em ambientes serverless. Use esta opção para testar a UI e endpoints leves.

Opção B — Deploy com Docker (recomendado para produção com FFmpeg):
1. No servidor (DigitalOcean, Render, AWS EC2, etc.), clone o repositório.
2. Copie `.env.example` para `.env` e preencha as chaves.
3. Rode via Docker Compose (recomendado):

```bash
docker compose up -d --build
```

Isso irá:
- Construir a imagem com FFmpeg instalada
- Subir um serviço MongoDB (`mongo`)
- Expôr o app na porta `3000` do servidor

Opção C — Deploy com provedores Docker (Render, Railway, Fly):
- Suba a imagem Docker gerada ou use o Dockerfile do repositório.
- Configure variáveis de ambiente no painel do provedor.

Notas importantes:
- Sempre proteja suas chaves de API; não as envie publicamente.
- Para gravação/armazenamento em produção, prefira um storage S3 (subir vídeos para Amazon S3 ou similar) em vez de `public/videos` no container.
- Se precisar, eu posso criar um exemplo de `Dockerfile` otimizado, integração com S3 e um `deploy.md` passo a passo para um provedor específico.

