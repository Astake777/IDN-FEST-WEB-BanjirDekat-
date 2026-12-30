import L from 'leaflet'
import { LEVELS } from '../data/konstanta'

const PUSAT = 14
const JARI = 8.5
// Tinggi air di dalam pin, jadi tingkat banjir terbaca juga tanpa membedakan warna.
const ISI = { aman: 0.18, waspada: 0.34, siaga: 0.52, bahaya: 0.72 }

// Bagian lingkaran yang terisi air, dengan permukaan bergelombang.
function air(isi) {
  const y = PUSAT + JARI - 2 * JARI * isi
  const x = Math.sqrt(JARI ** 2 - (y - PUSAT) ** 2)
  return `<path d="M${PUSAT - x} ${y}q${x / 2} -2.4 ${x} 0t${x} 0A${JARI} ${JARI} 0 ${isi > 0.5 ? 1 : 0} 1 ${PUSAT - x} ${y}z" fill="currentColor"/>`
}

const TANYA =
  '<path d="M11.4 11.6a2.7 2.7 0 1 1 3.9 2.4c-.9.5-1.3 1-1.3 1.9M14 18.6v.1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'

// Pin berwarna sesuai status. Dibuat sebagai divIcon supaya warnanya diatur CSS
// (ikon bawaan Leaflet juga sering rusak di Vite).
export function pinIcon(status, live = false) {
  return L.divIcon({
    className: `pin pin-${status}${live ? ' pin-live' : ''}`,
    html: `<span class="pin-pulse"></span><svg viewBox="0 0 28 36" aria-hidden="true"><path d="M14 35c-1.6-3.2-4-5.6-6.3-7.6A14 14 0 1 1 20.3 27.4C18 29.4 15.6 31.8 14 35z" class="pin-tepi"/><circle cx="14" cy="14" r="12" class="pin-body"/><circle cx="14" cy="14" r="${JARI}" fill="#fff"/>${ISI[status] ? air(ISI[status]) : TANYA}</svg>`,
    iconSize: [36, 46],
    iconAnchor: [18, 45],
    popupAnchor: [0, -40],
  })
}

// Laporan yang diragukan berwarna abu-abu dan tidak berdenyut, supaya tidak dikira kondisi yang sudah pasti.
export const pinLaporan = (r, live) =>
  r.status_cek === 'diragukan' ? pinIcon('ragu') : pinIcon(LEVELS[r.ketinggian].status, live)
