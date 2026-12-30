import { useState } from 'react'
import { Layers } from 'lucide-react'
import { t } from '../../lib/bahasa'

const LAPISAN = [
  ['titik', t('Laporan warga')],
  ['zona', t('Warna tiap kelurahan')],
  ['bahaya', t('Daerah rawan banjir (BNPB)')],
]

// Di laptop selalu terbuka. Di HP dilipat menjadi satu tombol supaya peta tidak tertutup.
export default function AturPeta({ layers, onUbah }) {
  const [buka, setBuka] = useState(false)
  return (
    <fieldset className={`layer-panel ${buka ? 'is-open' : ''}`} aria-label={t('Atur peta')}>
      <button type="button" className="layer-toggle" aria-expanded={buka} onClick={() => setBuka((v) => !v)}>
        <Layers size={16} aria-hidden="true" /> {t('Atur peta')}
      </button>
      <legend>
        <Layers size={16} aria-hidden="true" /> {t('Atur peta')}
      </legend>
      {LAPISAN.map(([key, label]) => (
        <label key={key} className="check check-sm">
          <input type="checkbox" checked={layers[key]} onChange={() => onUbah(key)} />
          {label}
        </label>
      ))}
    </fieldset>
  )
}
