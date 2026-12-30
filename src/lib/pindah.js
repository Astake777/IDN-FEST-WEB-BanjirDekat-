import { startTransition, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { reduceMotion } from './gerak'

// Lokasi yang sedang ditampilkan. Halaman lama tetap terlihat sampai halaman baru selesai diunduh,
// lalu keduanya berganti dengan transisi bawaan browser (gerakannya diatur di motion.css).
// Browser yang belum mendukung langsung berganti halaman tanpa animasi.
export function useLokasiTampil(unduh) {
  const tujuan = useLocation()
  const [tampil, setTampil] = useState(tujuan)
  const selesai = useRef(null)
  const pindah = tujuan.pathname !== tampil.pathname

  // Perubahan ?q= atau #bagian di halaman yang sama bukan pindah halaman.
  if (!pindah && tujuan !== tampil) setTampil(tujuan)

  useEffect(() => {
    if (!pindah) return
    let batal = false
    const ganti = () =>
      new Promise((beres) => {
        selesai.current?.()
        selesai.current = beres
        startTransition(() => setTampil(tujuan))
      })
    // Unduhan yang gagal tetap diteruskan supaya galatnya muncul dari halamannya sendiri.
    Promise.resolve(unduh(tujuan.pathname))
      .catch(() => {})
      .then(() => {
        if (batal) return
        if (!document.startViewTransition || reduceMotion()) return ganti()
        // `ready` ditolak kalau pengguna keburu pindah lagi. Halamannya tetap berganti.
        document.startViewTransition(ganti).ready.catch(() => {})
      })
    return () => {
      batal = true
    }
  }, [pindah, tujuan, unduh])

  useLayoutEffect(() => {
    selesai.current?.()
    selesai.current = null
  }, [tampil])

  return tampil
}
