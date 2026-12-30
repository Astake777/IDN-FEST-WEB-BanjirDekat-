import { STATUS, STATUS_COLOR, URUTAN_STATUS } from '../../data/konstanta'
import { t } from '../../lib/bahasa'

// `bahaya`: keadaan gambar zona BNPB ('memuat', 'siap', 'gagal'), atau null kalau lapisannya mati.
export default function LegendaPeta({ bahaya }) {
  return (
    <div className="map-legend peta-legend">
      {URUTAN_STATUS.map((s) => (
        <span key={s}>
          <i className="legend-dot" style={{ background: STATUS_COLOR[s] }} />
          {STATUS[s].label}
        </span>
      ))}
      <span>
        <i className="legend-dot" style={{ background: '#64748b' }} />
        {t('Diragukan')}
      </span>
      <a
        className="legend-sumber"
        href="https://www.openstreetmap.org/copyright"
        target="_blank"
        rel="noreferrer"
      >
        © OpenStreetMap
      </a>
      {bahaya && (
        <p className="legend-bahaya" role="status">
          {bahaya === 'memuat' && t('Memuat daerah rawan banjir...')}
          {bahaya === 'gagal' && t('Daerah rawan banjir gagal dimuat dari server BNPB.')}
          {bahaya === 'siap' && (
            <>
              {t('Rawan banjir: rendah')} <i className="legend-skala" aria-hidden="true" />{' '}
              {t('tinggi. Bukan kondisi saat ini.')}
            </>
          )}
        </p>
      )}
    </div>
  )
}
