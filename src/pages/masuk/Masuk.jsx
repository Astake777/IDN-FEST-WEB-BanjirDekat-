import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation, useOutletContext, useSearchParams } from 'react-router-dom'
import { Eye, EyeOff, Info } from 'lucide-react'
import Rain from '../../components/Rain'
import WaterLine from '../../components/WaterLine'
import { t } from '../../lib/bahasa'
import {
  adaErrorOAuth,
  ambilKembali,
  bersihkanErrorOAuth,
  googleAktif,
  hapusKembali,
  kembaliDariGoogle,
  masukGoogle,
  pathAman,
  pesanError,
  selesaikanGoogle,
  useAkun,
} from '../../lib/auth'
import { supabase } from '../../lib/supabase'
import Akun from './Akun'

// Logo Google resmi: empat warna dipakai sesuai pedoman branding Google.
function LogoGoogle() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <path
        fill="#EA4335"
        d="M24 9.5c3.5 0 6.6 1.2 9 3.5l6.7-6.7C35.6 2.4 30.2 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.8 6C12.3 13.5 17.7 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4 7.1-10 7.1-17.5z"
      />
      <path
        fill="#FBBC05"
        d="M10.4 28.8c-.5-1.4-.8-3-.8-4.8s.3-3.3.8-4.8l-7.8-6C.9 16.4 0 20.1 0 24s.9 7.6 2.6 11l7.8-6.2z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.8 2.3-8.4 2.3-6.3 0-11.7-4.3-13.6-10l-7.8 6C6.5 42.6 14.6 48 24 48z"
      />
    </svg>
  )
}

