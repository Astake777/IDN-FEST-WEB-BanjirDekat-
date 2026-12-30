import { useRef, useState } from 'react'
import { cariTempat, jalanDiTitik } from '../../lib/alamat'
import { t } from '../../lib/bahasa'

// Isian alamat yang tersambung dengan pin: mengetik memunculkan daftar tempat, menandai pin mengisi nama jalannya.
export function useAlamat(awal, acuan) {
  const [teks, setTeks] = useState(awal)
  const [daftar, setDaftar] = useState([]) // hasil ketikan
  const [dekat, setDekat] = useState([]) // jalan di dekat pin, untuk dikonfirmasi
  const [info, setInfo] = useState('')
  const diketik = useRef(false) // tulisan warga sendiri tidak boleh ditimpa nama dari pin
  const urutan = useRef(0)

  // Menjalankan pencarian, dan mengabaikan jawabannya kalau sudah ada pencarian yang lebih baru.
  async function cari(pencarian, terima, pesanGagal) {
    const nomor = ++urutan.current
    try {
      const hasil = await pencarian()
      if (nomor === urutan.current) terima(hasil)
    } catch (err) {
      if (nomor !== urutan.current) return
      console.error(err)
      setDaftar([])
      setInfo(pesanGagal)
    }
  }

  function ketik(nilai) {
    setTeks(nilai)
    diketik.current = nilai.trim() !== ''
    cari(
      () => cariTempat(nilai, acuan),
      (hasil) => {
        setDaftar(hasil ?? [])
        setInfo(hasil?.length === 0 ? t('Tempat tidak ditemukan. Ketuk saja tempatnya di peta.') : '')
      },
      t('Pencarian sedang terganggu. Ketuk saja tempatnya di peta.'),
    )
  }

  function pakai(nama) {
    tutup()
    diketik.current = false
    setTeks(nama)
  }

  function pilih(tempat) {
    pakai(tempat.nama)
    setDekat([])
  }

  function dariPin(titik) {
    tutup()
    setDekat([])
    cari(
      () => jalanDiTitik(titik),
      (hasil) => {
        setDekat(hasil)
        if (diketik.current) return
        setTeks(hasil[0]?.nama ?? '')
        if (hasil.length === 0) setInfo(t('Nama jalannya belum dikenal. Tulis sendiri, ya.'))
      },
      t('Nama jalan tidak bisa diambil. Tulis sendiri, ya.'),
    )
  }

  // Nomor dinaikkan supaya pencarian yang masih jalan tidak membuka daftarnya lagi.
  function tutup() {
    urutan.current++
    setDaftar([])
    setInfo('')
  }

  return { teks, daftar, dekat, info, ketik, pilih, pilihDekat: pakai, dariPin, tutup }
}
