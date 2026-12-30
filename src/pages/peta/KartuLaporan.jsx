import { Link } from 'react-router-dom'
import { Crosshair } from 'lucide-react'
import { Badge, Foto } from '../../components/ui'
import { LEVELS } from '../../data/konstanta'
import { lalu } from '../../lib/waktu'
import { t } from '../../lib/bahasa'

export default function KartuLaporan({ laporan: r, onTampilkan }) {
  const level = LEVELS[r.ketinggian]
  return (
    <li className="report-card">
      <Foto src={r.foto[0]} className="report-card-photo" />
      <div className="report-card-main">
        <Link to={`/lokasi/${r.id}`} className="report-card-title">
          {r.alamat}
        </Link>
        <p className="muted">
          {r.kelurahan ?? t('Depok dan sekitarnya')}
          {r.status_cek === 'diragukan' && <strong className="text-waspada"> · {t('Diragukan')}</strong>}
        </p>
        <p className="report-card-meta">
          <span className="text-blue tabular">{level.range}</span>
          <span className="muted">{lalu(r.waktu)}</span>
        </p>
      </div>
      <div className="report-card-side">
        <Badge status={level.status} />
        <button
          type="button"
          className="icon-btn"
          aria-label={t('Tampilkan {alamat} di peta', { alamat: r.alamat })}
          onClick={() => onTampilkan([r.lat, r.lng])}
        >
          <Crosshair size={18} aria-hidden="true" />
        </button>
      </div>
    </li>
  )
}
