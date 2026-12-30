import { readFileSync } from 'node:fs'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { cariTempat, dalamWilayah, jalanDiTitik } from './alamat'

// Memakai data sungguhan di public/alamat/, supaya penyusun dan pembacanya terbukti cocok.
beforeEach(() =>
  vi.stubGlobal('fetch', async (url) => {
    try {
      return new Response(readFileSync(`public${url}`), { headers: { 'content-type': 'application/json' } })
    } catch {
      return new Response('<!doctype html>', { headers: { 'content-type': 'text/html' } })
    }
  }),
)
afterEach(() => vi.unstubAllGlobals())

const CIMANGGIS = [-6.3712, 106.8668]
const nama = async (q) => (await cariTempat(q, CIMANGGIS))?.map((h) => h.nama)

test('ketikan memunculkan paling banyak tiga tempat, yang persis lebih dulu', async () => {
  const hasil = await cariTempat('jl giri kencana', CIMANGGIS)
  expect(hasil).toHaveLength(3)
  expect(hasil[0]).toMatchObject({ nama: 'Jalan Giri Kencana', ket: 'Cilangkap, Jakarta Timur' })
  expect(dalamWilayah(hasil[0].lokasi)).toBe(true)
  expect((await nama('Jalan giri')).every((n) => /\bGiri\b/i.test(n))).toBe(true)
  expect((await nama('margonda'))[0]).toMatch(/^Jalan/)
  expect((await nama('pasar cisalak'))[0]).toMatch(/pasar cisalak/i)
})

test('ketikan yang belum cukup, tidak dikenal, atau aneh tidak membuat gagal', async () => {
  expect(await nama('jalan')).toBeUndefined()
  expect(await nama('g')).toBeUndefined()
  expect(await nama('zzqqxx')).toEqual([])
  expect(await nama('../../')).toBeUndefined()
})

test('pin memunculkan jalan terdekat', async () => {
  const [tempat] = await cariTempat('jalan munjul raya', CIMANGGIS)
  const dekat = await jalanDiTitik(tempat.lokasi)
  expect(dekat.length).toBeLessThanOrEqual(3)
  expect(dekat.map((j) => j.nama)).toContain('Jalan Munjul Raya')
})

test('titik di luar Depok dan sekitarnya dikenali', async () => {
  expect(dalamWilayah([-6.37, 106.87])).toBe(true)
  expect(dalamWilayah([-6.91, 107.61])).toBe(false)
  expect(await jalanDiTitik([-6.91, 107.61])).toEqual([])
})
