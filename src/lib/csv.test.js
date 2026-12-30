import { expect, test } from 'vitest'
import { keCsv } from './csv'

const kejadian = {
  tanggal: '2026-12-29',
  kelurahan: 'Kel. Tugu',
  ketinggian: 'selutut',
  durasi: 2,
  laporan: 3,
}

test('alamat yang berisi rumus Excel dimatikan', () => {
  expect(keCsv([{ ...kejadian, lokasi: '=HYPERLINK("http://jahat")' }])).toContain(
    `"'=HYPERLINK(""http://jahat"")"`,
  )
})

test('alamat biasa tidak berubah', () => {
  expect(keCsv([{ ...kejadian, lokasi: 'Jl. Raya, KM 31' }])).toContain('"Jl. Raya, KM 31"')
})
