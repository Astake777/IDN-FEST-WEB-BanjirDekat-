import { expect, test } from 'vitest'
import { dalamWilayah, susunTempat } from './alamat'

test('nama dan keterangan tempat tidak mengulang bagian yang sama', () => {
  const properties = {
    osm_type: 'N',
    osm_id: 1,
    name: 'GOR Ciracas',
    street: 'Jalan Raya Bogor',
    district: 'Ciracas',
    city: 'Jakarta',
  }
  const geometry = { coordinates: [106.864, -6.325] }
  expect(susunTempat({ geometry, properties })).toEqual({
    id: 'N1',
    nama: 'GOR Ciracas',
    ket: 'Jalan Raya Bogor, Ciracas, Jakarta',
    lokasi: [-6.325, 106.864],
  })
  const tanpaNama = { ...properties, name: undefined, district: 'Jakarta' }
  expect(susunTempat({ geometry, properties: tanpaNama })).toMatchObject({
    nama: 'Jalan Raya Bogor',
    ket: 'Jakarta',
  })
})

test('titik di luar Depok dan sekitarnya dikenali', () => {
  expect(dalamWilayah([-6.37, 106.87])).toBe(true)
  expect(dalamWilayah([-6.91, 107.61])).toBe(false)
})
