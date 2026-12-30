import { supabase } from './supabase'
import { pastikanUser } from './auth'
import { siapkanFoto } from './foto'
import { gambarDariVideo } from './video'
import { muatPeringatan } from './resmi'
import { kabariPerubahan } from './useData'

const JAM = 3600e3
const BUCKET = 'foto-laporan'
const BUCKET_VIDEO = 'video-laporan'
const KOLOM =
  'id, lat, lng, alamat, kelurahan, ketinggian, kondisi_jalan, foto, video, waktu_kejadian, catatan, konfirmasi, sanggahan, foto_ulang, ai_skor, status_cek'

// Laporan lebih lama dari ini tidak lagi dianggap kondisi terkini.
export const JAM_AKTIF = 24

const isi = ({ data, error }) => {
  if (error) throw error
  return data
}

const alamatFile = (bucket, path) => supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl

const keLaporan = ({ kondisi_jalan, waktu_kejadian, foto, video, ...r }) => ({
  ...r,
  jalan: kondisi_jalan,
  waktu: new Date(waktu_kejadian),
  foto: foto.map((path) => alamatFile(BUCKET, path)),
  video: video && alamatFile(BUCKET_VIDEO, video),
})

const sejak = (jam) => new Date(Date.now() - jam * JAM).toISOString()

// ---------- Baca ----------

export async function muatLaporanAktif() {
  const rows = await supabase
    .from('laporan_banjir')
    .select(KOLOM)
    .gte('waktu_kejadian', sejak(JAM_AKTIF))
    .order('waktu_kejadian', { ascending: false })
    .then(isi)
  return rows.map(keLaporan)
}

// Satu laporan beserta laporan lain di sekitarnya (kira-kira radius 500 m), urut terbaru.
export async function muatLokasi(id) {
  if (!/^\d+$/.test(id)) return null
  const row = await supabase.from('laporan_banjir').select(KOLOM).eq('id', id).maybeSingle().then(isi)
  if (!row) return null
  const d = 0.0045
  const sekitar = await supabase
    .from('laporan_banjir')
    .select(KOLOM)
    .gte('lat', row.lat - d)
    .lte('lat', row.lat + d)
    .gte('lng', row.lng - d)
    .lte('lng', row.lng + d)
    .order('waktu_kejadian', { ascending: false })
    .limit(50)
    .then(isi)
  return { laporan: keLaporan(row), sekitar: sekitar.map(keLaporan) }
}

export const muatKejadian = () =>
  supabase.from('kejadian_banjir').select('*').order('tanggal', { ascending: false }).then(isi)

// Info yang diisi manual digabung dengan peringatan dini BMKG yang sedang berlaku.
export async function muatInfoResmi() {
  const [manual, bmkg] = await Promise.all([
    supabase.from('info_resmi').select('*').order('waktu', { ascending: false }).limit(50).then(isi),
    muatPeringatan().catch((err) => {
      console.error(err)
      // Harus terlihat, supaya daftar kosong tidak dikira berarti tidak ada peringatan.
      return [
        {
          id: 'bmkg-gangguan',
          sumber: 'BMKG',
          jenis: 'Gangguan',
          status: 'waspada',
          waktu: new Date(),
          judul: 'Peringatan dini BMKG gagal dimuat',
          isi: 'Peringatan dini belum bisa ditampilkan di sini. Cek langsung di bmkg.go.id.',
        },
      ]
    }),
  ])
  return [...bmkg, ...manual].sort((a, b) => new Date(b.waktu) - new Date(a.waktu))
}

export const muatPosko = () => supabase.from('posko').select('*').order('nama').then(isi)

export async function muatJumlahLaporan() {
  const hitung = () => supabase.from('laporan_banjir').select('id', { count: 'exact', head: true })
  const [total, terverifikasi] = await Promise.all([hitung(), hitung().eq('status_cek', 'terverifikasi')])
  if (total.error || terverifikasi.error) throw total.error ?? terverifikasi.error
  return { total: total.count, terverifikasi: terverifikasi.count }
}

// ---------- Tulis ----------

async function unggah(bucket, path, blob) {
  const { error } = await supabase.storage.from(bucket).upload(path, blob, { contentType: blob.type })
  if (error) throw error
  return path
}

// "Jalan Radar Auri, depan gerbang". Panjangnya dibatasi di isian supaya muat di kolom alamat.
export const alamatLengkap = (form) =>
  [form.get('alamat'), form.get('detail')]
    .map((b) => b.trim())
    .filter(Boolean)
    .join(', ')

