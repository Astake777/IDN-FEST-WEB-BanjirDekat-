import { useEffect, useRef, useState } from 'react'

export const MAKS_FOTO = 3
const MAKS_UKURAN = 30 * 1024 * 1024 // sebelum dikecilkan otomatis
// Sebagian HP tidak mengisi tipe file, jadi tipe kosong tetap diterima.
const bisaDipakai = (f) => (f.type === '' || f.type.startsWith('image/')) && f.size <= MAKS_UKURAN

// Daftar foto yang dipilih beserta URL pratinjaunya.
export function useFoto() {
  const [fotos, setFotos] = useState([])

  // Pratinjau yang tersisa dilepas dari memori saat form ditutup.
  const terakhir = useRef(fotos)
  useEffect(() => {
    terakhir.current = fotos
  }, [fotos])
  useEffect(() => () => terakhir.current.forEach((f) => URL.revokeObjectURL(f.url)), [])

  // Mengembalikan false kalau ada file yang dilewati.
  function tambah(files) {
    const baru = files.filter(bisaDipakai).slice(0, MAKS_FOTO - fotos.length)
    setFotos([...fotos, ...baru.map((file) => ({ file, url: URL.createObjectURL(file) }))])
    return files.every(bisaDipakai)
  }

  function hapus(i) {
    URL.revokeObjectURL(fotos[i].url)
    setFotos(fotos.filter((_, urutan) => urutan !== i))
  }

  return { fotos, tambah, hapus }
}
