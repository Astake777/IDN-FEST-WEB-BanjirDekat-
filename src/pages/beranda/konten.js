import {
  Megaphone,
  Map,
  MapPin,
  Droplet,
  Route,
  Camera,
  AlertTriangle,
  History,
  ShieldCheck,
  Users,
  CloudRain,
  Phone,
  House,
  CircleHelp,
} from 'lucide-react'
import { t } from '../../lib/bahasa'

// `ke` = halaman, `telepon` = langsung menelepon, tanpa keduanya = buka form lapor.
export const KEBUTUHAN = [
  {
    icon: Phone,
    tone: 'red',
    judul: t('Butuh pertolongan sekarang'),
    isi: t('Telepon 112, nomor panggilan darurat.'),
    telepon: '112',
  },
  {
    icon: Megaphone,
    tone: 'blue',
    judul: t('Ada banjir di dekatku'),
    isi: t('Laporkan di sini. Tidak perlu daftar.'),
  },
  {
    icon: Route,
    tone: 'green',
    judul: t('Cari jalan yang masih bisa dilewati'),
    isi: t('Lihat jalan mana yang kena banjir.'),
    ke: '/peta?tab=jalan',
  },
  {
    icon: CloudRain,
    tone: 'blue',
    judul: t('Cek apakah akan hujan'),
    isi: t('Perkiraan BMKG untuk 3 hari ke depan.'),
    ke: '/ramalan',
  },
  {
    icon: House,
    tone: 'amber',
    judul: t('Cari tempat mengungsi'),
    isi: t('Posko, nomor penting, dan pengumuman resmi.'),
    ke: '/info-resmi',
  },
  {
    icon: CircleHelp,
    tone: 'blue',
    judul: t('Bingung cara pakainya?'),
    isi: t('Lihat panduan bergambar dan tanya jawab.'),
    ke: '/bantuan',
  },
]

export const LANGKAH = [
  { icon: MapPin, judul: t('Tandai lokasi'), isi: t('Pakai lokasi HP, atau ketuk tempatnya di peta.') },
  {
    icon: Droplet,
    judul: t('Pilih ketinggian air'),
    isi: t('Bandingkan dengan badan: semata kaki, selutut, atau sepinggang.'),
  },
  {
    icon: Route,
    judul: t('Pilih kondisi jalan'),
    isi: t('Bisa dilewati, hanya mobil tinggi, atau tidak bisa sama sekali.'),
  },
  { icon: Camera, judul: t('Foto atau video, kirim'), isi: t('Laporanmu langsung tampil di peta.') },
]

// Warna ubin ikon mengikuti arti fiturnya (lokasi = merah pin, air = biru, jalan = hijau, status = oranye).
export const FITUR = [
  { icon: Map, tone: 'red', judul: t('Peta banjir'), isi: t('Lihat tempat mana saja yang sedang banjir.') },
  { icon: Droplet, tone: 'blue', judul: t('Tinggi air'), isi: t('Semata kaki, selutut, atau sepinggang.') },
  {
    icon: Camera,
    tone: 'teal',
    judul: t('Foto lokasi'),
    isi: t('Foto keadaan sebenarnya dari warga sekitar.'),
  },
  {
    icon: AlertTriangle,
    tone: 'siaga',
    judul: t('Warna tanda bahaya'),
    isi: t('Hijau aman, kuning hati-hati, oranye hindari, merah jangan lewat.'),
  },
  {
    icon: Route,
    tone: 'green',
    judul: t('Jalan yang kena banjir'),
    isi: t('Tahu jalan mana yang bisa dan tidak bisa dilewati.'),
  },
  {
    icon: History,
    tone: 'ungu',
    judul: t('Air naik atau turun'),
    isi: t('Lihat perubahan tinggi air di satu tempat.'),
  },
  {
    icon: ShieldCheck,
    tone: 'green',
    judul: t('Pengumuman resmi'),
    isi: t('Peringatan dari BMKG, BPBD, dan BNPB.'),
  },
  {
    icon: Users,
    tone: 'hero',
    judul: t('Diisi oleh warga'),
    isi: t('Siapa saja bisa melapor dan membenarkan laporan tetangganya.'),
  },
]
