import { useEffect } from 'react'
import { Marker, useMap } from 'react-leaflet'
import { CheckCircle2, LocateFixed } from 'lucide-react'
import { BaseMap, ClickToPick, FlyTo } from '../FloodMap'
import { LEVELS } from '../../data/konstanta'
import { useGeolokasi } from '../../lib/geolokasi'
import { t } from '../../lib/bahasa'
import { pinIcon } from '../../lib/pin'
import CariAlamat from './CariAlamat'
import PesanSalah from './PesanSalah'
import { useAlamat } from './useAlamat'

const PESAN_GEO = {
  tidakAda: t('HP ini tidak bisa mengirim lokasi. Ketuk saja tempat banjirnya di peta.'),
  mencari: t('Mencari lokasimu, tunggu sebentar...'),
  ditolak: t(
    'Lokasi HP belum menyala atau belum diizinkan. Tidak apa-apa, ketuk saja tempat banjirnya di peta.',
  ),
}

// Peta di dalam <dialog> dirender saat dialog baru terbuka, jadi ukurannya perlu dihitung ulang.
function FixSize() {
  const map = useMap()
  useEffect(() => {
    const tunda = setTimeout(() => map.invalidateSize(), 0)
    return () => clearTimeout(tunda)
  }, [map])
  return null
}

export default function LangkahLokasi({ hidden, awal, lokasi, onLokasi, ketinggian, salah }) {
  const alamat = useAlamat(awal.alamat)
  const geo = useGeolokasi(PESAN_GEO, tandai)

  function tandai(titik) {
    onLokasi(titik)
    alamat.dariPin(titik)
  }

  function pilihDiPeta(titik) {
    geo.hapusInfo()
    tandai(titik)
  }

  // Daftar tempat menutup setelah dipilih, lalu peta yang sudah berpin digulirkan supaya terlihat di HP.
  function pilihTempat(tempat) {
    geo.hapusInfo()
    alamat.pilih(tempat)
    onLokasi(tempat.lokasi)
    document.activeElement?.blur()
    setTimeout(() => {
      const reduksi = matchMedia('(prefers-reduced-motion: reduce)').matches
      document
        .querySelector('.map-picker')
        ?.scrollIntoView({ block: 'nearest', behavior: reduksi ? 'auto' : 'smooth' })
    }, 0)
  }

  return (
    <div className="lapor-isi" hidden={hidden}>
      <CariAlamat alamat={alamat} onPilih={pilihTempat} salah={salah.alamat} />
      <button type="button" className="btn btn-primary btn-lg" onClick={geo.minta}>
        <LocateFixed size={20} aria-hidden="true" /> {t('Pakai lokasi saya sekarang')}
      </button>
      <BaseMap
        center={awal.lokasi ?? undefined}
        zoom={15}
        className="map-picker"
        label={t('Pilih tempat banjir di peta')}
      >
        <FixSize />
        <ClickToPick onPick={pilihDiPeta} />
        <FlyTo target={lokasi === awal.lokasi ? null : lokasi} zoom={16} />
        {lokasi && <Marker position={lokasi} icon={pinIcon(LEVELS[ketinggian]?.status ?? 'siaga')} />}
      </BaseMap>
      <p className="lapor-info" aria-live="polite">
        {geo.info ||
          (lokasi ? (
            <>
              <CheckCircle2 size={18} aria-hidden="true" className="text-aman" />{' '}
              {t('Tempat sudah ditandai. Kalau salah, ketuk tempat yang benar.')}
            </>
          ) : (
            t('Belum ada tempat yang ditandai.')
          ))}
      </p>
      <PesanSalah>{salah.lokasi}</PesanSalah>
      <div className="field">
        <label htmlFor="detail">{t('Detail tempat (boleh dilewati)')}</label>
        <input
          id="detail"
          name="detail"
          maxLength={70}
          placeholder={t('Contoh: depan gerbang, dekat musala')}
          autoComplete="off"
        />
      </div>
    </div>
  )
}
