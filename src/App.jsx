import { lazy } from 'react'
import { Routes, Route, Link } from 'react-router-dom'
import Layout from './components/Layout'
import { PageHero } from './components/ui'
import Beranda from './pages/beranda/Beranda'
import { t } from './lib/bahasa'
import { useLokasiTampil } from './lib/pindah'

// Halaman lain baru diunduh saat dibuka, supaya kunjungan pertama ringan. Key = bagian pertama alamatnya.
const UNDUH = {
  peta: () => import('./pages/peta/Peta'),
  lokasi: () => import('./pages/detail/Detail'),
  hujan: () => import('./pages/Hujan'),
  ramalan: () => import('./pages/Ramalan'),
  kemarau: () => import('./pages/Kemarau'),
  riwayat: () => import('./pages/Riwayat'),
  'info-resmi': () => import('./pages/InfoResmi'),
  tentang: () => import('./pages/Tentang'),
  bantuan: () => import('./pages/bantuan/Bantuan'),
  masuk: () => import('./pages/Masuk'),
}
const Peta = lazy(UNDUH.peta)
const Detail = lazy(UNDUH.lokasi)
const Hujan = lazy(UNDUH.hujan)
const Ramalan = lazy(UNDUH.ramalan)
const Kemarau = lazy(UNDUH.kemarau)
const Riwayat = lazy(UNDUH.riwayat)
const InfoResmi = lazy(UNDUH['info-resmi'])
const Tentang = lazy(UNDUH.tentang)
const Bantuan = lazy(UNDUH.bantuan)
const Masuk = lazy(UNDUH.masuk)

const unduhHalaman = (pathname) => UNDUH[pathname.split('/')[1]]?.()

function NotFound() {
  return (
    <PageHero
      title={t('Halaman tidak ditemukan')}
      lead={t('Alamat ini tidak ada. Kembali ke peta untuk melihat kondisi terbaru.')}
    >
      <Link to="/peta" className="btn btn-primary hero-tombol">
        {t('Buka peta banjir')}
      </Link>
    </PageHero>
  )
}

export default function App() {
  const lokasi = useLokasiTampil(unduhHalaman)
  return (
    <Routes location={lokasi}>
      <Route element={<Layout />}>
        <Route index element={<Beranda />} />
        <Route path="peta" element={<Peta />} />
        <Route path="lokasi/:id" element={<Detail />} />
        <Route path="hujan" element={<Hujan />} />
        <Route path="ramalan" element={<Ramalan />} />
        <Route path="kemarau" element={<Kemarau />} />
        <Route path="riwayat" element={<Riwayat />} />
        <Route path="info-resmi" element={<InfoResmi />} />
        <Route path="tentang" element={<Tentang />} />
        <Route path="bantuan" element={<Bantuan />} />
        <Route path="masuk" element={<Masuk />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
