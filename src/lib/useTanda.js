import { useEffect, useState } from 'react'
import { pesanError } from './auth'

// Pilihan milik user untuk satu laporan (suara atau pantauan). Menekan pilihan yang sama membatalkannya.
export function useTanda(cek, simpan, laporanId) {
  const [nilai, setNilai] = useState(null)
  const [sibuk, setSibuk] = useState(false)
  const [pesan, setPesan] = useState('')

  useEffect(() => {
    let ada = true
    cek(laporanId).then((v) => ada && setNilai(v), console.error)
    return () => {
      ada = false
    }
  }, [cek, laporanId])

  async function pilih(v) {
    const baru = v === nilai ? null : v
    setSibuk(true)
    setPesan('')
    try {
      await simpan(laporanId, baru)
      setNilai(baru)
    } catch (err) {
      setPesan(
        err.code === 'P0001' ? 'Ini laporanmu sendiri, jadi perlu dinilai warga lain.' : pesanError(err),
      )
    }
    setSibuk(false)
  }

  return { nilai, sibuk, pesan, pilih }
}
