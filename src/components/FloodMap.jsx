import { useEffect } from 'react'
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Circle,
  CircleMarker,
  Tooltip,
  ImageOverlay,
  useMap,
  useMapEvents,
} from 'react-leaflet'
import { CENTER, LEVELS, STATUS_COLOR } from '../data/konstanta'
import { pinLaporan } from '../lib/pin'
import { BATAS_BAHAYA, URL_BAHAYA } from '../lib/resmi'
import { t } from '../lib/bahasa'

// Ubin OpenStreetMap (gratis, wajib cantumkan atribusi). Warnanya diredam lewat CSS
// supaya warna status banjir yang paling menonjol.
const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
const TILE_ATTR = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'

export function BaseMap({
  center = CENTER,
  zoom = 14,
  interactive = true,
  className = '',
  children,
  label = t('Peta Kec. Cimanggis'),
}) {
  return (
    <div className={`map ${className}`} aria-label={label} role="region">
      <MapContainer
        center={center}
        zoom={zoom}
        zoomControl={interactive}
        dragging={interactive}
        scrollWheelZoom={false}
        doubleClickZoom={interactive}
        touchZoom={interactive}
        keyboard={interactive}
        attributionControl
      >
        <TileLayer url={TILE_URL} attribution={TILE_ATTR} />
        {children}
      </MapContainer>
    </div>
  )
}

export function ZoneLayer({ zones }) {
  return zones.map((z) => (
    <Circle
      key={z.id}
      center={z.center}
      radius={z.radius}
      pathOptions={{ color: STATUS_COLOR[z.status], weight: 1, dashArray: '4 4', fillOpacity: 0.16 }}
    />
  ))
}

// onStatus menerima 'siap' atau 'gagal'.
export function BahayaLayer({ onStatus }) {
  return (
    <ImageOverlay
      url={URL_BAHAYA}
      bounds={BATAS_BAHAYA}
      opacity={0.6}
      attribution={t('Bahaya banjir: InaRISK BNPB')}
      eventHandlers={{ load: () => onStatus('siap'), error: () => onStatus('gagal') }}
    />
  )
}

// liveId: laporan terbaru diberi denyut supaya terlihat sebagai data paling baru.
export function ReportMarkers({ reports, renderPopup, liveId }) {
  return reports.map((r) => (
    <Marker
      key={r.id}
      position={[r.lat, r.lng]}
      icon={pinLaporan(r, r.id === liveId)}
      title={
        r.status_cek === 'diragukan'
          ? t('{alamat}, {level}, diragukan', { alamat: r.alamat, level: LEVELS[r.ketinggian].label })
          : t('{alamat}, {level}', { alamat: r.alamat, level: LEVELS[r.ketinggian].label })
      }
    >
      {renderPopup && <Popup>{renderPopup(r)}</Popup>}
    </Marker>
  ))
}

export function TitikSaya({ posisi }) {
  return (
    <CircleMarker
      center={posisi}
      radius={9}
      pathOptions={{ color: '#fff', weight: 3, fillColor: '#1d5dd3', fillOpacity: 1 }}
    >
      <Tooltip direction="top" offset={[0, -8]}>
        {t('Kamu di sini')}
      </Tooltip>
    </CircleMarker>
  )
}

// Menandai peta yang sudah digeser pengguna. Dipakai untuk berhenti menarik peta ke lokasi pengguna.
export function SaatDigeser({ onGeser }) {
  useMapEvents({ dragstart: onGeser, popupopen: onGeser })
  return null
}

// Pindahkan peta dari luar (mis. tombol lokasi saya).
export function FlyTo({ target, zoom = 16 }) {
  const map = useMap()
  useEffect(() => {
    if (target) map.flyTo(target, zoom, { duration: 0.6 })
  }, [map, target, zoom])
  return null
}

export function ClickToPick({ onPick }) {
  useMapEvents({ click: (e) => onPick([e.latlng.lat, e.latlng.lng]) })
  return null
}
