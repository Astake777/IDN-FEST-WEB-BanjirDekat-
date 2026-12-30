import { useEffect, useEffectEvent, useState } from 'react'
import { dalamWilayah } from './alamat'
import { t } from './bahasa'

// Meminta posisi HP sekali. `pesan` menentukan kalimat untuk tiap keadaan karena tiap halaman butuh arahan berbeda.
export function useGeolokasi(pesan, saatDapat) {
  const [info, setInfo] = useState('')

  function minta() {
    if (!navigator.geolocation) return setInfo(pesan.tidakAda)
    setInfo(pesan.mencari)
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setInfo('')
        saatDapat([coords.latitude, coords.longitude])
      },
      () => setInfo(pesan.ditolak),
      { enableHighAccuracy: true, timeout: 10000 },
    )
  }

  return { info, minta, hapusInfo: () => setInfo('') }
}

const PESAN_PETA = {
  tidakAda: t('Browser ini tidak mendukung lokasi.'),
  mencari: t('Mencari lokasimu...'),
  ditolak: t('Lokasimu tidak aktif. Peta menampilkan Cimanggis.'),
}

// Untuk peta yang langsung dibuka di sekitar pengguna. `titik` tetap null kalau pengguna jauh dari Depok,
// supaya petanya tidak kosong. Yang pernah menolak izin lokasi tidak ditanya lagi.
export function useLokasiSaya() {
  const [titik, setTitik] = useState(null)
  const [jauh, setJauh] = useState(false)
  const geo = useGeolokasi(PESAN_PETA, (posisi) => {
    const dekat = dalamWilayah(posisi)
    setJauh(!dekat)
    if (dekat) setTitik(posisi)
  })

  const minta = useEffectEvent(geo.minta)
  useEffect(() => {
    let batal = false
    async function mulai() {
      const izin = await navigator.permissions?.query({ name: 'geolocation' }).catch(() => null)
      if (!batal && izin?.state !== 'denied') minta()
    }
    mulai()
    return () => {
      batal = true
    }
  }, [])

  const info = geo.info || (jauh ? t('Kamu di luar wilayah Depok. Peta menampilkan Cimanggis.') : '')
  return { titik, info, minta: geo.minta }
}
