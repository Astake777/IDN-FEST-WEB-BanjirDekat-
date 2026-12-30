// Menjalankan laporan_banjir.sql di Postgres sungguhan (PGlite, di dalam Node), lalu mencoba menipunya.
import { randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { PGlite } from '@electric-sql/pglite'
import { beforeAll, expect, test } from 'vitest'
import { KELURAHAN } from '../../src/data/konstanta'

const baca = (file) => readFileSync(new URL(file, import.meta.url), 'utf8')
const db = new PGlite()
const admin = async (sql, nilai) => (await db.query(sql, nilai)).rows

beforeAll(async () => {
  await db.exec(baca('./tiruan-supabase.sql'))
  // Dua kali, karena file ini harus aman dijalankan ulang di database yang sudah berisi.
  await db.exec(baca('../laporan_banjir.sql'))
  await db.exec(baca('../laporan_banjir.sql'))
}, 60_000)

async function sebagai(peran, user, sql, nilai) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: user })])
  await db.exec(`set role ${peran}`)
  try {
    return (await db.query(sql, nilai)).rows
  } finally {
    await db.exec('reset role')
  }
}
const warga = (user, sql, nilai) => sebagai('authenticated', user, sql, nilai)

const dariJaringan = (ip) =>
  admin("select set_config('request.headers', $1, false)", [JSON.stringify({ 'cf-connecting-ip': ip })])

async function wargaBaru() {
  const id = randomUUID()
  await admin('insert into auth.users values ($1)', [id])
  return id
}

async function unggah(user, eTag = randomUUID()) {
  const [{ id }] = await admin('insert into private.izin_unggah (user_id) values ($1) returning id', [user])
  const path = `${id}/1`
  await admin("insert into storage.objects values ('foto-laporan', $1, $2)", [path, { eTag }])
  return path
}

async function lapor(user, { lat = -6.3745, lng = 106.867, foto } = {}) {
  const [{ id }] = await warga(
    user,
    `insert into laporan_banjir (lat, lng, alamat, ketinggian, kondisi_jalan, foto, waktu_kejadian)
     values ($1, $2, 'Jl. Tes', 'selutut', 'tidak_bisa', $3, now()) returning id`,
    [lat, lng, [foto ?? (await unggah(user))]],
  )
  return id
}

const nilai = (user, id, setuju) =>
  warga(user, 'insert into konfirmasi_laporan (laporan_id, setuju) values ($1, $2)', [id, setuju])
const lihat = async (id) => (await admin('select * from laporan_banjir where id = $1', [id]))[0]

test('3 warga dari 3 jaringan membuat laporan terverifikasi', async () => {
  await dariJaringan('10.0.0.1')
  const id = await lapor(await wargaBaru())
  for (const ip of ['10.0.0.2', '10.0.0.3', '10.0.0.4']) {
    await dariJaringan(ip)
    await nilai(await wargaBaru(), id, true)
  }
  expect((await lihat(id)).status_cek).toBe('terverifikasi')
})

test('banyak sesi dari satu jaringan hanya dihitung satu suara', async () => {
  await dariJaringan('10.1.0.1')
  const id = await lapor(await wargaBaru())
  await dariJaringan('10.1.0.2')
  for (let i = 0; i < 4; i++) await nilai(await wargaBaru(), id, false)
  expect(await lihat(id)).toMatchObject({ sanggahan: 1, status_cek: 'menunggu' })
})

test('suara dari jaringan pelapor tidak dihitung', async () => {
  await dariJaringan('10.2.0.1')
  const id = await lapor(await wargaBaru())
  for (let i = 0; i < 3; i++) await nilai(await wargaBaru(), id, true)
  expect((await lihat(id)).konfirmasi).toBe(0)
})

test('pelapor tidak bisa menilai laporannya sendiri', async () => {
  const user = await wargaBaru()
  await expect(nilai(user, await lapor(user), true)).rejects.toMatchObject({ code: 'P0001' })
})

test('laporan ke-6 dalam satu jam ditolak', async () => {
  await dariJaringan('10.3.0.1')
  const user = await wargaBaru()
  for (let i = 0; i < 5; i++) await lapor(user)
  await expect(lapor(user)).rejects.toMatchObject({ code: 'BD001' })
})

