import { lazy, Suspense, useState } from 'react'
import { Link, useOutletContext, useSearchParams } from 'react-router-dom'
import { EyeOff, LogOut, Pencil, RotateCcw, X } from 'lucide-react'
import { Badge, DataState, Foto, Keabsahan } from '../../components/ui'
import Rain from '../../components/Rain'
import WaterLine from '../../components/WaterLine'
import { LEVELS } from '../../data/konstanta'
import { LOKAL, t } from '../../lib/bahasa'
import { namaAkun, pesanError, ubahNama, useAdmin } from '../../lib/auth'
import {
  muatDitarik,
  muatLaporanSaya,
  muatPantauan,
  tarikLaporan,
  tarikLaporanSaya,
  ubahPantauan,
} from '../../lib/laporan'
import { reduceMotion } from '../../lib/gerak'
import { supabase } from '../../lib/supabase'
import { kabariPerubahan, useData } from '../../lib/useData'
import { lalu } from '../../lib/waktu'

// Peta dimuat saat dibutuhkan saja, supaya halaman masuk tetap ringan di HP.
const PetaSaya = lazy(() => import('./PetaSaya'))

const kosong = async () => []

const jadwal = (tanggal) =>
  new Date(tanggal).toLocaleDateString(LOKAL, { day: 'numeric', month: 'long', year: 'numeric' })

function NamaAkun({ akun }) {
  const [edit, setEdit] = useState(false)
  const [nama, setNama] = useState('')
  const [sibuk, setSibuk] = useState(false)
  const [msg, setMsg] = useState('')
  const tampil = namaAkun(akun) || t('Pelapor')

  async function simpan(e) {
    e.preventDefault()
    setSibuk(true)
    setMsg('')
    try {
      await ubahNama(nama.trim())
      setEdit(false)
    } catch (err) {
      setMsg(pesanError(err))
    } finally {
      setSibuk(false)
    }
  }

  if (!edit)
    return (
      <div className="akun-nama">
        <h1>{t('Halo, {nama}', { nama: tampil })}</h1>
        <button
          type="button"
          className="btn btn-quiet btn-sm"
          onClick={() => {
            setNama(namaAkun(akun))
            setEdit(true)
          }}
        >
          <Pencil size={16} aria-hidden="true" /> {t('Ubah nama')}
        </button>
      </div>
    )

  return (
    <form className="akun-edit" onSubmit={simpan}>
      <label htmlFor="nama-baru">{t('Nama')}</label>
      <div className="akun-edit-baris">
        <input
          id="nama-baru"
          value={nama}
          onChange={(e) => setNama(e.target.value)}
          required
          maxLength={80}
          autoComplete="name"
        />
        <button type="submit" className="btn btn-primary" disabled={sibuk}>
          {sibuk ? t('Menyimpan...') : t('Simpan')}
        </button>
        <button type="button" className="btn btn-quiet" onClick={() => setEdit(false)}>
          {t('Batal')}
        </button>
      </div>
      {msg && (
        <p className="hint" role="alert">
          {msg}
        </p>
      )}
    </form>
  )
}

function Baris({ r, galat, onFokus, onTarik, onLepas, onKembalikan }) {
  return (
    <li className="akun-baris">
      <button type="button" className="akun-pilih" onClick={() => onFokus(r)}>
        <Foto src={r.foto[0]} className="akun-foto" label={t('Foto laporan')} />
        <span className="akun-teks">
          <span className="row-title">{r.alamat}</span>
          <span className="row-sub">{lalu(r.waktu)}</span>
          <Badge status={LEVELS[r.ketinggian].status} />
          <Keabsahan laporan={r} />
        </span>
      </button>
      <div className="akun-aksi">
        {onKembalikan ? (
          <button type="button" className="btn btn-quiet btn-sm" onClick={() => onKembalikan(r.id)}>
            <RotateCcw size={16} aria-hidden="true" /> {t('Kembalikan ke peta')}
          </button>
        ) : (
          <Link to={`/lokasi/${r.id}`} className="btn btn-quiet btn-sm">
            {t('Buka detail')}
          </Link>
        )}
        {/* Laporan yang sudah pasti tidak bisa ditarik pelapornya, jadi tombolnya tidak ditawarkan. */}
        {onTarik && r.status_cek !== 'terverifikasi' && (
          <button type="button" className="btn btn-quiet btn-sm" onClick={() => onTarik(r.id)}>
            <EyeOff size={16} aria-hidden="true" /> {t('Tarik laporan')}
          </button>
        )}
        {onLepas && (
          <button type="button" className="btn btn-quiet btn-sm" onClick={() => onLepas(r.id)}>
            <X size={16} aria-hidden="true" /> {t('Hapus dari pantauan')}
          </button>
        )}
      </div>
      {r.ditarik_pelapor && <p className="hint">{t('Ditarik oleh pelapornya')}</p>}
      {galat && (
        <p className="auth-msg galat" role="alert">
          {galat}
        </p>
      )}
    </li>
  )
}

