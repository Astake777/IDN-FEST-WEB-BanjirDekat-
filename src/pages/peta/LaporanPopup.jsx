import { Link } from 'react-router-dom'
import { Badge, Foto, Keabsahan } from '../../components/ui'
import { JALAN, LEVELS } from '../../data/konstanta'
import { cekSuara, ubahSuara } from '../../lib/laporan'
import { useTanda } from '../../lib/useTanda'
import { lalu } from '../../lib/waktu'
import { t } from '../../lib/bahasa'

export default function LaporanPopup({ r }) {
  const { nilai, sibuk, pesan, pilih } = useTanda(cekSuara, ubahSuara, r.id)
  const level = LEVELS[r.ketinggian]
  return (
    <div className="popup">
      <Foto src={r.foto[0]} />
      <div className="popup-body">
        <div className="popup-title">
          <span>{r.alamat}</span>
          <Badge status={level.status} />
        </div>
        <p className="popup-meta">
          {t('Dilaporkan {waktu} · {tempat}', {
            waktu: lalu(r.waktu),
            tempat: r.kelurahan ?? t('Depok dan sekitarnya'),
          })}
        </p>
        <dl className="popup-facts">
          <div>
            <dt>{t('Ketinggian')}</dt>
            <dd className="text-blue">{level.range}</dd>
          </div>
          <div>
            <dt>{t('Akses jalan')}</dt>
            <dd className={`text-${JALAN[r.jalan].status}`}>{JALAN[r.jalan].label}</dd>
          </div>
        </dl>
        <Keabsahan laporan={r} />
        <div className="popup-actions">
          <button
            type="button"
            className="btn btn-primary"
            aria-pressed={nilai === true}
            disabled={sibuk}
            onClick={() => pilih(true)}
          >
            {t('Masih banjir')}
          </button>
          <button
            type="button"
            className="btn btn-quiet"
            aria-pressed={nilai === false}
            disabled={sibuk}
            onClick={() => pilih(false)}
          >
            {t('Tidak ada banjir')}
          </button>
        </div>
        {pesan && (
          <p className="popup-meta" role="status">
            {pesan}
          </p>
        )}
        <Link to={`/lokasi/${r.id}`} className="popup-link">
          {t('Lihat detail')}
        </Link>
      </div>
    </div>
  )
}
