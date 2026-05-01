# Run the project locally

1) Copy environment example:

```bash
cp .env.example .env.local
# Edit .env.local and fill keys (MONGO_URI, JWT_SECRET, NEXT_PUBLIC_API_URL, ELEVENLABS_KEY, D_ID_API_KEY)
```

2) Install dependencies:

```bash
npm install
```

3) Start with Docker (recommended to have Mongo + ffmpeg available):

```bash
docker-compose up --build
```

Or run locally (requires Mongo running and ffmpeg installed):

```bash
npm run dev
```

4) Health check script (optional):

```bash
node scripts/check-local.js
```

Access the app at: http://localhost:3000

Notes:
- Ensure `ffmpeg` is installed (system) for audio post-processing.
- Fill API keys for ElevenLabs/D-ID to enable TTS and avatar features.
