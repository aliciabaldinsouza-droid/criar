// Supabase client wrapper
// Usage: set SUPABASE_URL and SUPABASE_KEY in environment variables
const { createClient } = require('@supabase/supabase-js')

const SUPABASE_URL = process.env.SUPABASE_URL || ''
const SUPABASE_KEY = process.env.SUPABASE_KEY || ''

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.warn('Supabase not configured. Set SUPABASE_URL and SUPABASE_KEY to enable Supabase features.')
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY)

module.exports = supabase
