import { useEffect } from 'react'
import {
  MapContainer,
  TileLayer,
  AttributionControl,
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
import { URL_UBIN, UbinTenang } from '../lib/ubin'
import { t } from '../lib/bahasa'

function PetaDasar() {
  const map = useMap()
  useEffect(() => {
    const ubin = new UbinTenang().addTo(map)
    return () => ubin.remove()
  }, [map])
  return null
}

export function BaseMap({
  center = CENTER,
  zoom = 14,
  interactive = true,
  className = '',
  petaAsli = false, // ubin OpenStreetMap apa adanya, tanpa diwarnai ulang
  children,
  label = t('Peta banjir'),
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
        attributionControl={false}
      >
        <AttributionControl prefix={false} />
        {petaAsli ? <TileLayer url={URL_UBIN} /> : <PetaDasar />}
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
      pathOptions={{
        color: STATUS_COLOR[z.status],
        weight: 1.5,
        opacity: 0.45,
        // Wilayah aman dibuat samar supaya yang banjir langsung terlihat.
        fillOpacity: z.status === 'aman' ? 0.06 : 0.16,
      }}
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
      pathOptions={{ color: '#fff', weight: 3, fillColor: '#1d6fe0', fillOpacity: 1 }}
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