test('lokasi di luar Depok dan foto yang tidak pernah diunggah ditolak', async () => {
  await dariJaringan('10.4.0.1')
  const user = await wargaBaru()
  await expect(lapor(user, { lat: -7.8 })).rejects.toMatchObject({ code: 'BD002' })
  await expect(lapor(user, { foto: `${user}/hantu.webp` })).rejects.toMatchObject({ code: 'BD004' })
})

test('foto orang lain tidak bisa dipakai, foto yang sama persis ditandai', async () => {
  await dariJaringan('10.5.0.1')
  const [asli, peniru] = [await wargaBaru(), await wargaBaru()]
  const foto = await unggah(asli, 'sama')
  expect((await lihat(await lapor(asli, { foto }))).foto_ulang).toBe(false)
  await expect(lapor(peniru, { foto })).rejects.toMatchObject({ code: '42501' })
  const salinan = await lapor(peniru, { foto: await unggah(peniru, 'sama') })
  expect((await lihat(salinan)).status_cek).toBe('diragukan')
})

test('alamat berisi tautan dan daftar foto bersarang ditolak', async () => {
  await dariJaringan('10.14.0.1')
  const user = await wargaBaru()
  const kirim = (alamat, foto) =>
    warga(
      user,
      `insert into laporan_banjir (lat, lng, alamat, ketinggian, kondisi_jalan, foto, waktu_kejadian)
       values (-6.3745, 106.867, $1, 'selutut', 'tidak_bisa', $2, now())`,
      [alamat, foto],
    )
  const [a, b] = [await unggah(user), await unggah(user)]
  await expect(kirim('Bantuan di evil.com/klaim', `{${a}}`)).rejects.toMatchObject({ code: '23514' })
  await expect(kirim('Jl. Raya', `{{${a},${b}}}`)).rejects.toMatchObject({ code: '23514' })
  await kirim('Jl. Raya Bogor KM.31, Gg. Melati No. 5', `{${a}}`)
})

test('laporan yang diputus palsu oleh petugas hilang dari publik', async () => {
  await dariJaringan('10.6.0.1')
  const id = await lapor(await wargaBaru())
  await admin("update laporan_banjir set putusan = 'palsu' where id = $1", [id])
  expect(await sebagai('anon', null, 'select id from laporan_banjir where id = $1', [id])).toEqual([])
})

test.each([
  "update laporan_banjir set putusan = 'benar'",
  'update laporan_banjir set ai_skor = 0',
  'select user_id from laporan_banjir',
  'select jaringan from konfirmasi_laporan',
  'select klaim_cek_foto(1)',
])('warga ditolak: %s', async (sql) => {
  await expect(warga(await wargaBaru(), sql)).rejects.toMatchObject({ code: '42501' })
})

test('satu laporan paling banyak 3 kali diperiksa detektor, satu per satu', async () => {
  await dariJaringan('10.7.0.1')
  const id = await lapor(await wargaBaru())
  const klaim = async () =>
    (await sebagai('service_role', null, 'select klaim_cek_foto($1) as foto', [id]))[0].foto
  for (let i = 0; i < 3; i++) {
    expect(await klaim()).toHaveLength(1)
    expect(await klaim()).toBeNull()
    await admin('update laporan_banjir set ai_dicek_at = null where id = $1', [id])
  }
  expect(await klaim()).toBeNull()
})

const mintaIzin = async (user) => (await warga(user, 'select minta_izin_unggah() as izin'))[0].izin
const unggahSendiri = (user, bucket, path) =>
  warga(user, 'insert into storage.objects (bucket_id, name) values ($1, $2)', [bucket, path])
const DITOLAK = { code: '42501' }

test('unggah tanpa izin, dengan izin orang lain, atau dengan nama bebas ditolak', async () => {
  await dariJaringan('10.9.0.1')
  const [user, lain] = [await wargaBaru(), await wargaBaru()]
  await expect(unggahSendiri(user, 'foto-laporan', `${randomUUID()}/1`)).rejects.toMatchObject(DITOLAK)
  const izin = await mintaIzin(user)
  await expect(unggahSendiri(lain, 'foto-laporan', `${izin}/1`)).rejects.toMatchObject(DITOLAK)
  await expect(unggahSendiri(user, 'foto-laporan', `${izin}/4`)).rejects.toMatchObject(DITOLAK)
  await expect(unggahSendiri(user, 'video-laporan', `${izin}/1`)).rejects.toMatchObject(DITOLAK)
})

