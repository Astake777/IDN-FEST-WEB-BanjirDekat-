import { Badge } from './ui'
import { JALAN, LEVELS } from '../data/konstanta'
import { lalu } from '../lib/waktu'
import { t } from '../lib/bahasa'

export default function DaftarJalan({ laporan }) {
  return (
    <ul className="rows">
      {laporan.map((r) => (
        <li key={r.id} className="row">
          <div className="row-main">
            <p className="row-title">{r.alamat}</p>
            <p className="row-sub">
              {t('Air {range} · {waktu}', { range: LEVELS[r.ketinggian].range, waktu: lalu(r.waktu) })}
            </p>
          </div>
          <Badge status={JALAN[r.jalan].status}>{JALAN[r.jalan].label}</Badge>
        </li>
      ))}
    </ul>
  )
}
