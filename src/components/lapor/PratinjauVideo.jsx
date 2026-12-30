import { X } from 'lucide-react'
import { t } from '../../lib/bahasa'

// Video yang sedang dikecilkan atau yang siap dikirim.
export default function PratinjauVideo({ video }) {
  if (!video.url && video.persen === null) return null
  return (
    <div className="video-pratinjau">
      {video.url && (
        <div className="video-hasil">
          <video src={video.url} controls playsInline aria-label={t('Video yang akan dikirim')} />
          {video.suaraHilang && (
            <p className="hint" role="status">
              {t(
                'Suara video ini tidak bisa dibaca HP-mu, jadi hanya gambarnya yang terkirim. Tulis keterangannya di catatan.',
              )}
            </p>
          )}
          <button type="button" className="btn btn-quiet" onClick={video.hapus}>
            <X size={18} aria-hidden="true" /> {t('Hapus video')}
          </button>
        </div>
      )}
      {video.persen !== null && (
        <div className="video-proses">
          <label htmlFor="proses-video">
            {t('Mengecilkan video, tunggu sebentar... {persen}%', { persen: video.persen })}
          </label>
          <progress id="proses-video" max="100" value={video.persen} />
          <button type="button" className="btn btn-quiet" onClick={video.hapus}>
            {t('Batal pakai video')}
          </button>
        </div>
      )}
    </div>
  )
}
