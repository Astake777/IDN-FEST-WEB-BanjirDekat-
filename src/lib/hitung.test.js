import { expect, test } from 'vitest'
import { bandingkan, jalanTerdampak, kelurahanTerdekat, statusWilayah } from './hitung'

const laporan = (isi) => ({
  kelurahan: 'Kel. Tugu',
  ketinggian: 'sepinggang',
  status_cek: 'menunggu',
  jalan: 'tidak_bisa',
  ...isi,
})
const statusTugu = (...list) => statusWilayah(list).find((k) => k.nama === 'Kel. Tugu').status

test('laporan yang belum dibenarkan hanya menaikkan status sampai Waspada', () => {
  expect(statusTugu(laporan())).toBe('waspada')
})

test('laporan terverifikasi menentukan status sesuai tinggi airnya', () => {
  expect(statusTugu(laporan({ status_cek: 'terverifikasi' }))).toBe('bahaya')
})

test('laporan yang diragukan tidak memengaruhi status dan info jalan', () => {
  const palsu = laporan({ status_cek: 'diragukan' })
  expect(statusTugu(palsu)).toBe('aman')
  expect(jalanTerdampak([palsu])).toEqual([])
})

test('perubahan tinggi air dibandingkan dengan laporan sebelumnya', () => {
  const rendah = laporan({ ketinggian: 'genangan' })
  expect(bandingkan(laporan(), rendah).value).toBe('Naik')
  expect(bandingkan(rendah, laporan()).value).toBe('Turun')
  expect(bandingkan(rendah, undefined).value).toBe('-')
})

test('kelurahan terdekat dari titik pengguna', () => {
  expect(kelurahanTerdekat([-6.3745, 106.867])).toBe('tugu')
  expect(kelurahanTerdekat([-6.3932, 106.9])).toBe('curug')
})
