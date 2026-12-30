import { FITUR } from './konten'
import { t } from '../../lib/bahasa'

export default function Fitur() {
  return (
    <section className="section">
      <div className="container">
        <div className="section-head-center" data-reveal>
          <p className="label">{t('Fitur utama')}</p>
          <h2 className="h-section">{t('Semua yang warga butuhkan saat banjir')}</h2>
          <p className="muted">
            {t('Dirancang sederhana agar bisa dipakai siapa saja, bahkan di tengah kondisi darurat.')}
          </p>
        </div>
        <ul className="feature-grid">
          {FITUR.map(({ icon: Icon, tone, judul, isi }, i) => (
            <li
              key={judul}
              className={`feature-card ${tone === 'hero' ? 'feature-hero' : ''}`}
              data-reveal
              style={{ '--i': i % 4 }}
            >
              <span className={`icon-tile tile-${tone}`}>
                <Icon size={20} aria-hidden="true" />
              </span>
              <h3>{judul}</h3>
              <p>{isi}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
