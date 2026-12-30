import { lazy, Suspense } from 'react'
import { Link } from 'react-router-dom'
import { Megaphone, Map, CheckCircle2, ArrowRight } from 'lucide-react'
import CountUp from '../../components/CountUp'
import Rain from '../../components/Rain'
import { Badge, Foto } from '../../components/ui'
import WaterLine from '../../components/WaterLine'
import { LEVELS, URUTAN_LEVEL } from '../../data/konstanta'
import { statusWilayah, terparah, tingkat } from '../../lib/hitung'
import { lalu } from '../../lib/waktu'
import { t } from '../../lib/bahasa'

// Peta (Leaflet) lumayan besar, jadi menyusul setelah tulisan utama tampil.
const PetaBeranda = lazy(() => import('./PetaBeranda'))

export default function Hero({ status, laporan, onLapor }) {
  const baru = laporan[0]
  const parah = terparah(laporan)
  const diKelurahan = parah
    ? laporan
        .filter((r) => r.kelurahan === parah.kelurahan)
        .slice(0, 7)
        .reverse()
    : []
  const zones = status === 'ready' ? statusWilayah(laporan) : []
  const zonaBahaya = zones.find((z) => z.status === 'bahaya')

  return (
    <section className="home-hero">
      <Rain />
      <div className="container home-hero-grid">
        <div className="home-hero-text">
          <p className="live-pill">
            <span className="live-dot" aria-hidden="true" />
            <span>
              {status === 'loading' && t('Memuat laporan')}
              {status === 'error' && t('Laporan gagal dimuat')}
              {status === 'ready' && <CountUp value={t('{n} laporan aktif', { n: laporan.length })} />} ·{' '}
              {t('Depok dan sekitarnya')}
            </span>
          </p>
          <h1>
            {t('Pantau banjir di sekitarmu,')} <span className="hl">{t('dari laporan warga terdekat')}</span>
          </h1>
          <p className="lead">
            {t(
              'Laporkan genangan, cek ketinggian air, dan temukan jalan yang masih bisa dilewati. Semua di satu peta yang diisi langsung oleh warga.',
            )}
          </p>
          <div className="hero-actions">
            <button type="button" className="btn btn-alert btn-lg" onClick={onLapor}>
              <Megaphone size={18} aria-hidden="true" /> {t('Lapor banjir sekarang')}
            </button>
            <Link to="/peta" className="btn btn-on-dark btn-lg">
              <Map size={18} aria-hidden="true" /> {t('Lihat peta banjir')}
            </Link>
          </div>
          <ul className="hero-facts">
            <li>
              <CheckCircle2 size={16} aria-hidden="true" /> {t('Bisa melapor tanpa akun')}
            </li>
            <li>
              <CheckCircle2 size={16} aria-hidden="true" /> {t('Gratis untuk warga')}
            </li>
          </ul>
        </div>

        <div className="hero-map">
          <div className="hero-map-frame">
            {zonaBahaya && (
              <Link to="/peta?status=bahaya" className="map-bar">
                <span className="live-dot" aria-hidden="true" />
                <span className="map-bar-text">
                  <strong>{zonaBahaya.nama}</strong> {t('berstatus Bahaya')}
                </span>
                <span className="map-bar-meta">
                  {t('Lihat di peta')} <ArrowRight size={14} aria-hidden="true" />
                </span>
              </Link>
            )}

            <div className="map-stage">
              <Suspense fallback={<div className="hero-map-canvas" />}>
                <PetaBeranda zones={zones} reports={laporan} liveId={baru?.id} />
              </Suspense>

              {parah && (
                <Link to={`/lokasi/${parah.id}`} className="map-gauge">
                  <span className="float-kicker">
                    {t('Terparah')} · {parah.alamat}
                  </span>
                  <span className="float-big tabular">
                    {LEVELS[parah.ketinggian].range} <Badge status={LEVELS[parah.ketinggian].status} />
                  </span>
                  {diKelurahan.length > 1 && (
                    <span className="mini-bars" aria-hidden="true">
                      {diKelurahan.map((r, i) => (
                        <span
                          key={r.id}
                          className={`mini-bar-${LEVELS[r.ketinggian].status}`}
                          style={{ height: `${((tingkat(r) + 1) / URUTAN_LEVEL.length) * 100}%`, '--j': i }}
                        />
                      ))}
                    </span>
                  )}
                  <span className="float-kicker">
                    {t('{n} laporan terakhir di {kel}', {
                      n: diKelurahan.length,
                      kel: parah.kelurahan ?? t('Depok dan sekitarnya'),
                    })}
                  </span>
                </Link>
              )}
            </div>

            {!baru && status === 'ready' && (
              <p className="map-sheet">{t('Belum ada laporan banjir dalam 24 jam terakhir.')}</p>
            )}
            {baru && (
              <Link to={`/lokasi/${baru.id}`} className="map-sheet">
                <Foto src={baru.foto[0]} className="hero-map-photo" />
                <span className="hero-map-card-text">
                  <span className="map-sheet-kicker">
                    {t('Laporan terbaru')} · {lalu(baru.waktu)}
                  </span>
                  <span className="hero-map-card-title">{baru.alamat}</span>
                  <span className="muted">
                    {baru.kelurahan ?? t('Depok dan sekitarnya')} · {LEVELS[baru.ketinggian].range}
                  </span>
                </span>
                <Badge status={LEVELS[baru.ketinggian].status} />
              </Link>
            )}
          </div>
        </div>
      </div>
      <WaterLine className="waterline-hero" />
    </section>
  )
}
