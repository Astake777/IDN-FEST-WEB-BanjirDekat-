import foto from '../../assets/panduan/foto.webp'
import fotoEn from '../../assets/panduan/foto-en.webp'
import jalan from '../../assets/panduan/jalan.webp'
import jalanEn from '../../assets/panduan/jalan-en.webp'
import ketinggian from '../../assets/panduan/ketinggian.webp'
import ketinggianEn from '../../assets/panduan/ketinggian-en.webp'
import lokasi from '../../assets/panduan/lokasi.webp'
import lokasiEn from '../../assets/panduan/lokasi-en.webp'
import { bahasa, t } from '../../lib/bahasa'

const en = bahasa === 'en'

export const LANGKAH = [
  {
    gambar: en ? lokasiEn : lokasi,
    judul: t('Tandai tempatnya'),
    isi: t(
      'Ketik nama tempat lalu pilih dari daftar, pakai lokasi HP, atau ketuk tempat banjirnya di peta. Nama jalan akan terisi sendiri. Detail tempat boleh ditambahkan.',
    ),
  },
  {
    gambar: en ? ketinggianEn : ketinggian,
    judul: t('Pilih tinggi airnya'),
    isi: t('Bandingkan dengan badan orang dewasa. Tidak perlu diukur, perkiraan sudah cukup.'),
  },
  {
    gambar: en ? jalanEn : jalan,
    judul: t('Pilih keadaan jalannya'),
    isi: t('Bisa dilewati, hanya mobil tinggi, atau tidak bisa sama sekali.'),
  },
  {
    gambar: en ? fotoEn : foto,
    judul: t('Ambil foto atau video, lalu kirim'),
    isi: t(
      'Tekan "Buka kamera", lalu ambil foto atau video. Paling banyak 3 foto dan 1 video, dan video saja juga boleh. Ambil gambar dari tempat yang aman.',
    ),
  },
]

