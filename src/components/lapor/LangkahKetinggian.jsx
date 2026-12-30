import genangan from '../../assets/ketinggian/genangan.webp'
import semataKaki from '../../assets/ketinggian/semata_kaki.webp'
import selutut from '../../assets/ketinggian/selutut.webp'
import sepinggang from '../../assets/ketinggian/sepinggang.webp'
import { LEVELS } from '../../data/konstanta'
import PesanSalah from './PesanSalah'
import { t } from '../../lib/bahasa'

const GAMBAR = { genangan, semata_kaki: semataKaki, selutut, sepinggang }

export default function LangkahKetinggian({ hidden, nilai, onPilih, salah }) {
  return (
    <fieldset className="field" hidden={hidden}>
      <legend className="sr-only">{t('Ketinggian air')}</legend>
      <div className="choice-grid">
        {Object.entries(LEVELS).map(([key, l]) => (
          <label key={key} className={`choice choice-besar choice-${l.status}`}>
            <input
              type="radio"
              name="ketinggian"
              value={key}
              checked={nilai === key}
              onChange={() => onPilih(key)}
            />
            <img className="gambar-tinggi" src={GAMBAR[key]} alt="" width="163" height="220" />
            <span>
              <strong>{l.label.replace(' +', ` ${t('atau lebih')}`)}</strong>
              <small>{l.range}</small>
            </span>
          </label>
        ))}
      </div>
      <PesanSalah>{salah.ketinggian}</PesanSalah>
    </fieldset>
  )
}
