import { Link } from 'react-router-dom'
import { Megaphone } from 'lucide-react'
import { LANGKAH } from './konten'
import { t } from '../../lib/bahasa'

export default function CaraLapor({ onLapor }) {
  return (
    <section className="section section-tint">
      <div className="container">
        <div className="section-head-center" data-reveal>
          <p className="label">{t('Cara kerja')}</p>
          <h2 className="h-section">{t('Cara melapor: empat langkah mudah')}</h2>
        </div>
        <ol className="steps-cards">
          {LANGKAH.map(({ icon: Icon, judul, isi }, i) => (
            <li key={judul} data-reveal style={{ '--i': i }}>
              <span className="steps-num tabular" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className="icon-tile tile-blue">
                <Icon size={20} aria-hidden="true" />
              </span>
              <h3>
                <span className="sr-only">{t('Langkah {n}: ', { n: i + 1 })}</span>
                {judul}
              </h3>
              <p className="muted">{isi}</p>
            </li>
          ))}
        </ol>
        <div className="section-foot-center" data-reveal>
          <button type="button" className="btn btn-primary btn-lg" onClick={onLapor}>
            <Megaphone size={18} aria-hidden="true" /> {t('Coba isi laporan')}
          </button>
          <Link to="/bantuan" className="btn btn-quiet btn-lg">
            {t('Lihat panduan bergambar')}
          </Link>
        </div>
      </div>
    </section>
  )
}
