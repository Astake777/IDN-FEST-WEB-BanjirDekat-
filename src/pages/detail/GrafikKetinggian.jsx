import { useState } from 'react'
import { LEVELS, URUTAN_LEVEL } from '../../data/konstanta'
import { tingkat } from '../../lib/hitung'
import { tanggalJam } from '../../lib/waktu'
import { t } from '../../lib/bahasa'

const RENTANG = { [t('24 jam')]: 24, [t('7 hari')]: 168, [t('Semua')]: Infinity }
const tinggiBatang = (r) => `${((tingkat(r) + 1) / URUTAN_LEVEL.length) * 100}%`

// Grafik ketinggian per laporan. `sekitar` urut terbaru, grafik dibaca dari kiri (lama) ke kanan (baru).
export default function GrafikKetinggian({ sekitar }) {
  const [range, setRange] = useState(t('24 jam'))
  const [sel, setSel] = useState(null)
  const batas = sekitar[0].waktu - RENTANG[range] * 3600e3
  const list = sekitar.filter((r) => r.waktu >= batas).reverse()
  const pilih = list.find((r) => r.id === sel) ?? list.at(-1)

  return (
    <section className="panel" aria-labelledby="judul-grafik">
      <div className="panel-head">
        <h2 id="judul-grafik">{t('Riwayat perkembangan banjir')}</h2>
        <div className="segmented" role="group" aria-label={t('Rentang waktu')}>
          {Object.keys(RENTANG).map((r) => (
            <button key={r} type="button" aria-pressed={range === r} onClick={() => setRange(r)}>
              {r}
            </button>
          ))}
        </div>
      </div>

      <p className="chart-readout" aria-live="polite">
        <strong className="tabular">{LEVELS[pilih.ketinggian].range}</strong>
        <span className="muted">
          {LEVELS[pilih.ketinggian].label} · {tanggalJam(pilih.waktu)}
        </span>
      </p>

      <div className="chart">
        <div className="chart-y" aria-hidden="true">
          {[...URUTAN_LEVEL].reverse().map((k) => (
            <span key={k}>{LEVELS[k].label}</span>
          ))}
        </div>
        <div className="chart-plot">
          <div className="chart-bars">
            {list.map((r) => (
              <button
                key={r.id}
                type="button"
                className={`chart-bar chart-bar-${LEVELS[r.ketinggian].status} ${r === pilih ? 'is-active' : ''}`}
                style={{ height: tinggiBatang(r) }}
                aria-label={t('{level}, {waktu}', {
                  level: LEVELS[r.ketinggian].label,
                  waktu: tanggalJam(r.waktu),
                })}
                aria-pressed={r === pilih}
                onClick={() => setSel(r.id)}
              />
            ))}
          </div>
        </div>
      </div>
      <div className="chart-x" aria-hidden="true">
        <span>{tanggalJam(list[0].waktu)}</span>
        {list.length > 1 && <span>{tanggalJam(list.at(-1).waktu)}</span>}
      </div>
    </section>
  )
}
