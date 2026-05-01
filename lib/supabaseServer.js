// Server-side Supabase helper (use service key in production env, DON'T commit service key)
const { createClient } = require('@supabase/supabase-js')

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_KEY || process.env.SUPABASE_SERVICE_KEY || ''

if (!SUPABASE_URL) console.warn('SUPABASE_URL not configured')
if (!SUPABASE_SERVICE_KEY) console.warn('SUPABASE service key not configured; server features may be limited')

const supabaseServer = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY)

module.exports = supabaseServer
