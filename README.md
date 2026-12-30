# BanjirDekat

Peta banjir dari laporan warga. Laporan diterima dari Depok dan sekitarnya. Warna status dan prakiraan hujan baru tersedia untuk enam kelurahan di Kec. Cimanggis. Dibuat untuk IDN Fest.

Frontend: React + Vite, Leaflet (OpenStreetMap). Backend: Supabase.

## Menjalankan

1. `npm install`
2. Salin `.env.example` menjadi `.env.local`, lalu isi URL dan anon key dari Supabase Dashboard > Project Settings > API.
3. Di Supabase Dashboard:
   - SQL Editor: jalankan seluruh isi `supabase/laporan_banjir.sql` (tabel, aturan akses, bucket foto dan video). Aman dijalankan ulang setiap file ini berubah. Versi web terbaru butuh SQL terbaru untuk mengirim laporan.
   - Authentication > Sign In / Providers: nyalakan **Anonymous sign-ins** supaya warga bisa lapor tanpa akun.
   - Authentication > URL Configuration: isi Site URL dan tambahkan `http://localhost:5173/**` serta alamat situs yang sudah online ke Redirect URLs.
   - Login Google dan email konfirmasi bermerek (opsional): ikuti `supabase/email/README.md`.
4. `npm run dev`

| Perintah         | Guna                                                 |
| ---------------- | ---------------------------------------------------- |
| `npm test`       | tes logika dan aturan database, tanpa perlu Supabase |
| `npm run lint`   | mencari kesalahan kode                               |
| `npm run format` | merapikan format kode                                |
| `npm run build`  | hasil siap pasang di `dist/`                         |

Keempatnya dijalankan otomatis oleh GitHub Actions setiap ada push ke `main` atau pull request (`.github/workflows/ci.yml`).

## Struktur

Tiap halaman berdiri sendiri. Halaman besar punya folder berisi bagian-bagiannya. Yang dipakai lebih dari satu halaman ada di `components/` atau `lib/`.

| Folder                         | Isi                                                                 |
| ------------------------------ | ------------------------------------------------------------------- |
| `src/pages/`                   | satu file atau folder per halaman                                   |
| `src/components/`              | komponen bersama. `lapor/` berisi form lapor, satu file per langkah |
| `src/lib/`                     | logika tanpa tampilan                                               |
| `src/bahasa/`                  | kamus Inggris, satu file per bagian situs                           |
| `src/data/konstanta.js`        | kategori ketinggian, status jalan, daftar kelurahan, kontak         |
| `src/styles/`                  | CSS per komponen dan per halaman. Urutannya diatur di `index.css`   |
| `supabase/laporan_banjir.sql`  | tabel, aturan akses, dan penyaring laporan palsu                    |
| `supabase/functions/cek-foto/` | detektor foto buatan AI                                             |
| `supabase/email/`              | templat email konfirmasi dan cara memasangnya                       |
| `supabase/tests/`              | tes aturan database                                                 |

File penting di `src/lib/`: `laporan.js` (baca dan tulis Supabase), `hitung.js` (status wilayah), `useData.js` (keadaan memuat, gagal, dan kosong), `cuaca.js` dan `resmi.js` (data BMKG dan BNPB), `foto.js` dan `video.js` (mengecilkan foto dan video di HP, menghapus lokasi GPS), `auth.js` (akun dan sesi anonim).

## Aturan data

- Peta menampilkan laporan 24 jam terakhir (`JAM_AKTIF`).
- Laporan terverifikasi setelah 3 konfirmasi (kolom `status_cek`, dihitung database). Sebelum itu, status kelurahan paling tinggi Waspada.
- `info_resmi` dan `posko` diisi lewat Table Editor. Baris dengan `jenis` = `Peringatan` tampil sebagai banner.

## Foto dan video

|                          | Foto                    | Video                              |
| ------------------------ | ----------------------- | ---------------------------------- |
| Jumlah per laporan       | paling banyak 3         | paling banyak 1                    |
| Dikecilkan di HP menjadi | sisi terpanjang 1600 px | 720p, 15 detik pertama, suara ikut |
| Batas di Storage         | 2 MB, JPEG atau WebP    | 5 MB, MP4                          |

Laporan boleh berisi foto saja, video saja, atau keduanya. Kalau hanya video, satu gambar dari video itu disimpan sebagai foto (`gambarDariVideo`), jadi setiap laporan tetap punya foto untuk peta dan detektor AI.

