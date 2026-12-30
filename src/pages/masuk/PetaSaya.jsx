import { Link } from 'react-router-dom'
import { BaseMap, FlyTo, ReportMarkers } from '../../components/FloodMap'
import { t } from '../../lib/bahasa'

// Peta kecil untuk laporan atau lokasi yang sedang dipilih di daftar.
export default function PetaSaya({ reports, target }) {
  return (
    <BaseMap zoom={13} className="peta-saya" label={t('Peta laporan dan lokasi pantauanmu')}>
      <ReportMarkers
        reports={reports}
        renderPopup={(r) => (
          <>
            <strong>{r.alamat}</strong>
            <br />
            <Link to={`/lokasi/${r.id}`}>{t('Buka detail')}</Link>
          </>
        )}
      />
      <FlyTo target={target} />
    </BaseMap>
  )
}
