import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY
if (!url || !key) console.error('Supabase env kosong: isi .env.local lalu restart npm run dev')

export const supabase = createClient(url, key)
