import { CircleHelp, CloudRain, History, House, Info, Map, ShieldCheck } from 'lucide-react'
import { t } from '../../lib/bahasa'

// `anak`: halaman lain yang masih termasuk menu ini. `tab`: tampil di bilah bawah HP.
export const NAV = [
  { to: '/', label: t('Beranda'), icon: House, tab: true },
  { to: '/peta', label: t('Peta Banjir'), singkat: t('Peta'), icon: Map, tab: true, anak: ['/lokasi'] },
  { to: '/hujan', label: t('Cuaca'), icon: CloudRain, tab: true, anak: ['/ramalan', '/kemarau'] },
  { to: '/riwayat', label: t('Riwayat'), icon: History },
  { to: '/info-resmi', label: t('Info Resmi'), singkat: t('Info'), icon: ShieldCheck, tab: true },
  { to: '/bantuan', label: t('Bantuan'), icon: CircleHelp },
  { to: '/tentang', label: t('Tentang'), icon: Info },
]

export const halamanIni = (n, pathname) =>
  pathname === n.to || n.anak?.some((a) => pathname.startsWith(a)) ? 'page' : undefined
