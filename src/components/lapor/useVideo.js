import { useEffect, useRef, useState } from 'react'
import { siapkanVideo } from '../../lib/video'

const KOSONG = { blob: null, url: null, persen: null, suaraHilang: false }

// Satu video per laporan. `persen` berisi angka selama video sedang dikecilkan.
export function useVideo() {
  const [video, setVideo] = useState(KOSONG)
  const giliran = useRef(0) // hasil dari video yang sudah dihapus atau diganti harus diabaikan

  useEffect(() => () => URL.revokeObjectURL(video.url), [video.url])

  async function pilih(file) {
    const nomor = ++giliran.current
    const masihDipakai = () => nomor === giliran.current
    setVideo({ ...KOSONG, persen: 0 })
    try {
      const { blob, suaraHilang } = await siapkanVideo(file, (p) => {
        if (masihDipakai()) setVideo({ ...KOSONG, persen: Math.round(p * 100) })
      })
      if (masihDipakai()) setVideo({ blob, url: URL.createObjectURL(blob), persen: null, suaraHilang })
    } catch (err) {
      if (!masihDipakai()) return
      setVideo(KOSONG)
      throw err
    }
  }

  function hapus() {
    giliran.current++
    setVideo(KOSONG)
  }

  return { ...video, pilih, hapus }
}
