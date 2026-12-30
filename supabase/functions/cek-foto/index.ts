// Memeriksa foto laporan dengan detektor gambar AI (Sightengine), lalu menyimpan skornya.
// Dipanggil web setelah laporan terkirim: { "id": 123 }, dan oleh Database Webhook: { "record": { "id": 123 } }.
// Secret yang diperlukan: SIGHTENGINE_USER dan SIGHTENGINE_SECRET.
import { createClient } from 'npm:@supabase/supabase-js@2'

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}
const jawab = (isi: unknown, status = 200) => Response.json(isi, { status, headers: CORS })
const MAKS_FOTO = 3
const BATAS_AI = 0.8 // sama dengan aturan status_cek di laporan_banjir.sql

// Pesan error yang aman untuk log. Jangan pernah melempar error mentah (bisa memuat URL atau secret).
class GagalCek extends Error {}

// Unduh foto dari storage publik.
async function unduhFoto(url: string): Promise<Blob> {
  const res = await fetch(url, { signal: AbortSignal.timeout(15000) }).catch((err) => {
    throw new GagalCek(`unduh foto: ${err?.name ?? 'error'}`)
  })
  if (!res.ok) throw new GagalCek(`unduh foto status ${res.status}`)
  return res.blob()
}

// Kirim satu foto ke Sightengine sebagai form POST (media). Kredensial ada di body, bukan URL.
async function skorAI(foto: Blob): Promise<number> {
  const form = new FormData()
  form.append('media', foto, 'foto')
  form.append('models', 'genai')
  form.append('api_user', Deno.env.get('SIGHTENGINE_USER')!)
  form.append('api_secret', Deno.env.get('SIGHTENGINE_SECRET')!)

  const res = await fetch('https://api.sightengine.com/1.0/check.json', {
    method: 'POST',
    body: form,
    signal: AbortSignal.timeout(15000),
  }).catch((err) => {
    throw new GagalCek(`sightengine: ${err?.name ?? 'error'}`)
  })
  const hasil = await res.json().catch(() => null)
  const skor = hasil?.type?.ai_generated
  if (!res.ok || typeof skor !== 'number' || !(skor >= 0 && skor <= 1)) {
    throw new GagalCek(`sightengine status ${res.status}`)
  }
  return skor
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })
  if (req.method !== 'POST') return jawab({ error: 'metode tidak valid' }, 405)

  try {
    const isi = await req.json().catch(() => null)
    const id = isi?.record?.id ?? isi?.id
    if (!Number.isSafeInteger(id) || id <= 0) return jawab({ error: 'id laporan tidak valid' }, 400)
    if (!Deno.env.get('SIGHTENGINE_USER') || !Deno.env.get('SIGHTENGINE_SECRET'))
      return jawab({ status: 'nonaktif' })

    // Kunci baru diutamakan. SUPABASE_SERVICE_ROLE_KEY termasuk kunci lama.
    const kunci =
      JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}').default ??
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
    if (!kunci) throw new GagalCek('kunci database tidak ada')
    const db = createClient(Deno.env.get('SUPABASE_URL')!, kunci)

    // Database yang menentukan boleh tidaknya memeriksa (lihat klaim_cek_foto di laporan_banjir.sql),
    // jadi panggilan berulang atau paralel tidak bisa menghabiskan kuota.
    const { data: daftarFoto, error } = await db.rpc('klaim_cek_foto', { id_laporan: id })
    if (error) return jawab({ error: 'database' }, 500)
    if (!daftarFoto) return jawab({ status: 'sudah diperiksa' })

    try {
      const path: string[] = daftarFoto.slice(0, MAKS_FOTO)
      if (path.length === 0) throw new GagalCek('tidak ada foto')

      // Semua unduhan selesai dulu. Jika ada yang gagal, detektor tidak dipanggil sama sekali.
      const unduh = await Promise.allSettled(
        path.map((p) => unduhFoto(db.storage.from('foto-laporan').getPublicUrl(p).data.publicUrl)),
      )
      const foto = unduh.flatMap((u) => (u.status === 'fulfilled' ? [u.value] : []))
      if (foto.length !== path.length) throw new GagalCek('unduh foto gagal')

      // Semua panggilan detektor selesai sebelum klaim boleh dilepas, agar tidak ada yang masih berjalan.
      const periksa = await Promise.allSettled(foto.map((f) => skorAI(f)))
      const skor = periksa.flatMap((p) => (p.status === 'fulfilled' ? [p.value] : []))
      // Satu foto palsu sudah cukup, walau foto lain gagal diperiksa.
      if (skor.length !== path.length && !skor.some((s) => s >= BATAS_AI))
        throw new GagalCek('sightengine gagal')

      const simpan = await db
        .from('laporan_banjir')
        .update({ ai_skor: Math.max(...skor) })
        .eq('id', id)
      if (simpan.error) throw new GagalCek('simpan skor gagal')
      return jawab({ status: 'selesai' })
    } catch (err) {
      console.error(
        'cek-foto gagal',
        id,
        err instanceof GagalCek ? err.message : err instanceof Error ? err.name : 'error',
      )
      // Lepas klaim supaya laporan kembali "belum diperiksa".
      try {
        const lepas = await db.from('laporan_banjir').update({ ai_dicek_at: null }).eq('id', id)
        if (lepas.error) console.error('lepas klaim gagal', id)
      } catch {
        console.error('lepas klaim gagal', id)
      }
      return jawab({ status: 'gagal' }, 502)
    }
  } catch (err) {
    console.error(
      'cek-foto error',
      err instanceof GagalCek ? err.message : err instanceof Error ? err.name : 'error',
    )
    return jawab({ error: 'internal' }, 500)
  }
})
