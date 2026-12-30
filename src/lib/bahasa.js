const KUNCI = 'bahasa'

function pilihanTersimpan() {
  try {
    return localStorage.getItem(KUNCI)
  } catch {
    return null // penyimpanan diblokir browser
  }
}

export const bahasa = pilihanTersimpan() === 'en' ? 'en' : 'id'
export const LOKAL = bahasa === 'en' ? 'en-GB' : 'id-ID' // format tanggal dan angka

// Kamus selesai dimuat sebelum modul lain berjalan, jadi t() juga boleh dipakai di konstanta.
// Yang memakai bahasa Indonesia tidak mengunduh kamusnya.
const kamus =
  bahasa === 'en'
    ? await import('../bahasa/en').then(
        (m) => m.default,
        () => ({}),
      )
    : {}

if (typeof document !== 'undefined') document.documentElement.lang = bahasa

// Teks Indonesia menjadi kuncinya, dan {nama} diganti nilai dari `isi`. Yang belum diterjemahkan tampil apa adanya.
export const t = (teks, isi = {}) =>
  (kamus[teks] ?? teks).replace(/\{(\w+)\}/g, (utuh, nama) => (nama in isi ? isi[nama] : utuh))

// Dimuat ulang supaya semua teks, termasuk yang di konstanta, ikut berganti.
export function gantiBahasa(baru) {
  try {
    localStorage.setItem(KUNCI, baru)
  } catch (err) {
    console.error(err)
  }
  window.location.reload()
}
