import { MapPin } from 'lucide-react'
import PesanSalah from './PesanSalah'
import { t } from '../../lib/bahasa'

export default function CariAlamat({ alamat, onPilih, salah }) {
  const { teks, daftar, info, ketik, tutup } = alamat
  const terbuka = daftar?.length > 0

  // Enter memilih hasil teratas. Esc hanya menutup daftar, bukan form lapornya.
  function tombol(e) {
    if (!terbuka) return
    if (e.key === 'Enter') onPilih(daftar[0])
    else if (e.key === 'Escape') tutup()
    else return
    e.preventDefault()
  }

  return (
    <div className="field cari-alamat">
      <label htmlFor="alamat">{t('Nama jalan atau tempat')}</label>
      <input
        id="alamat"
        name="alamat"
        value={teks}
        onChange={(e) => ketik(e.target.value)}
        onKeyDown={tombol}
        maxLength={120}
        placeholder={t('Ketik, misalnya: Pasar Cisalak')}
        autoComplete="off"
        aria-describedby="info-alamat"
      />
      {terbuka && (
        <div className="cari-kotak">
          <ul className="cari-hasil" aria-label={t('Tempat yang cocok')}>
            {daftar.map((p) => (
              <li key={p.id}>
                <button type="button" onClick={() => onPilih(p)}>
                  <MapPin size={20} aria-hidden="true" />
                  <span>
                    <strong>{p.nama}</strong>
                    {p.ket && <small>{p.ket}</small>}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <button type="button" className="btn btn-quiet cari-tutup" onClick={tutup}>
            {t('Tutup')}
          </button>
        </div>
      )}
      <p id="info-alamat" className="hint" role="status">
        {terbuka ? t('Pilih tempat yang dimaksud.') : info}
      </p>
      <PesanSalah>{salah}</PesanSalah>
    </div>
  )
}