export async function kirimLaporan({ form, lokasi, fotos, video }) {
  // Satu per satu supaya HP dengan memori kecil tidak kehabisan ruang.
  const siap = []
  // Peta, daftar, dan detektor AI butuh foto. Kalau hanya ada video, satu gambarnya dipakai sebagai foto.
  const file = fotos.length > 0 ? fotos.map((f) => f.file) : [await gambarDariVideo(video)]
  for (const f of file) siap.push(await siapkanFoto(f))
  await pastikanUser()
  // Izin diminta setelah foto dan video siap, karena hanya berlaku sebentar.
  const izin = await supabase.rpc('minta_izin_unggah').then(isi)
  const foto = await Promise.all(siap.map(({ blob }, i) => unggah(BUCKET, `${izin}/${i + 1}`, blob)))
  // Laporan lebih penting daripada videonya, jadi tetap dikirim walau video gagal terunggah.
  const pathVideo = video
    ? await unggah(BUCKET_VIDEO, `${izin}/video`, video).catch((err) => console.error(err))
    : null
  const [lat, lng] = lokasi
  const { id } = await supabase
    .from('laporan_banjir')
    .insert({
      lat,
      lng,
      alamat: alamatLengkap(form),
      ketinggian: form.get('ketinggian'),
      kondisi_jalan: form.get('kondisi_jalan'),
      foto,
      video: pathVideo ?? null,
      foto_hash: siap.map(({ hash }) => hash),
      waktu_kejadian: new Date(`${form.get('tanggal')}T${form.get('jam')}`).toISOString(),
      catatan: form.get('catatan').trim() || null,
    })
    .select('id')
    .single()
    .then(isi)
  kabariPerubahan()
  // Tidak ditunggu: kalau detektor sedang mati, laporan tetap masuk dengan status belum diperiksa.
  supabase.functions.invoke('cek-foto', { body: { id } }).then(kabariPerubahan, console.error)
  return { id, videoGagal: Boolean(video && !pathVideo) }
}

// Baris milik user sendiri untuk satu laporan, atau null kalau belum ada.
async function barisSaya(tabel, kolom, laporanId) {
  const { data } = await supabase.auth.getSession()
  if (!data.session) return null
  return supabase.from(tabel).select(kolom).eq('laporan_id', laporanId).maybeSingle().then(isi)
}

// Suara warga: true = masih banjir, false = tidak ada banjir, null = belum bersuara.
export const cekSuara = (id) => barisSaya('konfirmasi_laporan', 'setuju', id).then((r) => r?.setuju ?? null)

export async function ubahSuara(id, setuju) {
  await pastikanUser()
  await supabase.from('konfirmasi_laporan').delete().eq('laporan_id', id).then(isi)
  if (setuju !== null) await supabase.from('konfirmasi_laporan').insert({ laporan_id: id, setuju }).then(isi)
  kabariPerubahan()
}

export const cekPantauan = (id) => barisSaya('pantauan', 'laporan_id', id).then((r) => r && true)

export async function ubahPantauan(id, aktif) {
  const q = supabase.from('pantauan')
  await (aktif ? q.insert({ laporan_id: id }) : q.delete().eq('laporan_id', id)).then(isi)
}

// Lewat fungsi laporan_saya() karena user_id tidak bisa dibaca langsung dari tabel.
export const muatLaporanSaya = () =>
  supabase
    .rpc('laporan_saya')
    .then(isi)
    .then((rows) => rows.map(keLaporan))

export const muatDitarik = () =>
  supabase
    .rpc('laporan_ditarik')
    .then(isi)
    .then((rows) => rows.map(keLaporan))

export async function tarikLaporan(id, tarik) {
  await supabase.rpc('tarik_laporan', { id_laporan: id, tarik }).then(isi)
  kabariPerubahan()
}

export async function tarikLaporanSaya(id) {
  await supabase.rpc('tarik_laporan_saya', { id_laporan: id }).then(isi)
  kabariPerubahan()
}

export async function muatPantauan() {
  const rows = await supabase
    .from('pantauan')
    .select(`laporan_banjir!inner(${KOLOM})`) // laporan yang disembunyikan petugas ikut hilang
    .order('created_at', { ascending: false })
    .then(isi)
  return rows.map((r) => keLaporan(r.laporan_banjir))
}
