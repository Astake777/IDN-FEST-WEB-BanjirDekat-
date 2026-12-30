import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { EyeOff } from 'lucide-react'
import { pesanError, useAdmin } from '../../lib/auth'
import { t } from '../../lib/bahasa'
import { tarikLaporan } from '../../lib/laporan'

// Hanya tampil untuk admin. Izin sebenarnya tetap diperiksa database (fungsi tarik_laporan).
export default function TarikLaporan({ id }) {
  const admin = useAdmin()
  const navigate = useNavigate()
  const [sibuk, setSibuk] = useState(false)
  const [pesan, setPesan] = useState('')
  if (!admin) return null

  async function tarik() {
    if (!window.confirm(t('Tarik laporan ini? Warga tidak bisa melihatnya lagi sampai kamu kembalikan.')))
      return
    setSibuk(true)
    try {
      await tarikLaporan(id, true)
      navigate('/masuk?tab=ditarik')
    } catch (err) {
      setPesan(pesanError(err))
      setSibuk(false)
    }
  }

  return (
    <section className="panel" aria-labelledby="judul-admin">
      <h2 id="judul-admin" className="panel-title">
        {t('Khusus admin')}
      </h2>
      <p className="muted">
        {t('Tarik laporan yang palsu, salah, atau tidak pantas. Datanya tidak dihapus.')}
      </p>
      <button type="button" className="btn btn-quiet" disabled={sibuk} onClick={tarik}>
        <EyeOff size={18} aria-hidden="true" /> {sibuk ? t('Memproses...') : t('Tarik laporan')}
      </button>
      {pesan && (
        <p className="hint" role="alert">
          {pesan}
        </p>
      )}
    </section>
  )
}
