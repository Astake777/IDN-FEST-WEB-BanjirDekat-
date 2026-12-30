import { STATUS, URUTAN_STATUS } from '../../data/konstanta'
import { t } from '../../lib/bahasa'

// `jumlah`: banyak kelurahan per status, atau null selama data belum ada.
export default function SaringStatus({ jumlah, pilihan, onPilih }) {
  return (
    <div className="status-filter" role="group" aria-label={t('Saring menurut status kelurahan')}>
      {URUTAN_STATUS.map((s) => (
        <button
          key={s}
          type="button"
          className={`status-tile status-tile-${s}`}
          aria-pressed={pilihan === s}
          onClick={() => onPilih(pilihan === s ? null : s)}
        >
          <span>
            <span className="status-tile-num tabular">{jumlah?.[s] ?? '-'}</span> {t('kelurahan')}
          </span>
          <strong>{STATUS[s].label}</strong>
          <span>{STATUS[s].arti}</span>
        </button>
      ))}
    </div>
  )
}
