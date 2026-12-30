// Ikon cuaca bergerak dari Meteocons (MIT, lihat assets/cuaca/LISENSI.txt), dipilih dari kode cuaca BMKG.
import cerahSiang from '../assets/cuaca/clear-day.svg'
import cerahMalam from '../assets/cuaca/clear-night.svg'
import berawanSiang from '../assets/cuaca/partly-cloudy-day.svg'
import berawanMalam from '../assets/cuaca/partly-cloudy-night.svg'
import mendung from '../assets/cuaca/overcast.svg'
import kabut from '../assets/cuaca/fog.svg'
import hujan from '../assets/cuaca/rain.svg'
import hujanLebat from '../assets/cuaca/extreme-rain.svg'
import petir from '../assets/cuaca/thunderstorms-rain.svg'
import { jam } from './waktu'

export function gambarCuaca({ kode, waktu }) {
  const pukul = parseInt(jam(waktu), 10)
  const siang = pukul >= 6 && pukul < 18
  if (kode >= 95) return petir
  if (kode === 65) return hujanLebat
  if (kode >= 60) return hujan
  if (kode === 5 || kode === 10 || kode === 45) return kabut
  if (kode === 4) return mendung
  if (kode >= 1) return siang ? berawanSiang : berawanMalam
  return siang ? cerahSiang : cerahMalam
}
