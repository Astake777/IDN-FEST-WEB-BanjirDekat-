import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'

// Hanya di laptop pengembang. Kalau aktif di web online, tautan ?demo=empty bisa dipakai
// untuk menipu orang seolah tidak ada banjir.
const DEMO = import.meta.env.DEV && {
  loading: { status: 'loading', data: [] },
  error: { status: 'error', data: [] },
  empty: { status: 'ready', data: [] },
}

const EVENT = 'laporan-berubah'
export const kabariPerubahan = () => window.dispatchEvent(new Event(EVENT))

// Memuat data lewat `muat` dan memuat ulang saat ada laporan atau konfirmasi baru.
// `muat` harus stabil (fungsi di luar komponen atau useCallback).
export function useData(muat) {
  const [params] = useSearchParams()
  const [hasil, setHasil] = useState({ status: 'loading', data: [] })

  useEffect(() => {
    let aktif = true
    const jalankan = () =>
      muat().then(
        (data) => aktif && setHasil({ status: 'ready', data }),
        (err) => {
          console.error(err)
          if (aktif) setHasil({ status: 'error', data: [] })
        },
      )
    jalankan()
    window.addEventListener(EVENT, jalankan)
    return () => {
      aktif = false
      window.removeEventListener(EVENT, jalankan)
    }
  }, [muat])

  return (DEMO && DEMO[params.get('demo')]) || hasil
}
