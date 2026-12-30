import L from 'leaflet'
import { LEVELS } from '../data/konstanta'

const DROP =
  '<path d="M12 6.5c-2 2.6-3.4 4.4-3.4 6.2a3.4 3.4 0 0 0 6.8 0c0-1.8-1.4-3.6-3.4-6.2z" fill="currentColor"/>'

// Pin berwarna sesuai status. Dibuat sebagai divIcon supaya warnanya diatur CSS
// (ikon bawaan Leaflet juga sering rusak di Vite).
export function pinIcon(status, live = false) {
  return L.divIcon({
    className: `pin pin-${status}${live ? ' pin-live' : ''}`,
    html: `<span class="pin-pulse"></span><svg viewBox="0 0 24 32" aria-hidden="true"><path d="M12 31s10-10.2 10-18.5A10 10 0 0 0 2 12.5C2 20.8 12 31 12 31z" class="pin-body"/><circle cx="12" cy="12.5" r="6.6" fill="#fff"/><g class="pin-drop">${DROP}</g></svg>`,
    iconSize: [30, 40],
    iconAnchor: [15, 39],
    popupAnchor: [0, -34],
  })
}

// Laporan yang diragukan berwarna abu-abu dan tidak berdenyut, supaya tidak dikira kondisi yang sudah pasti.
export const pinLaporan = (r, live) =>
  r.status_cek === 'diragukan' ? pinIcon('ragu') : pinIcon(LEVELS[r.ketinggian].status, live)
