import { KELURAHAN } from '../data/konstanta'
import { t } from './bahasa'
import { jam, tanggalJam } from './waktu'

// Data langsung dari BMKG dan BNPB. Keduanya terbuka tanpa kunci dan wajib dicantumkan sebagai sumber.
const URL_PERINGATAN = 'https://www.bmkg.go.id/alerts/nowcast/id'
const URL_BNPB = 'https://gis.bnpb.go.id/server/rest/services/'
const BATAS_TUNGGU = 12e3

async function ambil(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout?.(BATAS_TUNGGU) })
  if (!res.ok) throw new Error(`${res.status} dari ${url}`)
  return res
}

function bacaXml(isi, url) {
  const xml = new DOMParser().parseFromString(isi, 'text/xml')
  if (xml.querySelector('parsererror')) throw new Error(`XML rusak dari ${url}`)
  return xml
}

const ambilXml = async (url) => bacaXml(await (await ambil(url)).text(), url)

const teks = (el, tag) => el.getElementsByTagName(tag)[0]?.textContent.trim() ?? ''

// ---------- Peringatan dini cuaca BMKG ----------

export function titikDalamPoligon([y, x], poligon) {
  let dalam = false
  for (let i = 0, j = poligon.length - 1; i < poligon.length; j = i++) {
    const [yi, xi] = poligon[i]
    const [yj, xj] = poligon[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) dalam = !dalam
  }
  return dalam
}

function kePeringatan(xml) {
  const poligon = [...xml.getElementsByTagName('polygon')].map((p) =>
    p.textContent
      .trim()
      .split(/\s+/)
      .map((t) => t.split(',').map(Number)),
  )
  const kena = KELURAHAN.some((k) => poligon.some((p) => titikDalamPoligon(k.center, p)))
  const judul = teks(xml, 'headline')
  const selesai = new Date(teks(xml, 'expires'))
  return {
    id: teks(xml, 'identifier'),
    sumber: 'BMKG',
    jenis: kena ? 'Peringatan' : 'Cuaca',
    status: kena ? 'siaga' : 'info',
    waktu: new Date(teks(xml, 'sent')),
    selesai,
    judul,
    isi: t('{judul}, berlaku {mulai} sampai {selesai}. {wilayah}', {
      judul,
      mulai: jam(teks(xml, 'effective')),
      selesai: tanggalJam(selesai),
      wilayah: kena
        ? t('Kec. Cimanggis termasuk wilayah peringatan ini.')
        : t('Kec. Cimanggis tidak termasuk wilayah peringatan ini.'),
    }),
    detail: teks(xml, 'description'),
  }
}

export async function muatPeringatan() {
  const rss = await ambilXml(URL_PERINGATAN)
  const tautan = [...rss.getElementsByTagName('item')]
    .filter((i) => /Jawa Barat|Jabodetabek/i.test(teks(i, 'title')))
    .map((i) => teks(i, 'link'))
  const daftar = await Promise.all(tautan.map(async (url) => kePeringatan(await ambilXml(url))))
  return daftar.filter((p) => p.selesai > new Date())
}

// RSS hanya memuat peringatan yang masih berlaku, tapi file lamanya tetap tersimpan dengan nama berurutan:
// CJB (Jawa Barat) + tanggal UTC + nomor urut. Nomor berikutnya diminta sampai tidak ada lagi (404).
// Satu per satu, karena BMKG menolak alamat yang meminta terlalu cepat (429), dan prakiraan cuaca ikut tertolak.
const arsip = new Map()

export async function muatPeringatanLama(hariLalu) {
  const tgl = new Date(Date.now() - hariLalu * 864e5).toISOString().slice(0, 10).replaceAll('-', '')
  if (arsip.has(tgl)) return arsip.get(tgl)
  const daftar = []
  for (let n = 1; ; n++) {
    const url = `${URL_PERINGATAN}/CJB${tgl}${String(n).padStart(3, '0')}_alert.xml`
    const res = await fetch(url, { signal: AbortSignal.timeout?.(BATAS_TUNGGU) })
    if (res.status === 404) break
    if (!res.ok) throw new Error(`${res.status} dari ${url}`)
    daftar.unshift(kePeringatan(bacaXml(await res.text(), url)))
  }
  const lewat = daftar.filter((p) => p.selesai <= new Date())
  if (hariLalu > 0) arsip.set(tgl, lewat) // hari ini masih bisa bertambah
  return lewat
}

// ---------- Rekap bencana BNPB ----------

export const TAHUN_REKAP = 2025
const KODE_DEPOK = 3276

export async function muatRekapBnpb() {
  const param = new URLSearchParams({
    where: `Kode_Kab=${KODE_DEPOK}`,
    outFields: 'BANJIR,CUACA_EKSTREM,TANAH_LONGSOR',
    returnGeometry: false,
    f: 'json',
  })
  const { features, error } = await (
    await ambil(`${URL_BNPB}Jumlah_Bencana_kabkot_${TAHUN_REKAP}/MapServer/13/query?${param}`)
  ).json()
  // Server BNPB membalas 200 walau gagal, pesan salahnya ada di `error`.
  if (error) throw new Error(`BNPB: ${error.message}`)
  return features.slice(0, 1).flatMap(({ attributes: a }) => [
    { nama: t('Banjir'), jumlah: a.BANJIR },
    { nama: t('Cuaca ekstrem'), jumlah: a.CUACA_EKSTREM },
    { nama: t('Tanah longsor'), jumlah: a.TANAH_LONGSOR },
  ])
}

// ---------- Zona bahaya banjir InaRISK BNPB ----------

// Kotak yang sama dengan batas titik laporan di trigger saring_laporan.
export const BATAS_BAHAYA = [
  [-6.5, 106.69],
  [-6.28, 106.95],
]
const [[selatan, barat], [utara, timur]] = BATAS_BAHAYA

// Ukuran gambar mengikuti perbandingan kotak di proyeksi peta (3857). Kalau berbeda, server melebarkan kotaknya dan gambar bergeser.
export const URL_BAHAYA = `${URL_BNPB}inarisk/layer_bahaya_banjir/ImageServer/exportImage?${new URLSearchParams(
  {
    bbox: [barat, selatan, timur, utara].join(),
    bboxSR: 4326,
    imageSR: 3857,
    size: '1200,1022',
    format: 'png32',
    transparent: true,
    f: 'image',
  },
)}`

// Indeks bahaya kekeringan InaRISK (0 sampai 1) di titik tengah tiap kelurahan.
export const muatBahayaKering = () =>
  Promise.all(
    KELURAHAN.map(async ({ nama, center: [y, x] }) => {
      const param = new URLSearchParams({
        geometry: JSON.stringify({ x, y, spatialReference: { wkid: 4326 } }),
        geometryType: 'esriGeometryPoint',
        returnGeometry: false,
        returnCatalogItems: false,
        f: 'json',
      })
      const { value, error } = await (
        await ambil(`${URL_BNPB}inarisk/INDEKS_BAHAYA_KEKERINGAN/ImageServer/identify?${param}`)
      ).json()
      if (error) throw new Error(`BNPB: ${error.message}`)
      return { nama, indeks: value === 'NoData' ? null : Number(value) }
    }),
  )
