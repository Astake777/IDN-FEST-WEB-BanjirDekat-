import { Link } from 'react-router-dom'
import { Clock } from 'lucide-react'
import { Badge } from '../../components/ui'
import { LEVELS } from '../../data/konstanta'
import { t } from '../../lib/bahasa'

export default function LaporanTerbaru({ laporan }) {
  // Hanya berjalan kalau isinya cukup untuk memenuhi lebar layar.
  const berjalan = laporan.length >= 6

  return (
    <section className="ticker" aria-labelledby="judul-terbaru">
      <div className="ticker-inner">
        <h2 id="judul-terbaru" className="ticker-title">
          <Clock size={16} aria-hidden="true" /> {t('Laporan terbaru')}
        </h2>
        <div className="marquee">
          <ul className={`marquee-track ${berjalan ? '' : 'is-diam'}`}>
            {(berjalan ? [0, 1] : [0]).map((copy) =>
              laporan.map((r) => (
                <li key={`${copy}-${r.id}`} aria-hidden={copy === 1 || undefined}>
                  <Link to={`/lokasi/${r.id}`} tabIndex={copy === 1 ? -1 : undefined}>
                    <Badge status={LEVELS[r.ketinggian].status} />
                    <span>{r.alamat}</span>
                    <span className="muted">{LEVELS[r.ketinggian].range}</span>
                  </Link>
                </li>
              )),
            )}
          </ul>
        </div>
      </div>
    </section>
  )
}
