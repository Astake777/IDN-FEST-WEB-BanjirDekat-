import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import WaterLine from '../../components/WaterLine'
import { t } from '../../lib/bahasa'

export default function Ajakan() {
  return (
    <section className="section section-cta">
      <div className="container">
        <div className="cta-band" data-reveal>
          <div className="cta-text">
            <p className="cta-kicker">
              <span className="live-dot" aria-hidden="true" /> {t('Dimulai dari Kec. Cimanggis, Depok')}
            </p>
            <h2>{t('Mulai dari satu kecamatan, bergerak bersama seluruh warga')}</h2>
            <p>{t('Bergabung sebagai pelapor sukarela dan bantu tetanggamu tetap aman.')}</p>
          </div>
          <div className="cta-actions">
            <Link to="/masuk?mode=daftar" className="btn btn-on-dark btn-lg">
              {t('Daftar jadi pelapor')}
            </Link>
            <Link to="/peta" className="btn btn-ghost-dark btn-lg">
              {t('Buka peta banjir')} <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
          <WaterLine className="waterline-cta" />
        </div>
      </div>
    </section>
  )
}
