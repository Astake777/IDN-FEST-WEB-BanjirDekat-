import { Ban, Car, Truck } from 'lucide-react'
import { JALAN } from '../../data/konstanta'
import PesanSalah from './PesanSalah'
import { t } from '../../lib/bahasa'

const IKON = { bisa_dilalui: Car, kendaraan_tinggi: Truck, tidak_bisa: Ban }

export default function LangkahJalan({ hidden, salah }) {
  return (
    <fieldset className="field" hidden={hidden}>
      <legend className="sr-only">{t('Kondisi jalan')}</legend>
      <div className="lapor-isi">
        {Object.entries(JALAN).map(([key, j]) => {
          const Ikon = IKON[key]
          return (
            <label key={key} className={`choice choice-jalan choice-${j.status}`}>
              <input type="radio" name="kondisi_jalan" value={key} />
              <Ikon size={28} aria-hidden="true" className={`text-${j.status}`} />
              <strong>{j.label}</strong>
            </label>
          )
        })}
      </div>
      <PesanSalah>{salah.jalan}</PesanSalah>
    </fieldset>
  )
}