export const TANYA_JAWAB = [
  {
    id: 'melapor',
    judul: t('Melapor'),
    isi: [
      {
        q: t('Apakah saya harus daftar atau mengunduh aplikasi?'),
        a: t(
          'Tidak. Buka BanjirDekat di browser HP, lalu tekan tombol Lapor. Akun hanya diperlukan kalau kamu mau memantau satu lokasi.',
        ),
      },
      {
        q: t('Daerah mana saja yang bisa dilaporkan?'),
        a: t(
          'Kota Depok dan sekitarnya. Warna status di peta baru tersedia untuk enam kelurahan di Kec. Cimanggis: Tugu, Mekarsari, Harjamukti, Cisalak Pasar, Curug, dan Pasir Gunung Selatan. Laporan di luar itu tetap tampil sebagai titik di peta.',
        ),
      },
      {
        q: t('Lokasi HP saya tidak terdeteksi. Bagaimana?'),
        a: t(
          'Ketuk langsung tempat banjirnya di peta kecil pada langkah pertama. Kalau titiknya meleset, ketuk lagi di tempat yang benar.',
        ),
      },
      {
        q: t('Kenapa saya tidak bisa lanjut ke langkah berikutnya?'),
        a: t(
          'Berarti ada isian yang masih kosong. Tulisan merah menunjukkan apa yang perlu dilengkapi. Kalau sedang mengecilkan video, tunggu sampai 100% atau tekan "Batal pakai video".',
        ),
      },
      {
        q: t('Bagaimana kalau internet saya mati?'),
        a: t(
          'Laporan hanya bisa dikirim saat ada internet. Foto dulu keadaannya, lalu lapor setelah sinyal kembali. Kamu bisa mengubah waktu kejadiannya, paling lama 3 hari ke belakang. Kalau butuh pertolongan, telepon 112.',
        ),
      },
      {
        q: t('Berapa kali saya boleh melapor?'),
        a: t(
          'Paling banyak 5 laporan dalam satu jam. Kalau air naik atau surut, kirim laporan baru di tempat yang sama supaya perubahannya terlihat.',
        ),
      },
      {
        q: t('Bisakah laporan yang sudah terkirim diubah atau dihapus?'),
        a: t(
          'Kalau kamu melapor memakai akun, buka Akun lalu tekan Tarik laporan. Ada jeda 10 menit antarpenarikan, paling banyak 5 kali sehari, dan laporan yang sudah dibenarkan warga tidak bisa ditarik. Isinya tidak bisa diubah, jadi kirim laporan baru dengan isian yang benar.',
        ),
      },
    ],
  },
  {
    id: 'foto-video',
    judul: t('Foto dan video'),
    isi: [
      {
        q: t('Berapa banyak foto dan video yang bisa dikirim?'),
        a: t(
          'Paling banyak tiga foto dan satu video. Boleh foto saja, video saja, atau keduanya. Kalau hanya video, satu gambar dari video itu dipakai sebagai foto di peta.',
        ),
      },
      {
        q: t('Apakah mengirim video menghabiskan kuota?'),
        a: t(
          'Tidak banyak. Video diambil 15 detik pertama dan dikecilkan di HP sebelum dikirim, paling besar 5 MB. Gambarnya tetap jelas (720p). Video orang lain juga baru diunduh saat kamu menekan tombol putar.',
        ),
      },
      {
        q: t('Apakah suara di video ikut terkirim?'),
        a: t(
          'Ya. Kamu bisa sambil menjelaskan keadaannya, misalnya arusnya deras atau jalan mana yang masih bisa dilewati.',
        ),
      },
      {
        q: t('Kenapa video saya tidak bisa dipakai?'),
        a: t(
          'Beberapa HP dan browser lama belum bisa mengecilkan video. Kirim laporannya tanpa video saja, fotonya sudah cukup.',
        ),
      },
      {
        q: t('Foto saya buram dan gelap. Apakah tetap bisa?'),
        a: t('Bisa. Foto dari HP lama, buram, atau gelap tetap diterima selama filenya bisa dibuka.'),
      },
    ],
  },
  {
    id: 'kebenaran',
    judul: t('Kebenaran laporan'),
    isi: [
      {
        q: t('Bagaimana saya tahu sebuah laporan benar?'),
        a: t(
          'Lihat keterangan di bawah laporannya. Tanda centang berarti sudah dibenarkan minimal 3 warga atau dipastikan petugas. Laporan yang belum dibenarkan paling tinggi menaikkan status wilayah ke Waspada.',
        ),
      },
      {
        q: t('Bagaimana cara membenarkan laporan tetangga?'),
        a: t(
          'Buka peta, ketuk titik laporannya, lalu tekan "Masih banjir" atau "Tidak ada banjir". Kalau berubah pikiran, tekan tombol yang sama sekali lagi untuk membatalkan.',
        ),
      },
      {
        q: t('Bagaimana kalau ada yang membuat laporan palsu?'),
        a: t(
          'Tekan "Tidak ada banjir" di laporan itu. Foto juga diperiksa apakah pernah dipakai di laporan lain dan apakah terlihat buatan AI. Laporan yang diragukan diberi tanda dan tidak memengaruhi status wilayah. Pemeriksaan otomatis bisa keliru, jadi pendapat 3 warga lebih kuat. Petugas juga bisa menyembunyikan laporan palsu.',
        ),
      },
      {
        q: t('Bisakah satu orang membenarkan laporan berkali-kali?'),
        a: t(
          'Tidak. Suara dari WiFi atau jaringan yang sama dihitung satu, dan suara dari jaringan pelapor tidak dihitung. Akibatnya, beberapa orang di rumah yang sama juga dihitung satu suara.',
        ),
      },
    ],
  },
  {
    id: 'privasi',
    judul: t('Privasi'),
    isi: [
      {
        q: t('Apakah nama saya terlihat orang lain?'),
        a: t(
          'Tidak. Yang terlihat umum hanya lokasi banjir, isi laporan, foto, dan video. Hindari menulis nama atau nomor telepon di catatan.',
        ),
      },
      {
        q: t('Data apa yang disimpan saat saya melapor?'),
        a: t(
          'Isi laporanmu, nomor sesi acak, dan kode acak dari jaringan internetmu. Kode itu dipakai untuk mencegah laporan palsu. Alamat jaringan aslinya tidak kami simpan di data laporan.',
        ),
      },
      {
        q: t('Apakah nama tempat dan titik di peta saya dikirim ke pihak lain?'),
        a: t(
          'Tidak. Daftar jalan dan tempat disimpan di website ini, jadi yang kamu ketik dan posisi titiknya tidak dikirim ke layanan lain. Daftarnya berasal dari OpenStreetMap.',
        ),
      },
      {
        q: t('Apakah foto dan video saya aman?'),
        a: t(
          'Lokasi GPS yang tersimpan di dalam file dihapus sebelum dikirim. Foto, video, dan suaranya bisa dilihat dan didengar siapa saja, dan foto dikirim ke layanan pendeteksi gambar AI. Hindari merekam wajah, pelat kendaraan, atau menyebut nama orang.',
        ),
      },
    ],
  },
  {
    id: 'aplikasi',
    judul: t('Aplikasi'),
    isi: [
      {
        q: t('Bagaimana cara mengganti bahasa?'),
        a: t(
          'Buka menu, lalu pilih Indonesia atau English. Halaman akan dimuat ulang dengan bahasa yang dipilih.',
        ),
      },
      {
        q: t('Kenapa peta meminta lokasi saya?'),
        a: t(
          'Supaya peta langsung terbuka di sekitarmu. Lokasi itu tidak disimpan. Kamu tetap bisa memakai aplikasi tanpa memberi izin lokasi.',
        ),
      },
    ],
  },
  {
    id: 'peta-peringatan',
    judul: t('Peta dan peringatan'),
    isi: [
      {
        q: t('Seberapa baru data di peta?'),
        a: t(
          'Laporan tampil begitu terkirim, dan peta memuat data terbaru setiap kali halamannya dibuka. Muat ulang halaman untuk melihat laporan yang masuk sesudahnya.',
        ),
      },
      {
        q: t('Apa arti warna di peta?'),
        a: t(
          'Hijau berarti aman, kuning hati-hati, oranye sebaiknya dihindari, dan merah jangan dilewati. Hijau hanya berarti belum ada laporan parah, bukan jaminan tidak ada banjir.',
        ),
      },
      {
        q: t('Apakah saya bisa mendapat pemberitahuan banjir?'),
        a: t(
          'Belum ada pemberitahuan otomatis. Untuk sekarang, buka halaman Info Resmi untuk melihat peringatan BMKG yang sedang berlaku.',
        ),
      },
      {
        q: t('Dari mana data cuaca dan peringatannya?'),
        a: t(
          'Prakiraan dan peringatan dini berasal dari BMKG. Rekap bencana dan peta daerah rawan banjir berasal dari BNPB. BanjirDekat bukan bagian dari kedua lembaga itu.',
        ),
      },
      {
        q: t('Bolehkah datanya dipakai untuk tugas atau penelitian?'),
        a: t(
          'Boleh. Buka halaman Riwayat, lalu unduh datanya sebagai CSV. File itu bisa dibuka di Excel atau Google Sheets.',
        ),
      },
    ],
  },
]
