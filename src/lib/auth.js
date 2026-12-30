import { useEffect, useState } from 'react'
import { t } from './bahasa'
import { supabase } from './supabase'

const PESAN = {
  invalid_credentials: t('Email atau kata sandi salah.'),
  email_not_confirmed: t('Email belum dikonfirmasi. Buka tautan yang kami kirim ke emailmu.'),
  user_already_exists: t('Email ini sudah terdaftar. Silakan masuk.'),
  weak_password: t('Kata sandi terlalu lemah. Pakai minimal 6 karakter.'),
  over_email_send_rate_limit: t('Terlalu banyak permintaan. Coba lagi beberapa menit lagi.'),
  over_request_rate_limit: t('Terlalu banyak percobaan. Coba lagi beberapa menit lagi.'),
  BD001: t('Sudah terlalu banyak laporan dalam satu jam. Coba lagi nanti. Kalau darurat, hubungi 112.'),
  BD002: t('Titik lokasi di luar Depok dan sekitarnya. Periksa lagi titik di peta.'),
  BD003: t('Kejadian lebih dari 3 hari lalu tidak bisa dilaporkan.'),
  BD004: t('Foto belum terunggah. Coba kirim lagi.'),
  BD005: t('Terlalu banyak unggahan dalam satu jam. Coba lagi nanti. Kalau darurat, hubungi 112.'),
  BD006: t(
    'Belum bisa menarik lagi. Tunggu 10 menit setelah penarikan terakhir, paling banyak 5 kali sehari.',
  ),
  BD007: t(
    'Laporan ini sudah dibenarkan warga, jadi tidak bisa ditarik. Kalau airnya sudah surut, kirim laporan baru.',
  ),
  video_rusak: t('Videonya tidak bisa dibaca. Coba video lain, atau kirim tanpa video.'),
  video_format: t(
    'HP ini belum bisa mengolah format video itu. Kirim tanpa video saja, fotonya sudah cukup.',
  ),
  video_besar: t('Videonya masih terlalu besar. Rekam yang lebih pendek, atau kirim tanpa video.'),
  video_tanpa_foto: t('Gambar dari videonya tidak bisa diambil. Tambahkan satu foto, lalu kirim lagi.'),
  foto_ai: t('Salah satu foto ditandai sebagai gambar buatan AI. Pakai foto asli dari lokasi.'),
  foto_rusak: t('Salah satu foto tidak bisa dibaca. Ganti dengan foto lain.'),
  anonymous_provider_disabled: t('Lapor tanpa akun belum diaktifkan. Silakan masuk dulu.'),
  google_mati: t('Masuk dengan Google belum diaktifkan. Pakai email dulu.'),
  google_gagal: t('Masuk dengan Google gagal. Coba lagi, atau pakai email.'),
  gangguan: t('Terjadi gangguan. Periksa koneksi internet lalu coba lagi.'),
}

export const pesanError = (err) => PESAN[err.code] ?? PESAN.gangguan

// Google memberi nama lewat full_name atau name, sedangkan daftar lewat email memakai nama.
export const namaAkun = (akun) =>
  akun.user_metadata?.nama ?? akun.user_metadata?.full_name ?? akun.user_metadata?.name ?? ''

// Akun permanen yang sedang masuk. Pelapor anonim dianggap belum punya akun.
export function useAkun() {
  const [akun, setAkun] = useState(null)
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setAkun(session && !session.user.is_anonymous ? session.user : null)
    })
    return () => data.subscription.unsubscribe()
  }, [])
  return akun
}

// Hanya untuk menampilkan tombol. Setiap tindakan admin diperiksa lagi oleh database.
export function useAdmin() {
  const akun = useAkun()
  const [adminId, setAdminId] = useState(null)
  useEffect(() => {
    if (akun) supabase.rpc('saya_admin').then(({ data }) => setAdminId(data === true ? akun.id : null))
  }, [akun])
  return Boolean(akun) && adminId === akun.id
}

// Dipakai sebelum menulis data. Warga tanpa akun otomatis mendapat sesi anonim.
export async function pastikanUser() {
  const { data } = await supabase.auth.getSession()
  if (data.session) return data.session.user
  const res = await supabase.auth.signInAnonymously()
  if (res.error) throw res.error
  return res.data.user
}

export const ubahNama = (nama) =>
  supabase.auth.updateUser({ data: { nama } }).then(({ error }) => {
    if (error) throw error
  })

// Path tujuan setelah masuk hanya boleh di situs ini. "//host" dan "/\" bisa mengarah ke situs lain.
export const pathAman = (p) =>
  typeof p === 'string' && p.startsWith('/') && !p.startsWith('//') && !p.includes('\\') ? p : null

// Disimpan di sessionStorage karena login Google membuat halaman ini dimuat ulang lewat Google.
const KUNCI_KEMBALI = 'banjirdekat-kembali'
export function simpanKembali(p) {
  try {
    if (pathAman(p)) sessionStorage.setItem(KUNCI_KEMBALI, p)
  } catch {
    // penyimpanan diblokir browser, pengguna diarahkan ke beranda saja
  }
}
export function ambilKembali() {
  try {
    return pathAman(sessionStorage.getItem(KUNCI_KEMBALI))
  } catch {
    return null
  }
}
export function hapusKembali() {
  try {
    sessionStorage.removeItem(KUNCI_KEMBALI)
  } catch {
    // tidak apa-apa, nilainya hanya dipakai sekali
  }
}

// Null kalau pengecekan gagal, supaya gangguan jaringan tidak dikira Google belum aktif.
export async function googleAktif() {
  try {
    const res = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/auth/v1/settings`, {
      headers: { apikey: import.meta.env.VITE_SUPABASE_ANON_KEY },
    })
    const { external } = await res.json()
    return external?.google === true
  } catch {
    return null
  }
}

// Mengalihkan ke Google. Balasan berupa error hanya kalau gagal sebelum halaman berpindah.
export async function masukGoogle(kembali) {
  simpanKembali(kembali)
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: `${window.location.origin}/masuk` },
  })
  return error
}

// Supabase menaruh error OAuth di query atau hash. Dibersihkan dari alamat supaya pesan tidak muncul lagi.
const KUNCI_ERROR = ['error', 'error_code', 'error_description']
export const adaErrorOAuth = () =>
  [
    ...new URLSearchParams(window.location.search).keys(),
    ...new URLSearchParams(window.location.hash.slice(1)).keys(),
  ].some((k) => KUNCI_ERROR.includes(k))

export function bersihkanErrorOAuth() {
  if (!adaErrorOAuth()) return
  const q = new URLSearchParams(window.location.search)
  const h = new URLSearchParams(window.location.hash.slice(1))
  KUNCI_ERROR.forEach((k) => {
    q.delete(k)
    h.delete(k)
  })
  const sisa = q.toString() ? `?${q}` : ''
  window.history.replaceState(null, '', window.location.pathname + sisa)
}
