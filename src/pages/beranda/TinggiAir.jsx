import { Gauge } from '../../components/Gauge'
import { Badge } from '../../components/ui'
import { LEVELS } from '../../data/konstanta'
import { t } from '../../lib/bahasa'

export default function TinggiAir() {
  return (
    <section className="section section-tint">
      <div className="container">
        <div className="section-head-center" data-reveal>
          <p className="label">{t('Tinggi air')}</p>
          <h2 className="h-section">{t('Tidak perlu mengukur, cukup lihat badan')}</h2>
          <p className="muted">{t('Bandingkan tinggi air dengan badan orang dewasa.')}</p>
        </div>
        <ul className="levels">
          {Object.entries(LEVELS).map(([key, l], i) => (
            <li key={key} className="level" data-reveal style={{ '--i': i }}>
              <Gauge fill={l.fill} status={l.status} />
              <div className="level-head">
                <h3>{l.label}</h3>
                <Badge status={l.status} />
              </div>
              <p className="text-blue tabular level-range">{l.range}</p>
              <p className="muted level-note">{l.note}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