Unggahan butuh izin dari `minta_izin_unggah()`: berlaku 15 menit, paling banyak 10 per jam per orang dan 30 per jaringan. Nama file di luar izin ditolak. Video berhenti diterima kalau totalnya sudah 500 MB. Kalau video gagal terkirim, laporannya tetap masuk.

Pengolah video (`mediabunny`) baru diunduh saat orang memilih video, jadi tidak memberatkan halaman lain.

## Lokasi, alamat, dan kamera

- `src/lib/alamat.js` mencari nama jalan dan tempat dari data OpenStreetMap yang disimpan di `public/alamat/`, tanpa layanan luar. Datanya dipecah kecil-kecil, jadi HP hanya mengunduh yang diperlukan. Perbarui dengan `npm run alamat`.
- `src/lib/geolokasi.js` membuka peta di sekitar pengguna kalau ia berada di Depok dan sekitarnya. Posisinya tidak disimpan.
- Kamera di form dan lokasi HP hanya berjalan di `https` atau `localhost`.

## Dua bahasa

Teks Indonesia di kode menjadi kunci terjemahan: `t('Lapor banjir')`. Terjemahannya ada di `src/bahasa/`, dan baru diunduh kalau pengguna memilih English. `npm test` gagal kalau ada teks yang belum diterjemahkan. Isi laporan warga dan peringatan resmi tidak diterjemahkan.

## Penyaring laporan palsu

| Lapisan                                                                  | Tempat                        | Akibat                              |
| ------------------------------------------------------------------------ | ----------------------------- | ----------------------------------- |
| Maksimal 5 laporan per jam per orang, 20 per jaringan                    | trigger `saring_laporan`      | ditolak                             |
| Titik harus di Depok dan sekitarnya, kejadian maksimal 3 hari lalu       | trigger `saring_laporan`      | ditolak                             |
| Kelurahan dihitung dari koordinat                                        | trigger `saring_laporan`      | tidak bisa dipalsukan               |
| Foto membawa penanda buatan AI di dalam filenya                          | `src/lib/foto.js`             | ditolak di form                     |
| Foto mirip dengan laporan lain (sidik foto)                              | `src/lib/foto.js` dan trigger | diragukan                           |
| Foto terindikasi buatan AI (skor 0,8 ke atas)                            | Edge Function `cek-foto`      | diragukan                           |
| File foto harus benar-benar ada di Storage                               | trigger `saring_laporan`      | ditolak                             |
| Suara dari satu jaringan dihitung satu, jaringan pelapor tidak dihitung  | trigger `hitung_konfirmasi`   | tidak bisa membenarkan diri sendiri |
| 3 warga menekan "Tidak ada banjir", lebih banyak dari yang mengonfirmasi | trigger `hitung_konfirmasi`   | diragukan                           |

**Putusan admin** mengalahkan semuanya. Admin yang masuk ke akunnya melihat tombol **Tarik laporan** di halaman tiap laporan. Laporan yang ditarik hilang dari peta, tidak dihapus, dan bisa dikembalikan dari tab **Ditarik** di halaman Akun. Database mencatat siapa yang menarik dan kapan. Untuk memastikan laporan benar, isi kolom `putusan` dengan `benar` lewat Table Editor.

Pelapor yang punya akun juga bisa menarik laporannya sendiri dari halaman Akun: jeda 10 menit, paling banyak 5 kali sehari, dan tidak bisa kalau laporannya sudah terverifikasi. Hanya admin yang bisa mengembalikannya.

Menambah admin hanya bisa lewat SQL Editor, setelah orangnya punya akun:

```sql
insert into private.admin select id from auth.users where email = 'email-admin' on conflict do nothing;
```

Laporan yang diragukan tetap tampil dengan tanda, tapi tidak ikut menentukan status wilayah, info jalan, dan riwayat. Tidak ada yang dihapus otomatis karena detektor bisa keliru. Tiga konfirmasi warga mengalahkan kecurigaan mesin.

Detektor AI aktif setelah Edge Function `cek-foto` dipasang dan secret `SIGHTENGINE_USER` serta `SIGHTENGINE_SECRET` diisi. Tanpa itu, laporan tetap masuk dengan keterangan "foto belum diperiksa". Supaya pelapor tidak bisa melewati pemeriksaan, buat juga Database Webhook (tabel `laporan_banjir`, kejadian Insert) yang memanggil `cek-foto`. Satu laporan diperiksa paling banyak 3 kali, jadi kuota detektor tidak bisa dihabiskan lewat panggilan berulang.

Khusus `npm run dev`: tambahkan `?demo=loading`, `?demo=error`, atau `?demo=empty` di URL untuk melihat tiap keadaan tampilan.
