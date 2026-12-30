import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import ReportForm from './ReportForm'
import { t } from '../../lib/bahasa'

// `awal`: isian awal form, misalnya lokasi yang sedang diperbarui.
export default function ReportModal({ awal, onClose }) {
  const ref = useRef(null)
  const [langkah, setLangkah] = useState(0)

  useEffect(() => {
    if (!ref.current.open) ref.current.showModal()
  }, [])

  function tutup() {
    if (
      langkah === 0 ||
      window.confirm(t('Laporan belum terkirim. Kalau ditutup, isiannya hilang. Tetap tutup?'))
    )
      onClose()
  }

  // Tombol kembali di HP Android dan tombol Esc mundur satu langkah, bukan membuang isian.
  function mundur(e) {
    if (e.target !== e.currentTarget || langkah === 0) return // batal memilih foto juga mengirim "cancel"
    e.preventDefault()
    setLangkah(langkah - 1)
  }

  return (
    <dialog ref={ref} className="modal" aria-labelledby="judul-lapor" onCancel={mundur} onClose={onClose}>
      <div className="modal-head">
        <h2 id="judul-lapor">{t('Lapor banjir')}</h2>
        <button type="button" className="icon-btn" onClick={tutup} aria-label={t('Tutup form laporan')}>
          <X size={20} aria-hidden="true" />
        </button>
      </div>
      <ReportForm awal={awal} langkah={langkah} setLangkah={setLangkah} onClose={onClose} />
    </dialog>
  )
}
