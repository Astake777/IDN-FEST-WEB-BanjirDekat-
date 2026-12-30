import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { KEBUTUHAN } from './konten'
import { t } from '../../lib/bahasa'

export default function Kebutuhan({ onLapor }) {
  return (
    <section className="section">
      <div className="container problem">
        <div data-reveal>
          <p className="label">{t('Mulai dari sini')}</p>
          <h2 className="h-section">{t('Apa yang kamu butuhkan sekarang?')}</h2>
          <p className="muted problem-lead">
            {t(
              'Informasi banjir sering tersebar di grup chat dan sulit dipastikan. BanjirDekat merapikan laporan warga supaya kamu cepat menemukan jawabannya.',
            )}
          </p>
        </div>
        <ul className="problem-list">
          {KEBUTUHAN.map(({ icon: Icon, tone, judul, isi, ke, telepon }, i) => {
            const Kartu = ke ? Link : telepon ? 'a' : 'button'
            const tujuan = ke
              ? { to: ke }
              : telepon
                ? { href: `tel:${telepon}` }
                : { type: 'button', onClick: onLapor }
            return (
              <li key={judul} data-reveal style={{ '--i': i + 1 }}>
                <Kartu className="butuh card-lift" {...tujuan}>
                  <span className={`icon-tile tile-${tone}`}>
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  <span className="butuh-teks">
                    <strong>{judul}</strong>
                    <span>{isi}</span>
                  </span>
                  <ArrowRight size={18} aria-hidden="true" />
                </Kartu>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
