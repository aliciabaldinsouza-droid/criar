// Simple health check script (node). It checks that required files exist and prints basic instructions.
const fs = require('fs')
const path = require('path')

function exists(p){ return fs.existsSync(path.join(process.cwd(), p)) }

console.log('AI Creative Studio - local health check')
console.log('Project root:', process.cwd())

const checks = [
  { name: 'package.json', ok: exists('package.json') },
  { name: 'pages directory', ok: exists('pages') },
  { name: 'lib directory', ok: exists('lib') },
  { name: 'models directory', ok: exists('models') },
  { name: '.env.local or .env', ok: exists('.env.local') || exists('.env') }
]

checks.forEach(c => console.log(`${c.ok ? '✓' : '✗'} ${c.name}`))

console.log('\nNext steps:')
console.log('1) Copy .env.example -> .env.local and fill values (MONGO_URI, JWT_SECRET, NEXT_PUBLIC_API_URL, ELEVENLABS_KEY, D_ID_API_KEY)')
console.log('2) Install deps: npm install')
console.log('3) Start dev server: npm run dev')
console.log('Or with Docker: docker-compose up --build')

process.exit(0)
