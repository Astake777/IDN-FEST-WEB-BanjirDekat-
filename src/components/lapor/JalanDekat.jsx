import { useEffect, useRef } from 'react'
import { t } from '../../lib/bahasa'
import { reduceMotion } from '../../lib/gerak'

// Jalan di dekat pin. Yang terdekat sudah terpilih, warga tinggal memastikan atau memilih yang lain.
export default function JalanDekat({ daftar, terpilih, onPilih }) {
  const ref = useRef(null)
  useEffect(() => {
    if (daftar.length > 0)
      ref.current.scrollIntoView({ block: 'nearest', behavior: reduceMotion() ? 'auto' : 'smooth' })
  }, [daftar])
  if (daftar.length === 0) return null

  return (
    <div ref={ref} className="jalan-dekat" role="group" aria-labelledby="judul-jalan-dekat">
      <p id="judul-jalan-dekat">{t('Benar di jalan ini?')}</p>
      {daftar.map((j) => (
        <button key={j.id} type="button" aria-pressed={j.nama === terpilih} onClick={() => onPilih(j.nama)}>
          <strong>{j.nama}</strong>
          <small>{j.ket}</small>
        </button>
      ))}
    </div>
  )
}
