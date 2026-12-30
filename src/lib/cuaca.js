import { KELURAHAN } from '../data/konstanta'
import { bahasa, t } from './bahasa'

// Prakiraan cuaca BMKG per kelurahan, tiap 3 jam untuk 3 hari. Wajib mencantumkan BMKG sebagai sumber.
const URL_BMKG = 'https://www.bmkg.go.id/publik/cuaca/'
const TIGA_JAM = 3 * 3600e3

// Kode cuaca BMKG: 60-an hujan, 80 hujan lokal, 95 dan 97 hujan petir.
export function kategori(kode) {
  if ([65, 95, 97].includes(kode)) return 'lebat'
  if (kode === 63) return 'sedang'
  if ([60, 61, 80].includes(kode)) return 'ringan'
  return 'berawan'
}

export const HUJAN = {
  berawan: { label: t('Tidak hujan'), tingkat: 0 },
  ringan: { label: t('Ringan'), tingkat: 1 },
  sedang: { label: t('Sedang'), tingkat: 2 },
  lebat: { label: t('Lebat'), tingkat: 3 },
}

export const terlebat = (slot) =>
  slot.reduce((a, b) => (HUJAN[b.hujan].tingkat > HUJAN[a.hujan].tingkat ? b : a))

async function muatKelurahan(k) {
  const res = await fetch(URL_BMKG + k.adm4)
  if (!res.ok) throw new Error(`BMKG ${res.status} untuk ${k.nama}`)
  const { data } = await res.json()
  const slot = data[0].cuaca
    .flat()
    .map((c) => ({
      waktu: new Date(c.datetime),
      suhu: c.t,
      lembap: c.hu,
      angin: c.ws,
      kode: c.weather,
      // Deskripsi BMKG asli berbahasa Indonesia, versi Inggris dipakai di mode English.
      cuaca: bahasa === 'en' ? c.weather_desc_en || c.weather_desc : c.weather_desc,
      hujan: kategori(c.weather),
    }))
    .filter((s) => s.waktu.getTime() + TIGA_JAM > Date.now())
  if (!slot.length) throw new Error(`Prakiraan BMKG kosong untuk ${k.nama}`)
  return { ...k, slot }
}

// Satu kelurahan gagal tidak menggagalkan yang lain.
export async function muatCuaca() {
  const hasil = await Promise.allSettled(KELURAHAN.map(muatKelurahan))
  const ada = hasil.filter((h) => h.status === 'fulfilled').map((h) => h.value)
  if (!ada.length) throw hasil[0].reason
  return ada
}