test('satu izin cukup untuk 3 foto dan 1 video, lalu habis', async () => {
  await dariJaringan('10.10.0.1')
  const user = await wargaBaru()
  const izin = await mintaIzin(user)
  for (const nomor of [1, 2, 3]) await unggahSendiri(user, 'foto-laporan', `${izin}/${nomor}`)
  await unggahSendiri(user, 'video-laporan', `${izin}/video`)
  await expect(unggahSendiri(user, 'video-laporan', `${izin}/video`)).rejects.toMatchObject({
    code: '23505',
  })
})

test('izin kedaluwarsa setelah 15 menit', async () => {
  await dariJaringan('10.11.0.1')
  const user = await wargaBaru()
  const izin = await mintaIzin(user)
  await admin("update private.izin_unggah set created_at = now() - interval '16 minutes' where id = $1", [
    izin,
  ])
  await expect(unggahSendiri(user, 'foto-laporan', `${izin}/1`)).rejects.toMatchObject(DITOLAK)
})

test('izin dibatasi 10 per orang dan 30 per jaringan dalam satu jam', async () => {
  await dariJaringan('10.12.0.1')
  for (let orang = 0; orang < 3; orang++) {
    const user = await wargaBaru()
    for (let i = 0; i < 10; i++) await mintaIzin(user)
    await expect(mintaIzin(user)).rejects.toMatchObject({ code: 'BD005' })
  }
  await expect(mintaIzin(await wargaBaru())).rejects.toMatchObject({ code: 'BD005' })
})

test('video ditolak saat penyimpanan video penuh, foto tetap diterima', async () => {
  await dariJaringan('10.13.0.1')
  const user = await wargaBaru()
  const izin = await mintaIzin(user)
  await admin("insert into storage.objects values ('video-laporan', 'penuh', $1)", [
    { size: 500 * 1024 ** 2 },
  ])
  await expect(unggahSendiri(user, 'video-laporan', `${izin}/video`)).rejects.toMatchObject(DITOLAK)
  await unggahSendiri(user, 'foto-laporan', `${izin}/1`)
  await admin("delete from storage.objects where name = 'penuh'")
})

test('titik kelurahan di SQL sama dengan di konstanta.js', async () => {
  await dariJaringan('10.8.0.1')
  for (const k of KELURAHAN) {
    const id = await lapor(await wargaBaru(), { lat: k.center[0], lng: k.center[1] })
    expect((await lihat(id)).kelurahan).toBe(k.nama)
  }
})

// Laporanku: lewat laporan_saya(), hanya milik sendiri dan tanpa kolom rahasia.
test('laporan_saya hanya mengembalikan laporan milik sendiri', async () => {
  await dariJaringan('10.15.0.1')
  const [saya, orang] = [await wargaBaru(), await wargaBaru()]
  const [a, b] = [await lapor(saya), await lapor(saya)]
  await lapor(orang)
  const hasil = await warga(saya, 'select id from laporan_saya()')
  expect(hasil.map((r) => Number(r.id)).sort()).toEqual([Number(a), Number(b)].sort())
})

test('laporan_saya tidak bisa dipanggil tamu', async () => {
  await expect(sebagai('anon', null, 'select id from laporan_saya()')).rejects.toMatchObject(DITOLAK)
})

test('laporan_saya tidak membuka user_id, putusan, atau jaringan', async () => {
  const user = await wargaBaru()
  await lapor(user)
  const [baris] = await warga(user, 'select * from laporan_saya()')
  for (const kolom of ['user_id', 'putusan', 'jaringan']) expect(baris).not.toHaveProperty(kolom)
})

test('admin bisa menarik laporan dan mengembalikannya', async () => {
  await dariJaringan('10.16.0.1')
  const petugas = await wargaBaru()
  await admin('insert into private.admin values ($1)', [petugas])
  const id = await lapor(await wargaBaru())
  const tampil = () => sebagai('anon', null, 'select id from laporan_banjir where id = $1', [id])

  await warga(petugas, 'select tarik_laporan($1, true)', [id])
  expect(await tampil()).toHaveLength(0)
  expect((await lihat(id)).putusan_oleh).toBe(petugas)
  expect((await warga(petugas, 'select id from laporan_ditarik()')).map((r) => r.id)).toContain(id)

  await warga(petugas, 'select tarik_laporan($1, false)', [id])
  expect(await tampil()).toHaveLength(1)
})

