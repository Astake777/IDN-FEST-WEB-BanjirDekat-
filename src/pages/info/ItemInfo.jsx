import { BadgeCheck, ChevronDown, Clock } from 'lucide-react'
import { Badge } from '../../components/ui'
import { t } from '../../lib/bahasa'
import { tanggalJam } from '../../lib/waktu'

// Jenis dari sumber data. Yang tidak ada di daftar tampil apa adanya.
const JENIS = { Peringatan: t('Peringatan'), Cuaca: t('Cuaca'), Gangguan: t('Gangguan') }

export default function ItemInfo({ info: i, lewat, buka, onBuka }) {
  return (
    <li id={`info-${i.id}`} className="news-item">
      <span className={`news-src news-src-${i.sumber.toLowerCase()}`}>{i.sumber}</span>
      <div className="news-main">
        <p className="news-meta">
          <Badge status={lewat ? 'info' : i.status}>
            {lewat ? t('Sudah berakhir') : (JENIS[i.jenis] ?? i.jenis)}
          </Badge>
          <span>
            <Clock size={14} aria-hidden="true" /> {tanggalJam(i.waktu)}
          </span>
          {i.jenis !== 'Gangguan' && (
            <span className="text-aman">
              <BadgeCheck size={14} aria-hidden="true" /> {t('Sumber resmi')}
            </span>
          )}
        </p>
        <h3>{i.judul}</h3>
        <p className="muted">{i.isi}</p>
        {buka && (
          <p className="news-detail" id={`detail-${i.id}`}>
            {i.detail}
          </p>
        )}
        {i.detail && (
          <button
            type="button"
            className="link-btn"
            aria-expanded={buka}
            aria-controls={`detail-${i.id}`}
            onClick={onBuka}
          >
            {buka ? t('Tutup') : t('Baca selengkapnya')}
            <ChevronDown size={16} aria-hidden="true" className={buka ? 'rotate' : ''} />
          </button>
        )}
      </div>
    </li>
  )
}
