import { lazy } from 'react'
import { Routes, Route, Link } from 'react-router-dom'
import Layout from './components/Layout'
import Beranda from './pages/beranda/Beranda'
import { t } from './lib/bahasa'

// Halaman lain baru diunduh saat dibuka, supaya kunjungan pertama ringan.
const Peta = lazy(() => import('./pages/peta/Peta'))
const Detail = lazy(() => import('./pages/detail/Detail'))
const Hujan = lazy(() => import('./pages/Hujan'))
const Ramalan = lazy(() => import('./pages/Ramalan'))
const Kemarau = lazy(() => import('./pages/Kemarau'))
const Riwayat = lazy(() => import('./pages/Riwayat'))
const InfoResmi = lazy(() => import('./pages/InfoResmi'))
const Tentang = lazy(() => import('./pages/Tentang'))
const Bantuan = lazy(() => import('./pages/bantuan/Bantuan'))
const Masuk = lazy(() => import('./pages/Masuk'))

function NotFound() {
  return (
    <section className="container section narrow">
      <h1>{t('Halaman tidak ditemukan')}</h1>
      <p className="muted">{t('Alamat ini tidak ada. Kembali ke peta untuk melihat kondisi terbaru.')}</p>
      <Link to="/peta" className="btn btn-primary">
        {t('Buka peta banjir')}
      </Link>
    </section>
  )
}

export default function App() {
  return (
    <Routes>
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
