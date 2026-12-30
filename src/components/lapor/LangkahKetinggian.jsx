import { Gauge } from '../Gauge'
import { LEVELS } from '../../data/konstanta'
import PesanSalah from './PesanSalah'
import { t } from '../../lib/bahasa'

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
            <Gauge fill={l.fill} status={l.status} />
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
