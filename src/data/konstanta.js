import { t } from '../lib/bahasa'

// Nilai tetap aplikasi. Key LEVELS dan JALAN sama dengan nilai kolom di tabel laporan_banjir.

export const LEVELS = {
  genangan: {
    label: t('Genangan'),
    range: '< 10 cm',
    status: 'aman',
    note: t('Semua kendaraan bisa lewat'),
    fill: 0.08,
  },
  semata_kaki: {
    label: t('Semata kaki'),
    range: '10–30 cm',
    status: 'waspada',
    note: t('Motor hati-hati'),
    fill: 0.2,
  },
  selutut: {
    label: t('Selutut'),
    range: '30–70 cm',
    status: 'siaga',
    note: t('Hanya mobil tinggi'),
    fill: 0.42,
  },
  sepinggang: {
    label: t('Sepinggang +'),
    range: '> 70 cm',
    status: 'bahaya',
    note: t('Tidak bisa dilewati'),
    fill: 0.66,
  },
}

// Urutan dari paling rendah ke paling tinggi, untuk membandingkan dua laporan.
export const URUTAN_LEVEL = Object.keys(LEVELS)

export const STATUS = {
  aman: { label: t('Aman'), arti: t('Belum ada laporan parah') },
  waspada: { label: t('Waspada'), arti: t('Hati-hati') },
  siaga: { label: t('Siaga'), arti: t('Sebaiknya dihindari') },
  bahaya: { label: t('Bahaya'), arti: t('Jangan lewat') },
}

// Dari paling gawat.
export const URUTAN_STATUS = Object.keys(STATUS).reverse()

// Warna di peta, lebih terang daripada warna teks status.
export const STATUS_COLOR = { aman: '#16A34A', waspada: '#D9A00B', siaga: '#EA6A12', bahaya: '#D62828' }

export const JALAN = {
  bisa_dilalui: { label: t('Bisa dilewati'), status: 'aman' },
  kendaraan_tinggi: { label: t('Hanya mobil tinggi'), status: 'siaga' },
  tidak_bisa: { label: t('Tidak bisa dilewati'), status: 'bahaya' },
}

// Depok dan sekitarnya. Harus sama dengan batas BD002 di supabase/laporan_banjir.sql.
export const WILAYAH = { selatan: -6.5, utara: -6.28, barat: 106.69, timur: 106.95 }
export const CENTER = [-6.3712, 106.8668]

// Kelurahan di Kec. Cimanggis. `adm4` adalah kode wilayah yang dipakai API BMKG.
export const KELURAHAN = [
  { id: 'tugu', nama: 'Kel. Tugu', adm4: '32.76.02.1009', center: [-6.3745, 106.867], radius: 700 },
  {
    id: 'mekarsari',
    nama: 'Kel. Mekarsari',
    adm4: '32.76.02.1010',
    center: [-6.3842, 106.8788],
    radius: 650,
  },
  {
    id: 'harjamukti',
    nama: 'Kel. Harjamukti',
    adm4: '32.76.02.1007',
    center: [-6.3618, 106.8812],
    radius: 600,
  },
  {
    id: 'cisalak',
    nama: 'Kel. Cisalak Pasar',
    adm4: '32.76.02.1012',
    center: [-6.3588, 106.8605],
    radius: 550,
  },
  { id: 'curug', nama: 'Kel. Curug', adm4: '32.76.02.1008', center: [-6.3778, 106.8932], radius: 550 },
  {
    id: 'pasirgunung',
    nama: 'Kel. Pasir Gunung Selatan',
    adm4: '32.76.02.1011',
    center: [-6.3632, 106.8448],
    radius: 600,
  },
]

// Nomor 112 (darurat) dan 113 (pemadam kebakaran) adalah nomor nasional. Sisanya isi dengan nomor asli.
export const KONTAK = [
  { nama: t('Panggilan darurat'), nomor: '112' },
  { nama: t('Pemadam kebakaran'), nomor: '113' },
]
