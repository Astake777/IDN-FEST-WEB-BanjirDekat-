import { WILAYAH } from '../data/konstanta'

// Photon: pencari alamat gratis dari data OpenStreetMap, tanpa kunci. Boleh dipakai saat orang mengetik,
// berbeda dengan Nominatim. Untuk pemakaian besar, pasang server Photon sendiri.
const PHOTON = 'https://photon.komoot.io'
const { selatan, utara, barat, timur } = WILAYAH

export const dalamWilayah = ([lat, lng]) => lat >= selatan && lat <= utara && lng >= barat && lng <= timur

// Bagian yang kosong atau sudah disebut tidak diulang.
export function susunTempat({ geometry, properties: p }) {
  const nama = p.name ?? p.street ?? p.district
  const ket = [p.street, p.district, p.city].filter(
    (b, i, semua) => b && b !== nama && semua.indexOf(b) === i,
  )
  const [lng, lat] = geometry.coordinates
  return { id: `${p.osm_type}${p.osm_id}`, nama, ket: ket.join(', '), lokasi: [lat, lng] }
}

async function tanya(path, isi, signal) {
  const res = await fetch(`${PHOTON}/${path}?${new URLSearchParams(isi)}`, { signal })
  if (!res.ok) throw new Error(`Photon ${res.status}`)
  const { features } = await res.json()
  return features.map(susunTempat).filter((t) => t.nama && dalamWilayah(t.lokasi))
}

// Tempat yang cocok dengan ketikan, diutamakan yang dekat Cimanggis.
export const cariTempat = (q, signal) =>
  tanya('api/', { q, limit: 6, lat: -6.37, lon: 106.87, bbox: [barat, selatan, timur, utara].join() }, signal)

// Nama jalan atau tempat di sebuah titik, atau undefined kalau tidak ada yang dikenal.
export const tempatDiTitik = ([lat, lon], signal) =>
  tanya('reverse', { lat, lon, limit: 1, layer: 'street' }, signal).then(([tempat]) => tempat)