// Dipasang ulang saat pindah antara Masuk dan Daftar, jadi pesan dan isian lama ikut hilang.
function MasukForm({ daftar, kembali, state, openReport }) {
  const [msg, setMsg] = useState(() =>
    !daftar && adaErrorOAuth()
      ? { teks: pesanError({ code: 'google_gagal' }), galat: true }
      : { teks: '', galat: false },
  )
  const [sibuk, setSibuk] = useState(kembaliDariGoogle)
  const [lihatSandi, setLihatSandi] = useState(false)

  // Alamat dibersihkan setelah pesannya dibaca, supaya tidak muncul lagi saat dimuat ulang.
  useEffect(() => {
    bersihkanErrorOAuth()
    if (!kembaliDariGoogle()) return
    selesaikanGoogle().then((error) => {
      if (!error) return
      setMsg({ teks: pesanError(error), galat: true })
      setSibuk(false)
    })
  }, [])

  async function loginGoogle() {
    setSibuk(true)
    setMsg({ teks: '', galat: false })
    const aktif = await googleAktif()
    if (aktif !== true) {
      setMsg({ teks: pesanError({ code: aktif === false ? 'google_mati' : 'gangguan' }), galat: true })
      setSibuk(false)
      return
    }
    const error = await masukGoogle(kembali)
    // Kalau berhasil, halaman langsung berpindah ke Google dan tidak ada yang perlu diatur di sini.
    if (error) {
      setMsg({ teks: pesanError(error), galat: true })
      setSibuk(false)
    }
  }

  async function submit(e) {
    e.preventDefault()
    const { nama, email, password } = Object.fromEntries(new FormData(e.currentTarget))
    setSibuk(true)
    setMsg({ teks: '', galat: false })
    const { data, error } = daftar
      ? await supabase.auth.signUp({
          email,
          password,
          options: { data: { nama }, emailRedirectTo: `${window.location.origin}/masuk` },
        })
      : await supabase.auth.signInWithPassword({ email, password })
    setSibuk(false)
    if (error) setMsg({ teks: pesanError(error), galat: true })
    else if (!data.session)
      setMsg({ teks: t('Akun dibuat. Buka emailmu dan klik tautan konfirmasi, lalu masuk.'), galat: false })
  }

  return (
    <>
      <div className="auth-judul">
        <h1>{daftar ? t('Daftar jadi pelapor') : t('Masuk ke BanjirDekat')}</h1>
        <p className="muted">
          {daftar
            ? t('Akun membuat laporanmu tercatat atas namamu dan bisa memantau lokasi.')
            : t('Masuk untuk melihat dan memantau laporanmu.')}
        </p>
      </div>

      {state?.pesan && (
        <p className="auth-pesan">
          <Info size={16} aria-hidden="true" /> {state.pesan}
        </p>
      )}

      <button type="button" className="btn-google" onClick={loginGoogle} disabled={sibuk}>
        <LogoGoogle />
        {t('Lanjut dengan Google')}
      </button>

      <div className="auth-garis">
        <span>{t('atau pakai email')}</span>
      </div>

      <form className="auth-form" onSubmit={submit}>
        {daftar && (
          <div className="field">
            <label htmlFor="nama">{t('Nama')}</label>
            <input id="nama" name="nama" required maxLength={80} autoComplete="name" />
          </div>
        )}
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" required autoComplete="email" />
        </div>
        <div className="field">
          <label htmlFor="password">{t('Kata sandi')}</label>
          <div className="input-sandi">
            <input
              id="password"
              name="password"
              type={lihatSandi ? 'text' : 'password'}
              required
              minLength={6}
              autoComplete={daftar ? 'new-password' : 'current-password'}
              aria-describedby={daftar ? 'pw-hint' : undefined}
            />
            <button
              type="button"
              className="sandi-lihat"
              aria-label={lihatSandi ? t('Sembunyikan kata sandi') : t('Tampilkan kata sandi')}
              aria-pressed={lihatSandi}
              onClick={() => setLihatSandi((v) => !v)}
            >
              {lihatSandi ? <EyeOff size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}
            </button>
          </div>
          {daftar && (
            <p className="hint" id="pw-hint">
              {t('Minimal 6 karakter')}
            </p>
          )}
        </div>
        {msg.teks && (
          <p className={`auth-msg ${msg.galat ? 'galat' : ''}`} role={msg.galat ? 'alert' : 'status'}>
            {msg.galat && <Info size={14} aria-hidden="true" />} {msg.teks}
          </p>
        )}
        <button type="submit" className="btn btn-primary auth-submit" disabled={sibuk}>
          {sibuk ? t('Memproses...') : daftar ? t('Buat akun') : t('Masuk')}
        </button>
      </form>

      <p className="auth-alt">
        {daftar ? t('Sudah punya akun?') : t('Belum punya akun?')}{' '}
        <Link to={daftar ? '/masuk' : '/masuk?mode=daftar'} state={state}>
          {daftar ? t('Masuk') : t('Daftar')}
        </Link>
      </p>

      <button type="button" className="auth-lapor" onClick={openReport}>
        {t('Lapor tanpa akun')}
      </button>
    </>
  )
}

export default function Masuk() {
  const akun = useAkun()
  const { openReport } = useOutletContext()
  const { state } = useLocation()
  const [params] = useSearchParams()
  // Mode ada di alamat, jadi tombol Kembali browser dan tautan bisa dibagikan.
  const daftar = params.get('mode') === 'daftar'
  // Dari halaman yang butuh akun (state), atau dari sesi sebelum login Google.
  const kembali = pathAman(state?.kembali) ?? ambilKembali()

  useEffect(() => {
    if (akun) hapusKembali()
  }, [akun])

  if (akun && kembali) return <Navigate to={kembali} replace />
  if (akun) return <Akun akun={akun} />

  return (
    <section className="auth">
      <div className="auth-kolom">
        <MasukForm
          key={daftar ? 'daftar' : 'masuk'}
          daftar={daftar}
          kembali={kembali}
          state={state}
          openReport={openReport}
        />
      </div>
      <aside className="auth-panel">
        <Rain />
        <WaterLine />
        <div className="auth-panel-isi">
          <p className="auth-panel-judul">{t('Satu akun untuk laporanmu')}</p>
          <ul>
            <li>{t('Lihat semua laporan yang kamu kirim, lengkap dengan statusnya.')}</li>
            <li>{t('Pantau lokasi yang sering kamu lewati.')}</li>
            <li>{t('Nama dan emailmu tidak ditampilkan di peta.')}</li>
          </ul>
        </div>
      </aside>
    </section>
  )
}
