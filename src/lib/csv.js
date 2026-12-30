import { LEVELS } from '../data/konstanta'
import { t } from './bahasa'

// Alamat ditulis warga. Awalan ini dianggap rumus oleh Excel, jadi dimatikan dengan tanda petik.
const amanExcel = (v) => (/^[=+\-@\t\r]/.test(v) ? `'${v}` : v)
const sel = (v) => `"${amanExcel(String(v)).replaceAll('"', '""')}"`

const JUDUL = [
  t('tanggal'),
  t('lokasi'),
  t('kelurahan'),
  t('ketinggian'),
  t('durasi_jam'),
  t('laporan_warga'),
  t('status'),
]

export function keCsv(kejadian) {
  const baris = kejadian.map((k) => [
    k.tanggal,
    k.lokasi,
    k.kelurahan,
    LEVELS[k.ketinggian].label,
    k.durasi,
    k.laporan,
    k.surut ? t('sudah surut') : t('berlangsung'),
  ])
  return [JUDUL, ...baris].map((b) => b.map(sel).join(',')).join('\n')
}

export function unduhCsv(kejadian) {
  const url = URL.createObjectURL(new Blob([keCsv(kejadian)], { type: 'text/csv;charset=utf-8' }))
  Object.assign(document.createElement('a'), { href: url, download: 'riwayat-banjir-cimanggis.csv' }).click()
  URL.revokeObjectURL(url)
}
