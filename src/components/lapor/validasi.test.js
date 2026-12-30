import { expect, test } from 'vitest'
import { periksaLangkah } from './validasi'

const sekarang = new Date('2026-12-29T10:00')
const periksa = (langkah, isi, lain) => {
  const form = new FormData()
  for (const [nama, nilai] of Object.entries(isi)) form.set(nama, nilai)
  return Object.keys(periksaLangkah(langkah, { form, lokasi: null, adaGambar: false, sekarang, ...lain }))
}

test('langkah lokasi butuh titik dan alamat', () => {
  expect(periksa(0, { alamat: '  ' })).toEqual(['lokasi', 'alamat'])
  expect(periksa(0, { alamat: 'Pasar Cisalak' }, { lokasi: [-6.37, 106.86] })).toEqual([])
})

test('ketinggian dan kondisi jalan wajib dipilih', () => {
  expect(periksa(1, {})).toEqual(['ketinggian'])
  expect(periksa(2, {})).toEqual(['jalan'])
})

test('langkah foto menolak tanpa foto atau video, waktu kosong, dan waktu yang belum terjadi', () => {
  expect(periksa(3, { tanggal: '', jam: '' })).toEqual(['foto', 'waktu'])
  expect(periksa(3, { tanggal: '2026-12-29', jam: '10:01' }, { adaGambar: true })).toEqual(['waktu'])
  expect(periksa(3, { tanggal: '2026-12-29', jam: '09:59' }, { adaGambar: true })).toEqual([])
})
