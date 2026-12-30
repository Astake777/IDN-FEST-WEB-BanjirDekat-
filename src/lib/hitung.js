import { KELURAHAN, LEVELS, URUTAN_LEVEL } from '../data/konstanta'
import { t } from './bahasa'

// Hitungan murni dari daftar laporan. Tidak menyentuh jaringan.

export const tingkat = (r) => URUTAN_LEVEL.indexOf(r.ketinggian)
export const terparah = (list) => list.reduce((a, b) => (!a || tingkat(b) > tingkat(a) ? b : a), null)

// Laporan yang diragukan tetap tampil di peta, tapi tidak boleh memengaruhi status atau info jalan.
export const layak = (list) => list.filter((r) => r.status_cek !== 'diragukan')

// Status kelurahan mengikuti laporan terverifikasi yang paling parah.
// Laporan yang belum terverifikasi hanya menaikkan status sampai Waspada.
export function statusWilayah(laporan) {
  return KELURAHAN.map((k) => {
    const di = layak(laporan).filter((r) => r.kelurahan === k.nama)
    const sah = terparah(di.filter((r) => r.status_cek === 'terverifikasi'))
    const belum = terparah(di)
    const level = Math.max(sah ? tingkat(sah) : 0, belum ? Math.min(tingkat(belum), 1) : 0)
    return { ...k, status: LEVELS[URUTAN_LEVEL[level]].status }
  })
}

export const jalanTerdampak = (laporan) => layak(laporan).filter((r) => r.jalan !== 'bisa_dilalui')

// Perubahan tinggi air dari laporan sebelumnya, dalam bentuk yang siap untuk <Stat>.
export function bandingkan(kini, sebelum) {
  if (!sebelum) return { value: '-', note: t('Baru ada satu laporan') }
  const beda = tingkat(kini) - tingkat(sebelum)
  if (beda > 0) return { value: t('Naik'), note: t('dari laporan sebelumnya'), tone: 'bahaya' }
  if (beda < 0) return { value: t('Turun'), note: t('dari laporan sebelumnya'), tone: 'aman' }
  return { value: t('Tetap'), note: t('sama dengan laporan sebelumnya') }
}

// Kelurahan terdekat dari titik pengguna. Jarak datar sudah cukup untuk wilayah satu kecamatan.
export function kelurahanTerdekat([y, x]) {
  const jarak = ([ky, kx]) => (ky - y) ** 2 + ((kx - x) * Math.cos((y * Math.PI) / 180)) ** 2
  return KELURAHAN.reduce((a, b) => (jarak(b.center) < jarak(a.center) ? b : a)).id
}
