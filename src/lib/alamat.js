import { WILAYAH } from '../data/konstanta'
import { PETAK, SKALA_NAMA, SKALA_PETAK, UMUM, awalan, kata } from './petakAlamat'

// Nama jalan dan tempat dari OpenStreetMap, disimpan di website sendiri (public/alamat/) dalam potongan kecil.
// Tidak bergantung pada layanan lain, dan ketikan serta posisi pin tidak dikirim ke mana-mana.
const { selatan, utara, barat, timur } = WILAYAH
const METER = 110600 // per derajat, cukup teliti di dekat khatulistiwa
const MAKS = 3
const TERJAUH = 150 // meter dari pin ke jalan
const BATAS_TUNGGU = 10e3

export const dalamWilayah = ([lat, lng]) => lat >= selatan && lat <= utara && lng >= barat && lng <= timur
const jarak = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) * METER

const tersimpan = new Map()

function ambil(nama) {
  if (!tersimpan.has(nama)) {
    const isi = fetch(`/alamat/${nama}.json`, { signal: AbortSignal.timeout?.(BATAS_TUNGGU) }).then((res) => {
      // Potongan yang tidak ada dijawab dengan halaman web, bukan JSON. Artinya tidak ada nama yang cocok.
      if (res.status === 404 || res.headers.get('content-type')?.includes('html')) return null
      if (!res.ok) throw new Error(`${res.status} dari ${nama}`)
      return res.json()
    })
    tersimpan.set(nama, isi)
    isi.catch(() => tersimpan.delete(nama)) // supaya bisa dicoba lagi
  }
  return tersimpan.get(nama)
}

// ---------- Mencari dari ketikan ----------

// "Jalan Raya Margonda", "jalan margonda", dan "margonda" dianggap sama.
const tanpaJalan = (daftarKata) =>
  daftarKata
    .join(' ')
    .replace(/^(jalan|gang) /, '')
    .replace(/^raya (?=.)/, '')

// Tiap kata yang diketik harus menjadi awal salah satu kata di nama atau wilayahnya.
// Urutannya: nama yang persis, nama yang berawalan ketikan, kata yang utuh ("giri" sebelum "giring"),
// jalan sebelum gedung, lalu yang paling dekat dengan `acuan`.
export function cocokkan({ wilayah, nama, w, y, x }, ketikan, acuan) {
  const dicari = kata(ketikan)
  const inti = tanpaJalan(dicari)
  const hasil = nama.flatMap((n, i) => {
    const kataNama = kata(n)
    const semua = [...kataNama, ...kata(wilayah[w[i]])]
    if (!dicari.every((d) => semua.some((k) => k.startsWith(d)))) return []
    const intiNama = tanpaJalan(kataNama)
    const lokasi = [selatan + y[i] / SKALA_NAMA, barat + x[i] / SKALA_NAMA]
    return {
      id: `${n}|${wilayah[w[i]]}`,
      nama: n,
      ket: wilayah[w[i]],
      lokasi,
      nilai: intiNama === inti ? 0 : intiNama.startsWith(inti) ? 1 : 2,
      tidakUtuh: dicari.filter((d) => !semua.includes(d)).length,
      bukanJalan: UMUM.includes(kataNama[0]) ? 0 : 1,
      m: jarak(lokasi, acuan),
    }
  })
  hasil.sort(
    (a, b) => a.nilai - b.nilai || a.tidakUtuh - b.tidakUtuh || a.bukanJalan - b.bukanJalan || a.m - b.m,
  )
  // Jalan panjang melewati banyak kelurahan. Yang terdekat saja, supaya pilihan lain tetap kebagian tempat.
  const kota = ({ nama, ket }) => `${nama}|${ket.split(', ').at(-1)}`
  return hasil.filter((h, i) => hasil.findIndex((l) => kota(l) === kota(h)) === i).slice(0, MAKS)
}

// null kalau ketikannya belum cukup untuk dicari, misalnya baru "Jalan".
export async function cariTempat(ketikan, acuan) {
  const terpanjang = kata(ketikan)
    .filter(awalan)
    .sort((a, b) => b.length - a.length)[0]
  if (!terpanjang) return null
  const potongan = await ambil(`cari-${awalan(terpanjang)}`)
  return potongan ? cocokkan(potongan, ketikan, acuan) : []
}

// ---------- Mencari dari pin ----------

function jarakKeGaris([y, x], selisih) {
  let terdekat = Infinity
  let [ya, xa] = selisih
  for (let i = 2; i < selisih.length; i += 2) {
    const [dy, dx] = [selisih[i], selisih[i + 1]]
    const t = Math.max(0, Math.min(1, ((y - ya) * dy + (x - xa) * dx) / (dy * dy + dx * dx || 1)))
    terdekat = Math.min(terdekat, Math.hypot(y - ya - t * dy, x - xa - t * dx))
    ya += dy
    xa += dx
  }
  return (terdekat / SKALA_PETAK) * METER
}

export function jalanTerdekat(petak, titik) {
  return Object.entries(petak)
    .map(([kunci, garis]) => {
      const [nama, ket] = kunci.split('\n')
      return { id: kunci, nama, ket, m: Math.min(...garis.map((g) => jarakKeGaris(titik, g))) }
    })
    .filter((j) => j.m <= TERJAUH)
    .sort((a, b) => a.m - b.m)
    .filter((j, i, semua) => semua.findIndex((l) => l.nama === j.nama) === i)
    .slice(0, MAKS)
}

// Sampai tiga jalan di dekat pin, yang terdekat lebih dulu.
export async function jalanDiTitik([lat, lng]) {
  if (!dalamWilayah([lat, lng])) return []
  const [b, k] = [Math.floor((lat - selatan) / PETAK), Math.floor((lng - barat) / PETAK)]
  const petak = await ambil(`petak-${b}-${k}`)
  const titik = [(lat - selatan - b * PETAK) * SKALA_PETAK, (lng - barat - k * PETAK) * SKALA_PETAK]
  return jalanTerdekat(petak ?? {}, titik)
}
