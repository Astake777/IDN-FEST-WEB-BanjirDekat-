// Menyusun public/alamat/ dari OpenStreetMap (lisensi ODbL) untuk Depok dan sekitarnya:
// - cari-<dua huruf>.json: nama jalan dan tempat yang salah satu katanya berawalan huruf itu, untuk pencarian.
// - petak-<baris>-<kolom>.json: bentuk jalan di satu petak, untuk mencari jalan di dekat pin.
// Jalankan `npm run alamat` kalau ingin memperbarui datanya. Butuh internet, sekitar satu menit.
import { mkdir, rm, writeFile } from 'node:fs/promises'
import { PETAK, SKALA_NAMA, SKALA_PETAK, awalan, kata } from '../src/lib/petakAlamat.js'

const OVERPASS = 'https://overpass-api.de/api/interpreter'
// Sama dengan WILAYAH dan KELURAHAN di src/data/konstanta.js, yang tidak bisa diimpor di luar Vite.
const KOTAK = { selatan: -6.5, barat: 106.69, utara: -6.28, timur: 106.95 }
const KELURAHAN = [
  ['Tugu', -6.3745, 106.867],
  ['Mekarsari', -6.3842, 106.8788],
  ['Harjamukti', -6.3618, 106.8812],
  ['Cisalak Pasar', -6.3588, 106.8605],
  ['Curug', -6.3778, 106.8932],
  ['Pasir Gunung Selatan', -6.3632, 106.8448],
]
const METER = 110600 // per derajat, cukup teliti di dekat khatulistiwa
const TEPI = 150 / METER // jalan di dekat batas petak ikut disimpan, supaya satu petak selalu cukup
const TOLERANSI = 4 // meter, lekukan jalan yang lebih kecil dari ini diluruskan

async function unduh(isi) {
  const kotak = [KOTAK.selatan, KOTAK.barat, KOTAK.utara, KOTAK.timur].join()
  const res = await fetch(OVERPASS, {
    method: 'POST',
    headers: { 'User-Agent': 'flood-map-data-build/1.0' },
    body: new URLSearchParams({ data: `[out:json][timeout:50][bbox:${kotak}];${isi}` }),
  })
  if (!res.ok) throw new Error(`Overpass ${res.status}`)
  return (await res.json()).elements
}

const dalamKotak = ([y, x]) => y >= KOTAK.selatan && y <= KOTAK.utara && x >= KOTAK.barat && x <= KOTAK.timur
const jarak = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) * METER

// ---------- Nama wilayah ----------

const ruas = (relasi) =>
  relasi.members
    .filter((m) => m.role === 'outer' && m.geometry)
    .flatMap(({ geometry: g }) => g.slice(1).map((b, i) => [g[i].lat, g[i].lon, b.lat, b.lon]))

const didalam = ([y, x], segmen) =>
  segmen.filter(([y1, x1, y2, x2]) => y1 > y !== y2 > y && x < ((x2 - x1) * (y - y1)) / (y2 - y1) + x1)
    .length %
    2 ===
  1

function pembuatNamaWilayah(batas) {
  const tingkat = (n) =>
    batas
      .filter((b) => b.tags.admin_level === n)
      .map((b) => ({ nama: b.tags.name.replace(/^Kab /, 'Kab. '), kotak: b.bounds, segmen: ruas(b) }))
  const [kota, kecamatan, kelurahan] = ['5', '6', '7'].map(tingkat)
  const cari = (daftar, titik) =>
    daftar.find(
      ({ kotak: k, segmen }) =>
        titik[0] >= k.minlat &&
        titik[0] <= k.maxlat &&
        titik[1] >= k.minlon &&
        titik[1] <= k.maxlon &&
        didalam(titik, segmen),
    )?.nama
  return (titik) => {
    const terdekat = KELURAHAN.map(([nama, ...pusat]) => ({ nama, m: jarak(titik, pusat) })).sort(
      (a, b) => a.m - b.m,
    )[0]
    // Batas kelurahan di Depok belum lengkap di OpenStreetMap, jadi untuk Cimanggis dipakai titik tengahnya.
    const kel = cari(kelurahan, titik) ?? (terdekat.m < 1500 ? terdekat.nama : cari(kecamatan, titik))
    return [kel, cari(kota, titik)].filter((b, i, s) => b && s.indexOf(b) === i).join(', ')
  }
}

// ---------- Bentuk jalan ----------

function jarakKeGaris(p, a, b) {
  const [dy, dx] = [b[0] - a[0], b[1] - a[1]]
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dy + (p[1] - a[1]) * dx) / (dy * dy + dx * dx || 1)))
  return jarak(p, [a[0] + t * dy, a[1] + t * dx])
}

// Douglas-Peucker: membuang titik yang hampir segaris.
function sederhanakan(garis) {
  if (garis.length < 3) return garis
  const [awal, akhir] = [garis[0], garis.at(-1)]
  const jauh = garis.map((p) => jarakKeGaris(p, awal, akhir))
  const puncak = jauh.indexOf(Math.max(...jauh))
  if (jauh[puncak] <= TOLERANSI) return [awal, akhir]
  return [...sederhanakan(garis.slice(0, puncak + 1)).slice(0, -1), ...sederhanakan(garis.slice(puncak))]
}