export default function Akun({ akun }) {
  const { openReport } = useOutletContext()
  const laporan = useData(muatLaporanSaya)
  const pantau = useData(muatPantauan)
  const admin = useAdmin()
  const ditarik = useData(admin ? muatDitarik : kosong)
  const [params] = useSearchParams()
  const [tabPilih, setTab] = useState(params.get('tab') ?? 'laporan')
  const tab = tabPilih === 'ditarik' && !admin ? 'laporan' : tabPilih
  const [fokus, setFokus] = useState(null)
  const [msg, setMsg] = useState(null)
  const aktif = { laporan, pantau, ditarik }[tab] ?? laporan
  const siapLaporan = laporan.status === 'ready'
  const angka = (sumber, n) => (sumber.status === 'ready' ? n : '–')
  const konfirmasi = laporan.data.reduce((n, r) => n + r.konfirmasi, 0)
  const inisial = (namaAkun(akun) || akun.email || '?').trim().charAt(0).toUpperCase()

  function fokusKe(r) {
    setFokus([r.lat, r.lng])
    document
      .getElementById('peta-saya')
      ?.scrollIntoView({ block: 'nearest', behavior: reduceMotion() ? 'auto' : 'smooth' })
  }

  async function jalankan(id, aksi) {
    setMsg(null)
    try {
      await aksi()
    } catch (err) {
      setMsg({ id, teks: pesanError(err) })
    }
  }
  const lepas = (id) => jalankan(id, () => ubahPantauan(id, false).then(kabariPerubahan))
  const kembalikan = (id) => jalankan(id, () => tarikLaporan(id, false))
  const tarik = (id) =>
    window.confirm(
      t(
        'Tarik laporan ini dari peta? Kamu tidak bisa mengembalikannya sendiri, dan harus menunggu 10 menit sebelum menarik laporan lain.',
      ),
    ) && jalankan(id, () => tarikLaporanSaya(id))
  const galat = (id) => msg?.id === id && msg.teks

  return (
    <section className="akun">
      <header className="akun-kepala">
        <div className="akun-profil">
          <span className="akun-avatar" aria-hidden="true">
            {inisial}
          </span>
          <div>
            <NamaAkun akun={akun} />
            <p className="muted">{akun.email}</p>
            <p className="akun-bergabung">{t('Bergabung {tanggal}', { tanggal: jadwal(akun.created_at) })}</p>
          </div>
        </div>
        <dl className="akun-angka">
          <div>
            <dt>{t('Laporan terkirim')}</dt>
            <dd>{angka(laporan, laporan.data.length)}</dd>
          </div>
          <div>
            <dt>{t('Konfirmasi warga')}</dt>
            <dd>{angka(laporan, konfirmasi)}</dd>
          </div>
          <div>
            <dt>{t('Lokasi dipantau')}</dt>
            <dd>{angka(pantau, pantau.data.length)}</dd>
          </div>
        </dl>
        <Rain />
        <WaterLine />
      </header>

      <div id="peta-saya" className="akun-peta">
        <Suspense
          fallback={<div className="skeleton akun-peta-muat" role="status" aria-label={t('Memuat peta')} />}
        >
          <PetaSaya reports={aktif.status === 'ready' ? aktif.data : []} target={fokus} />
        </Suspense>
      </div>

      <div className="akun-isi">
        <div className="segmented akun-tabs" role="group" aria-label={t('Pilih daftar')}>
          <button type="button" aria-pressed={tab === 'laporan'} onClick={() => setTab('laporan')}>
            {t('Laporanku')}
          </button>
          <button type="button" aria-pressed={tab === 'pantau'} onClick={() => setTab('pantau')}>
            {t('Dipantau')}
          </button>
          {admin && (
            <button type="button" aria-pressed={tab === 'ditarik'} onClick={() => setTab('ditarik')}>
              {t('Ditarik')}
            </button>
          )}
        </div>

        {tab === 'ditarik' && (
          <DataState
            status={ditarik.status}
            data={ditarik.data}
            empty={t('Belum ada laporan yang ditarik. Tombolnya ada di halaman tiap laporan.')}
          >
            {(list) => (
              <ul className="akun-daftar">
                {list.map((r) => (
                  <Baris key={r.id} r={r} galat={galat(r.id)} onFokus={fokusKe} onKembalikan={kembalikan} />
                ))}
              </ul>
            )}
          </DataState>
        )}
        {tab === 'ditarik' ? null : tab === 'laporan' ? (
          <>
            <DataState
              status={laporan.status}
              data={laporan.data}
              empty={t('Kamu belum punya laporan. Lapor saat melihat banjir di sekitarmu.')}
            >
              {(list) => (
                <ul className="akun-daftar">
                  {list.map((r) => (
                    <Baris key={r.id} r={r} galat={galat(r.id)} onFokus={fokusKe} onTarik={tarik} />
                  ))}
                </ul>
              )}
            </DataState>
            {siapLaporan && laporan.data.length === 0 && (
              <button type="button" className="btn btn-primary akun-ajak" onClick={() => openReport()}>
                {t('Lapor banjir')}
              </button>
            )}
          </>
        ) : (
          <>
            <DataState
              status={pantau.status}
              data={pantau.data}
              empty={t('Belum ada lokasi yang dipantau. Buka satu laporan lalu tekan Pantau lokasi.')}
            >
              {(list) => (
                <ul className="akun-daftar">
                  {list.map((r) => (
                    <Baris key={r.id} r={r} galat={galat(r.id)} onFokus={fokusKe} onLepas={lepas} />
                  ))}
                </ul>
              )}
            </DataState>
            {pantau.status === 'ready' && pantau.data.length === 0 && (
              <Link to="/peta" className="btn btn-primary akun-ajak">
                {t('Buka peta')}
              </Link>
            )}
          </>
        )}

        <button type="button" className="btn btn-quiet akun-keluar" onClick={() => supabase.auth.signOut()}>
          <LogOut size={16} aria-hidden="true" /> {t('Keluar')}
        </button>
      </div>
    </section>
  )
}
