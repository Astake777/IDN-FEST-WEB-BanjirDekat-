import { Link } from 'react-router-dom'
import { CheckCircle2, MessageCircle } from 'lucide-react'
import { tautanWa } from '../../lib/wa'
import { t } from '../../lib/bahasa'

export default function LaporanTerkirim({ laporan, onClose }) {
  return (
    <div className="modal-body sent" role="status">
      <CheckCircle2 size={56} aria-hidden="true" className="text-aman" />
      <h3>{t('Laporanmu sudah terkirim')}</h3>
      <p>
        {t(
          'Terima kasih. Warga lain sekarang bisa melihatnya di peta. Kalau 3 warga membenarkan, laporanmu dianggap pasti.',
        )}
      </p>
      {laporan.videoGagal && (
        <p className="muted">{t('Videonya tidak ikut terkirim, tapi laporan dan fotonya sudah masuk.')}</p>
      )}
      <a className="btn btn-wa" href={tautanWa(laporan)} target="_blank" rel="noreferrer">
        <MessageCircle size={20} aria-hidden="true" /> {t('Kabari lewat WhatsApp')}
      </a>
      <Link to={`/lokasi/${laporan.id}`} className="btn btn-quiet" onClick={onClose}>
        {t('Lihat laporanku')}
      </Link>
      <button type="button" className="link-btn" onClick={onClose}>
        {t('Selesai')}
      </button>
    </div>
  )
}
