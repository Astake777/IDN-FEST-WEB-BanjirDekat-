import { Badge, Foto, Keabsahan } from '../../components/ui'
import { LEVELS } from '../../data/konstanta'
import { jam, lalu } from '../../lib/waktu'
import { t } from '../../lib/bahasa'

export default function Linimasa({ laporan }) {
  return (
    <section className="panel" aria-labelledby="judul-linimasa">
      <div className="panel-head">
        <h2 id="judul-linimasa">{t('Urutan laporan warga')}</h2>
        <span className="muted tabular">{t('{n} laporan', { n: laporan.length })}</span>
      </div>
      <ol className="timeline">
        {laporan.map((l) => {
          const s = LEVELS[l.ketinggian].status
          return (
            <li key={l.id} className={`timeline-item timeline-${s}`}>
              <Foto src={l.foto[0]} className="timeline-photo" />
              <div>
                <p className="timeline-meta">
                  <strong>{l.alamat}</strong>
                  <span className="muted tabular">
                    {jam(l.waktu)} WIB · {lalu(l.waktu)}
                  </span>
                  <Badge status={s} />
                </p>
                {l.catatan && <p>{l.catatan}</p>}
                <Keabsahan laporan={l} />
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
