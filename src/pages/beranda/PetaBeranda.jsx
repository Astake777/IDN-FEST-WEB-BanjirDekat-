import { BaseMap, ReportMarkers, ZoneLayer } from '../../components/FloodMap'
import { t } from '../../lib/bahasa'

export default function PetaBeranda({ zones, reports, liveId }) {
  return (
    <BaseMap
      interactive={false}
      zoom={14}
      className="hero-map-canvas"
      label={t('Pratinjau peta banjir Kec. Cimanggis')}
    >
      <ZoneLayer zones={zones} />
      <ReportMarkers reports={reports} liveId={liveId} />
    </BaseMap>
  )
}
