import { useEffect, useRef, useState } from 'react'
import { cariTempat, tempatDiTitik } from '../../lib/alamat'
import { t } from '../../lib/bahasa'

const JEDA = 400 // menunggu orang selesai mengetik
const HURUF_MIN = 3

// Isian alamat yang tersambung dengan pin: mengetik memunculkan daftar tempat, menandai pin mengisi nama jalannya.
export function useAlamat(awal) {
  const [teks, setTeks] = useState(awal)
  const [daftar, setDaftar] = useState(null) // null: tidak sedang mencari
  const [info, setInfo] = useState('')
  const diketik = useRef(false) // tulisan warga sendiri tidak boleh ditimpa nama dari pin
  const permintaan = useRef(null)
  const jeda = useRef(null)

  // Hanya permintaan terakhir yang berlaku.
  function mulaiBaru() {
    clearTimeout(jeda.current)
    permintaan.current?.abort()
    permintaan.current = new AbortController()
    setInfo('')
    return permintaan.current.signal
  }
  useEffect(
    () => () => {
      clearTimeout(jeda.current)
      permintaan.current?.abort()
    },
    [],
  )

  function ketik(nilai) {
    const signal = mulaiBaru()
    setTeks(nilai)
    diketik.current = nilai.trim() !== ''
    if (nilai.trim().length < HURUF_MIN) return setDaftar(null)
    jeda.current = setTimeout(async () => {
      setInfo(t('Mencari tempat...'))
      try {
        const hasil = await cariTempat(nilai.trim(), signal)
        setDaftar(hasil)
        setInfo(hasil.length > 0 ? '' : t('Tempat tidak ditemukan. Ketuk saja tempatnya di peta.'))
      } catch (err) {
        if (signal.aborted) return
        console.error(err)
        setDaftar(null)
        setInfo(t('Pencarian sedang terganggu. Ketuk saja tempatnya di peta.'))
      }
    }, JEDA)
  }

  function pilih(tempat) {
    mulaiBaru()
    diketik.current = false
    setTeks(tempat.nama)
    setDaftar(null)
  }

  async function dariPin(titik) {
    const signal = mulaiBaru()
    setDaftar(null)
    if (diketik.current) return
    try {
      const tempat = await tempatDiTitik(titik, signal)
      if (signal.aborted) return
      setTeks(tempat?.nama ?? '')
      if (!tempat) setInfo(t('Nama jalannya belum dikenal. Tulis sendiri, ya.'))
    } catch (err) {
      if (signal.aborted) return
      console.error(err)
      setInfo(t('Nama jalan tidak bisa diambil. Tulis sendiri, ya.'))
    }
  }

  // Membatalkan pencarian yang masih jalan, supaya daftarnya tidak muncul lagi setelah ditutup.
  function tutup() {
    mulaiBaru()
    setDaftar(null)
  }

  return { teks, daftar, info, ketik, pilih, dariPin, tutup }
}