test('mengembalikan laporan tidak menghapus putusan benar', async () => {
  await dariJaringan('10.16.0.2')
  const petugas = await wargaBaru()
  await admin('insert into private.admin values ($1)', [petugas])
  const id = await lapor(await wargaBaru())
  await admin("update laporan_banjir set putusan = 'benar' where id = $1", [id])
  await warga(petugas, 'select tarik_laporan($1, false)', [id])
  expect((await lihat(id)).putusan).toBe('benar')
})

test('bukan admin tidak bisa menarik laporan atau mengangkat diri jadi admin', async () => {
  await dariJaringan('10.16.0.3')
  const orang = await wargaBaru()
  const id = await lapor(orang)
  await expect(warga(orang, 'select tarik_laporan($1, true)', [id])).rejects.toMatchObject(DITOLAK)
  await expect(sebagai('anon', null, 'select tarik_laporan($1, true)', [id])).rejects.toMatchObject(DITOLAK)
  await expect(warga(orang, 'insert into private.admin values ($1)', [orang])).rejects.toMatchObject(DITOLAK)
  expect(await warga(orang, 'select id from laporan_ditarik()')).toEqual([])
  expect(await warga(orang, 'select saya_admin() as ya')).toEqual([{ ya: false }])
})

const tarikSendiri = (user, id) => warga(user, 'select tarik_laporan_saya($1)', [id])
const mundurkan = (id, jeda) =>
  admin('update laporan_banjir set putusan_at = now() - $2::interval where id = $1', [id, jeda])

test('pelapor bisa menarik laporannya sendiri dengan jeda 10 menit, paling banyak 5 kali sehari', async () => {
  await dariJaringan('10.17.0.1')
  const user = await wargaBaru()
  const ids = []
  for (let i = 0; i < 6; i++) {
    ids.push(await lapor(user))
    // Dimundurkan supaya tidak terkena batas 5 laporan per jam.
    await admin("update laporan_banjir set created_at = now() - interval '2 hours' where id = $1", [ids[i]])
  }
  const keenam = ids.pop()

  await tarikSendiri(user, ids[0])
  expect(await sebagai('anon', null, 'select id from laporan_banjir where id = $1', [ids[0]])).toEqual([])
  await expect(tarikSendiri(user, ids[1])).rejects.toMatchObject({ code: 'BD006' })
  await mundurkan(ids[0], '11 minutes')
  for (const id of ids.slice(1)) {
    await tarikSendiri(user, id)
    await mundurkan(id, '11 minutes')
  }

  await expect(tarikSendiri(user, keenam)).rejects.toMatchObject({ code: 'BD006' })
  await mundurkan(ids[0], '25 hours')
  await tarikSendiri(user, keenam)
})

test('laporan orang lain dan laporan yang sudah dibenarkan warga tidak bisa ditarik', async () => {
  await dariJaringan('10.17.0.2')
  const user = await wargaBaru()
  const id = await lapor(user)
  await expect(tarikSendiri(await wargaBaru(), id)).rejects.toMatchObject(DITOLAK)
  await expect(sebagai('anon', null, 'select tarik_laporan_saya($1)', [id])).rejects.toMatchObject(DITOLAK)
  await admin('update laporan_banjir set konfirmasi = 3 where id = $1', [id])
  await expect(tarikSendiri(user, id)).rejects.toMatchObject({ code: 'BD007' })
})

test('foto dari laporan yang ditarik sendiri boleh dipakai lagi, tapi bukan oleh orang lain', async () => {
  await dariJaringan('10.17.0.3')
  const [user, orang] = [await wargaBaru(), await wargaBaru()]
  const eTag = randomUUID()
  await tarikSendiri(user, await lapor(user, { foto: await unggah(user, eTag) }))
  const curian = await lapor(orang, { foto: await unggah(orang, eTag) })
  expect((await lihat(curian)).foto_ulang).toBe(true)
  await admin('delete from laporan_banjir where id = $1', [curian])
  expect((await lihat(await lapor(user, { foto: await unggah(user, eTag) }))).foto_ulang).toBe(false)
})