// Bilangan bulat dari sudut barat daya petak. Titik kedua dan seterusnya disimpan sebagai selisih, supaya kecil.
function kemas(garis, [y0, x0]) {
  let [y, x] = [0, 0]
  return garis.flatMap(([lat, lng]) => {
    const [yBaru, xBaru] = [Math.round((lat - y0) * SKALA_PETAK), Math.round((lng - x0) * SKALA_PETAK)]
    const selisih = [yBaru - y, xBaru - x]
    ;[y, x] = [yBaru, xBaru]
    return selisih
  })
}

// ---------- Susun ----------

const [jalan, tempat, batas] = [
  await unduh('way[highway][highway!~"motorway"][name];out tags geom qt;'),
  await unduh(
    '(' +
      [
        'amenity',
        'leisure',
        'tourism',
        'place',
        'office=government',
        'railway=station',
        'landuse=residential',
      ]
        .map((s) => `nwr[name][${s}];`)
        .join('') +
      'nwr[name][shop~"mall|supermarket|department_store"];nwr[name][building~"school|mosque|hospital|public|civic|government"];);out tags center qt;',
  ),
  await unduh('relation[boundary=administrative][admin_level~"^(5|6|7)$"];out geom qt;'),
]
const namaWilayah = pembuatNamaWilayah(batas)
const rapi = (nama) => nama.trim().replace(/\s+/g, ' ').slice(0, 80)

const garisJalan = jalan.map((j) => {
  const garis = sederhanakan(j.geometry.map((p) => [p.lat, p.lon]))
  const tengah = garis[Math.floor(garis.length / 2)]
  return { nama: rapi(j.tags.name), garis, tengah, wilayah: namaWilayah(tengah) }
})

// Jalan yang terpotong-potong di wilayah yang sama jadi satu hasil pencarian.
const semua = new Map()
const titikTempat = tempat.map((t) => ({
  nama: rapi(t.tags.name),
  tengah: [(t.center ?? t).lat, (t.center ?? t).lon],
}))
for (const { nama, tengah, wilayah } of [...garisJalan, ...titikTempat]) {
  if (!dalamKotak(tengah)) continue
  const w = wilayah ?? namaWilayah(tengah)
  const kunci = `${nama.toLowerCase()}|${w}`
  if (!semua.has(kunci)) semua.set(kunci, { nama, w, titik: [] })
  semua.get(kunci).titik.push(tengah)
}
const urut = [...semua.values()].sort((a, b) => (a.nama < b.nama ? -1 : 1))

const TUJUAN = new URL('../public/alamat/', import.meta.url)
await rm(TUJUAN, { recursive: true, force: true })
await mkdir(TUJUAN, { recursive: true })
const tulis = (nama, isi) => writeFile(new URL(nama, TUJUAN), JSON.stringify(isi))

const potongan = new Map()
for (const n of urut) {
  for (const a of new Set(kata(n.nama).flatMap((k) => awalan(k) ?? []))) {
    if (!potongan.has(a)) potongan.set(a, [])
    potongan.get(a).push({ ...n, tengah: n.titik[Math.floor(n.titik.length / 2)] })
  }
}
for (const [a, isi] of potongan) {
  const wilayah = [...new Set(isi.map((n) => n.w))]
  // Per kolom, bukan per baris, karena jauh lebih kecil setelah dikompresi.
  await tulis(`cari-${a}.json`, {
    wilayah,
    nama: isi.map((n) => n.nama),
    w: isi.map((n) => wilayah.indexOf(n.w)),
    y: isi.map((n) => Math.round((n.tengah[0] - KOTAK.selatan) * SKALA_NAMA)),
    x: isi.map((n) => Math.round((n.tengah[1] - KOTAK.barat) * SKALA_NAMA)),
  })
}

let jumlahPetak = 0
for (let b = 0; KOTAK.selatan + b * PETAK < KOTAK.utara; b++) {
  for (let k = 0; KOTAK.barat + k * PETAK < KOTAK.timur; k++) {
    const asal = [KOTAK.selatan + b * PETAK, KOTAK.barat + k * PETAK]
    const isi = {}
    for (const { nama, garis, wilayah } of garisJalan) {
      const kena = [0, 1].every((s) => {
        const nilai = garis.map((p) => p[s])
        return Math.max(...nilai) >= asal[s] - TEPI && Math.min(...nilai) <= asal[s] + PETAK + TEPI
      })
      if (kena) (isi[`${nama}\n${wilayah}`] ??= []).push(kemas(garis, asal))
    }
    await tulis(`petak-${b}-${k}.json`, isi)
    jumlahPetak++
  }
}
console.log(`${urut.length} nama dalam ${potongan.size} potongan, ${jumlahPetak} petak`)
