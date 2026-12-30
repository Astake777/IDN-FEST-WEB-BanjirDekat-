<p align="center">
  <img src="public/logo.webp" alt="Logo BanjirDekat" width="96">
</p>

<h1 align="center">BanjirDekat</h1>

<p align="center">
  Peta banjir dari laporan warga, dirancang untuk seluruh Indonesia.<br>
  Warga melapor dalam empat langkah, tanpa akun.
</p>

<p align="center">
  <a href="https://www.banjirdekat.site"><strong>Buka situs: www.banjirdekat.site</strong></a>
</p>

BanjirDekat dibuat untuk Web Design and Development Competition, IDN International Festival 2026 (subtema Technology).

## Daftar isi

- [Masalah dan solusi](#masalah-dan-solusi)
- [Fitur utama](#fitur-utama)
- [Tangkapan layar](#tangkapan-layar)
- [Cara laporan disaring](#cara-laporan-disaring)
- [Teknologi](#teknologi)
- [Struktur folder](#struktur-folder)
- [Menjalankan di komputer sendiri](#menjalankan-di-komputer-sendiri)
- [Perintah](#perintah)
- [Tes](#tes)
- [Keamanan](#keamanan)
- [Batasan saat ini](#batasan-saat-ini)
- [Sumber data dan lisensi](#sumber-data-dan-lisensi)
- [Tim](#tim)
- [Pernyataan penggunaan AI](#pernyataan-penggunaan-ai)

## Masalah dan solusi

Saat hujan deras, warga perlu tahu tempat yang banjir, seberapa tinggi airnya, dan jalan mana yang masih bisa dilewati. Informasi itu biasanya tersebar di grup chat, tidak jelas waktunya, dan sulit dipastikan kebenarannya. Menurut BNPB, ada 121 kejadian banjir dari 209 bencana selama Mei 2025 (Buletin Info Bencana Mei 2025, BNPB).

Laporan yang terbuka untuk semua orang bisa diisi laporan palsu. Tapi syarat yang rumit membuat warga malas melapor.

BanjirDekat menyatukan laporan warga dalam satu peta. Warga cukup mengisi form singkat tanpa akun. Laporan lalu disaring otomatis. Laporan yang sudah dibenarkan tiga warga ikut menentukan status wilayah. Laporan yang belum terverifikasi hanya bisa menaikkan status sampai Waspada. Peta juga menampilkan data cuaca dan peringatan dari BMKG serta data kawasan rawan banjir dari BNPB.

## Fitur utama

- **Peta laporan.** Menampilkan laporan 24 jam terakhir dengan warna status: Aman, Waspada, Siaga, dan Bahaya. Laporan yang belum terverifikasi tidak bisa membuat status wilayah lebih tinggi dari Waspada.
- **Form lapor empat langkah.** Lokasi bisa diisi dengan nama jalan, lokasi HP, atau dengan mengetuk peta. Lalu tinggi air, kondisi jalan, dan foto atau video. Satu laporan boleh berisi sampai tiga foto dan satu video, minimal satu.
- **Konfirmasi warga.** Warga bisa membenarkan tiap laporan, atau menyatakan tidak ada banjir. Laporan terverifikasi setelah tiga warga membenarkannya.
- **Cuaca dan peringatan.** Halaman cuaca memuat data BMKG. Peringatan resmi tampil sebagai banner.
- **Riwayat dan info resmi.** Riwayat laporan dan informasi resmi dari BNPB dan BMKG.
- **Akun opsional.** Pelapor bisa masuk untuk melihat laporannya sendiri, dan bisa menarik laporannya sendiri.
- **Dua bahasa.** Antarmuka bisa diganti antara Bahasa Indonesia dan English.
- **Pencarian alamat dari data lokal.** Nama jalan dan tempat dicari dari data OpenStreetMap yang disimpan di situs, tanpa layanan geocoding luar.

## Tangkapan layar

Tangkapan layar memakai data contoh.

![Beranda](docs/home-id.webp)

| Lokasi                           | Tinggi air                           | Kondisi jalan                   | Foto dan kirim                 |
| -------------------------------- | ------------------------------------ | ------------------------------- | ------------------------------ |
| ![Langkah lokasi](docs/f1b.webp) | ![Langkah tinggi air](docs/f2b.webp) | ![Langkah jalan](docs/f3b.webp) | ![Langkah foto](docs/f4b.webp) |

## Cara laporan disaring

Laporan melewati beberapa lapisan sebelum memengaruhi status wilayah. Aturan di database dijalankan oleh trigger di `supabase/laporan_banjir.sql`.

```mermaid
flowchart TD
    A["Warga mengirim laporan"] --> B{"Form: penanda AI di dalam file foto?"}
    B -- "Ya" --> R1["Ditolak di form"]
    B -- "Tidak" --> C{"Trigger saring_laporan"}
    C -- "Lebih dari 5 per jam per orang, atau 20 per jaringan" --> R2["Ditolak"]
    C -- "Lokasi di luar area layanan, atau kejadian lebih dari 3 hari lalu" --> R2
    C -- "Lolos" --> D["Kelurahan dihitung dari koordinat, laporan tersimpan"]
    D --> E{"Pemeriksaan foto: skor AI 0,8 atau lebih, atau foto mirip laporan lain?"}
    E -- "Ya" --> F["Diragukan: tampil dengan tanda, tidak ikut menentukan status"]
    E -- "Tidak" --> G["Tampil di peta, menunggu konfirmasi"]
    G --> H{"Konfirmasi warga"}
    H -- "3 membenarkan" --> I["Terverifikasi: ikut menentukan status wilayah"]
    H -- "3 tidak ada banjir, lebih banyak dari yang membenarkan" --> F
```

Ringkasnya:

- Laporan yang diragukan tetap tampil di peta dengan tanda, tapi tidak ikut menentukan status wilayah, info jalan, dan riwayat.
- Tiga konfirmasi warga dari jaringan berbeda bisa mengalahkan kecurigaan dari pemeriksa foto.
- Putusan admin mengalahkan semua aturan di atas. Admin bisa menarik laporan dari halaman laporan. Laporan yang ditarik hilang dari peta, tidak dihapus, dan bisa dikembalikan.
- Tidak ada laporan yang dihapus otomatis, karena pemeriksa foto bisa keliru.

## Teknologi

| Bagian                                    | Teknologi                          | Versi (package.json)          |
| ----------------------------------------- | ---------------------------------- | ----------------------------- |
| Antarmuka                                 | React                              | ^19.3.1                       |
| Build dan server pengembangan             | Vite                               | ^8.4.3                        |
| Peta                                      | Leaflet dan react-leaflet          | ^1.9.4, ^5.0.0                |
| Routing                                   | react-router-dom                   | ^7.18.8                       |
| Backend, database, akun, penyimpanan file | Supabase (Postgres, Auth, Storage) | supabase-js ^2.120.1          |
| Fungsi server                             | Supabase Edge Functions (Deno)     | `supabase/functions/cek-foto` |
| Pengecilan video di HP                    | mediabunny                         | ^1.66.8                       |
| Ikon                                      | lucide-react                       | ^1.94.0                       |
| Tes                                       | Vitest, PGlite                     | ^5.1.2, ^0.6.4                |
| Lint dan format                           | oxlint, Prettier                   | ^1.97.0, ^3.10.3              |
| Hosting                                   | Vercel (`vercel.json`)             |                               |

## Struktur folder

```
banjir-dekat/
├── .github/workflows/ci.yml   pemeriksaan otomatis (format, lint, tes, build)
├── public/                    logo, favicon, dan data alamat (public/alamat/)
├── skrip/susun-alamat.mjs     membuat ulang data alamat dari OpenStreetMap
├── src/
│   ├── pages/                 satu file atau folder per halaman
│   ├── components/            komponen bersama. lapor/ berisi form lapor, satu file per langkah
│   ├── lib/                   logika tanpa tampilan (akses Supabase, hitung status, foto, video)
│   ├── bahasa/                kamus Inggris, satu file per bagian situs
│   ├── data/konstanta.js      area layanan, kelurahan, kategori ketinggian, kontak
│   ├── assets/                ikon cuaca dan gambar panduan
│   └── styles/                CSS per komponen dan per halaman, urutannya diatur di index.css
├── supabase/
│   ├── laporan_banjir.sql     tabel, aturan akses, dan penyaring laporan
│   ├── functions/cek-foto/    Edge Function pemeriksa foto buatan AI
│   ├── email/                 templat email konfirmasi dan cara memasangnya
│   └── tests/                 tes aturan database
├── vercel.json                aturan rewrite agar rute SPA bisa dibuka langsung
└── vite.config.js
```

File penting di `src/lib/`: `laporan.js` (baca dan tulis Supabase), `hitung.js` (status wilayah), `useData.js` (keadaan memuat, gagal, dan kosong), `cuaca.js` dan `resmi.js` (data BMKG dan BNPB), `foto.js` dan `video.js` (mengecilkan foto dan video di HP), `auth.js` (akun dan sesi anonim).

## Menjalankan di komputer sendiri

Butuh Node.js 22 (sama dengan versi yang dipakai CI) dan akun Supabase.

1. Unduh kode lalu masuk ke foldernya:

   ```bash
   git clone https://github.com/Astake777/IDN-FEST-WEB-BanjirDekat-.git
   cd IDN-FEST-WEB-BanjirDekat-
   ```

2. Pasang dependensi:

   ```bash
   npm install
   ```

3. Salin `.env.example` menjadi `.env.local`. Isi dua variabel ini dengan nilai dari Supabase Dashboard > Project Settings > API:

   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`

   Jangan commit `.env.local`. Berkas ini sudah diabaikan oleh Git.

4. Siapkan Supabase di Dashboard proyek:

   - **SQL Editor:** jalankan seluruh isi `supabase/laporan_banjir.sql`. Berkas ini aman dijalankan ulang. Versi web terbaru butuh SQL terbaru untuk mengirim laporan.
   - **Authentication > Sign In / Providers:** nyalakan **Anonymous sign-ins** agar warga bisa lapor tanpa akun.
   - **Authentication > URL Configuration:** isi Site URL, lalu tambahkan `http://localhost:5173/**` dan alamat situs yang sudah online ke Redirect URLs.
   - **Login Google dan email konfirmasi (opsional):** ikuti `supabase/email/README.md`.

5. Pemeriksa foto buatan AI (opsional). Tanpa langkah ini, laporan tetap masuk dengan keterangan "foto belum diperiksa":

   - Hubungkan CLI ke proyek jika belum (`supabase link`), lalu pasang Edge Function: `supabase functions deploy cek-foto`
   - Isi dua secret dengan nama berikut. Nilainya didapat dari akun penyedia pemeriksa foto:
     - `SIGHTENGINE_USER`
     - `SIGHTENGINE_SECRET`

     Contoh: `supabase secrets set SIGHTENGINE_USER=... SIGHTENGINE_SECRET=...`

   - Buat Database Webhook pada tabel `laporan_banjir`, kejadian Insert, yang memanggil `cek-foto`. Ini mencegah pelapor melewati pemeriksaan.

6. Jalankan server pengembangan:

   ```bash
   npm run dev
   ```

   Buka `http://localhost:5173`.

Untuk melihat tiap keadaan tampilan saat `npm run dev`, tambahkan `?demo=loading`, `?demo=error`, atau `?demo=empty` di URL.

## Perintah

| Perintah               | Fungsi                                               |
| ---------------------- | ---------------------------------------------------- |
| `npm run dev`          | server pengembangan                                  |
| `npm test`             | tes logika dan aturan database. Tidak perlu Supabase |
| `npm run lint`         | mencari kesalahan kode (oxlint)                      |
| `npm run format`       | merapikan format kode (Prettier)                     |
| `npm run format:check` | memeriksa format tanpa mengubah berkas               |
| `npm run build`        | membuat hasil siap pasang di `dist/`                 |
| `npm run preview`      | mencoba hasil build secara lokal                     |
| `npm run alamat`       | membuat ulang data alamat dari OpenStreetMap         |

Format, lint, tes, dan build dijalankan otomatis oleh GitHub Actions setiap ada push ke `main` atau pull request (`.github/workflows/ci.yml`).

## Tes

`npm test` menjalankan 48 tes (7 berkas tes). Tes ini tidak perlu Supabase. Isinya mencakup logika status wilayah, format CSV, data alamat, validasi form, dan tes aturan database yang berjalan di PGlite. Tes juga gagal kalau ada teks Indonesia di kode yang belum punya terjemahan English.

## Keamanan

- **Kunci di browser.** Browser hanya memakai URL proyek dan anon key. Anon key memang boleh terlihat, karena aturan akses di database yang membatasi apa yang boleh dilakukan.
- **Aturan akses di database.** `supabase/laporan_banjir.sql` memberi izin kolom per kolom. Pengguna biasa hanya bisa membaca kolom yang dibutuhkan peta, dan tidak bisa mengubah status laporan.
- **Kunci server tidak ada di repo.** Secret pemeriksa foto hanya disimpan sebagai secret Supabase dan dibaca oleh Edge Function.
- **Batas unggahan.** Unggahan foto dan video butuh izin dari `minta_izin_unggah()`, berlaku 15 menit. Nama file di luar izin ditolak, dan ada batas per orang dan per jaringan.
- **Metadata foto dan video.** Foto digambar ulang di canvas, dan video dibuang metadata-nya sebelum dikirim. Data lokasi GPS di dalam file ikut hilang.
- **Posisi HP.** Posisi HP hanya dipakai untuk membuka peta dan mengisi titik laporan. Posisi HP tidak disimpan terpisah. Satu-satunya koordinat yang tersimpan adalah titik laporan yang dikirim.
- **Admin.** Admin ditambahkan lewat SQL Editor, setelah orangnya punya akun:

  ```sql
  insert into private.admin select id from auth.users where email = 'email-admin' on conflict do nothing;
  ```

- **Kamera dan lokasi HP** hanya bisa dipakai di `https` atau `localhost`.

## Batasan saat ini

- Area layanan saat ini Depok dan sekitarnya, dan laporan dari luar area ditolak. Batasnya diatur di `src/data/konstanta.js` (`WILAYAH`, `KELURAHAN`) dan di trigger `saring_laporan` pada `supabase/laporan_banjir.sql`. Daftar kelurahan juga ada di SQL, jadi keduanya harus diubah bersama. Data alamat di `public/alamat/` juga hanya untuk area itu, dan dibuat ulang dengan `npm run alamat`. Status wilayah dan ramalan hujan hanya tersedia untuk enam kelurahan.
- Pemeriksa foto buatan AI aktif hanya setelah Edge Function dan secret-nya dipasang.
- Peringatan resmi (`info_resmi`) dan posko diisi lewat Table Editor, belum ada antarmuka admin untuk itu.

## Sumber data dan lisensi

- **BMKG.** Data cuaca dan peringatan (`src/lib/cuaca.js`, `src/lib/resmi.js`).
- **BNPB.** Data kawasan rawan banjir dan informasi bencana (`src/lib/resmi.js`).
- **Meteocons.** Ikon cuaca, lisensi MIT. Lihat `src/assets/cuaca/LISENSI.txt`.
- **OpenStreetMap.** Peta dan data alamat. Data OpenStreetMap berlisensi ODbL. Peta di situs menampilkan atribusi "© OpenStreetMap".

## Tim

**Allah Bersama Zastake**, SMK Raden Umar Said

- Athallah Bayanaka Montazar
- Jauza Syalia Ghaisani

## Pernyataan penggunaan AI

Sebagian besar kode website, database, dan fungsi server ditulis dengan bantuan asisten AI berdasarkan permintaan dan arahan tim. Ini termasuk tes otomatis dan perbaikan error. Tim mengarahkan pekerjaan dan mencoba hasilnya.

Desain Figma dibuat oleh tim, dengan sedikit bantuan AI. Ide, tema, pemilihan fitur, desain, pengaturan Supabase, Vercel, domain, email, dan Google Login dikerjakan oleh tim.

Rincian lengkap ada di proposal, bagian 5.2.
