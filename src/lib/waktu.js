import { LOKAL, t } from './bahasa'

const fmt = (opsi) => {
  const f = new Intl.DateTimeFormat(LOKAL, { timeZone: 'Asia/Jakarta', ...opsi })
  return (d) => f.format(new Date(d))
}

export const jam = fmt({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
export const tanggal = fmt({ day: 'numeric', month: 'short', year: 'numeric' })
export const hari = fmt({ weekday: 'long', day: 'numeric', month: 'long' })
export const hariPendek = fmt({ weekday: 'short', day: 'numeric', month: 'short' })
export const tanggalJam = (d) => `${tanggal(d)} · ${jam(d)} WIB`

export function lalu(d) {
  const menit = Math.max(0, Math.round((Date.now() - new Date(d)) / 60000))
  if (menit < 1) return t('baru saja')
  if (menit < 60) return t('{n} menit lalu', { n: menit })
  if (menit < 1440) return t('{n} jam lalu', { n: Math.floor(menit / 60) })
  return tanggal(d)
}
