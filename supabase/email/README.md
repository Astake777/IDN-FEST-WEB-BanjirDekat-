# Email BanjirDekat

Berisi templat email konfirmasi pendaftaran dan cara membuat pengirimnya bernama BanjirDekat.

## 1. Kirim email lewat Resend

Kerjakan ini lebih dulu. Pengirim bawaan bernama "Supabase Auth" dan hanya mau mengirim ke anggota tim proyek. Proyek gratis yang dibuat sejak 3 Juni 2026 juga baru bisa mengubah templat setelah memakai SMTP sendiri.

Pengirimnya memakai domain **banjirdekat.site**. Tanpa domain sendiri, Resend hanya mau mengirim ke email pemilik akun Resend.

### Di Resend

1. Masuk ke [resend.com](https://resend.com), buka **Domains**, tekan **Add Domain**, lalu isi `banjirdekat.site`.
2. Resend menampilkan beberapa catatan DNS. Tambahkan semuanya sebagai catatan **baru** di menu DNS tempat domain dibeli. Salin Jenis, Nama, Konten, dan Prioritas persis seperti yang tertulis di Resend.
3. Tunggu sampai status domain di Resend **Verified**. Jangan lanjut sebelum ini.
4. Buka **API Keys**, tekan **Create API Key**, pilih izin **Sending access**, lalu pilih domain `banjirdekat.site` saja. Salin kuncinya, karena hanya ditampilkan sekali.

Catatan DNS yang sudah ada jangan dihapus atau ditimpa:

- `A` untuk `@` dan `CNAME` untuk `www`: menghubungkan website ke Vercel.
- `TXT` untuk `_dmarc` berisi `p=reject`: email palsu atas nama domain ini ditolak. Karena itu email kita juga ditolak kalau catatan Resend belum lengkap.
- `TXT` untuk `@` berisi `v=spf1 -all`, dan `MX` untuk `@` yang kosong: domain utama tidak mengirim dan tidak menerima email. Resend memakai nama lain, biasanya `send` dan `resend._domainkey`.

Akun Resend yang sudah dipakai website lain boleh dipakai. Tambahkan domain baru dan buat API key baru, supaya keduanya terpisah. Yang tetap digabung hanya jatah kirim email.

### Di Supabase

1. Buka **Authentication**, masuk ke **Email** di bagian **Notifications**, lalu pilih **SMTP Settings**.
2. Aktifkan **Enable Custom SMTP**, lalu isi:

| Kolom        | Isi                        |
| ------------ | -------------------------- |
| Sender email | `noreply@banjirdekat.site` |
| Sender name  | `BanjirDekat`              |
| Host         | `smtp.resend.com`          |
| Port         | `465`                      |
| Username     | `resend`                   |
| Password     | API key dari Resend        |

3. Tekan **Save**.
4. Coba daftar dengan email lain. Email yang terkirim atau gagal terlihat di menu **Emails** di Resend. Cek juga folder Spam, karena domainnya masih baru.

Paket gratis Resend mengirim paling banyak 100 email per hari dan 3.000 per bulan. Supabase juga membatasi 30 email per jam setelah SMTP dipasang. Batas itu bisa dinaikkan di **Authentication > Rate Limits**.

### Kalau domainnya belum siap

Pakai Gmail untuk sementara. Isi Host `smtp.gmail.com`, Port `465`, Username dan Sender email dengan alamat Gmail, dan Password dengan **App Password** (dibuat di akun Google setelah verifikasi dua langkah aktif, bukan kata sandi akun).

## 2. Pasang templat konfirmasi

1. Buka Supabase Dashboard, pilih proyek BanjirDekat.
2. Masuk ke **Authentication > Emails > Templates**, lalu pilih **Confirm sign up**.
3. Isi **Subject** dengan `Konfirmasi akun BanjirDekat`.
4. Hapus isi kotak **Message body**, lalu tempel seluruh isi `konfirmasi.html`.
5. Tekan **Save**.

Templat ini memakai `{{ .ConfirmationURL }}`. Jangan diganti dengan tautan biasa, karena tautan itu yang memverifikasi email.

## 3. Tautan kembali harus diizinkan

Supabase hanya mengarahkan ke alamat yang terdaftar. Di **Authentication > URL Configuration**:

- **Site URL**: `https://www.banjirdekat.site`
- **Redirect URLs**, satu per baris:
  - `https://www.banjirdekat.site/**`
  - `https://banjirdekat.site/**`
  - `https://banjir-dekat.vercel.app/**`
  - `http://localhost:5173/**` (untuk pengembangan)

Isi ini setelah `https://www.banjirdekat.site` bisa dibuka.

Tanpa ini, tautan di email atau setelah login Google tidak kembali ke aplikasi.

## 4. Login Google (opsional)

1. Di Google Cloud Console, buat **OAuth client ID** tipe **Web application**.
2. Di **Authorized redirect URIs**, isi `https://www.banjirdekat.site/masuk`, `https://banjir-dekat.vercel.app/masuk`, dan `http://localhost:5173/masuk`. Google kembali langsung ke website, jadi yang tampil di halaman Google adalah domain kita. Kalau Client ID-nya diganti, ubah juga `GOOGLE_CLIENT_ID` di `src/lib/auth.js`.
3. Salin Client ID dan Client Secret ke Supabase, di **Authentication > Sign In / Providers > Google**, lalu aktifkan.
4. Pastikan alamat `/masuk` di langkah URL Configuration sudah terdaftar.

Kalau Google belum diaktifkan, aplikasi menampilkan pesan dan tidak mengalihkan halaman.

Kata sandi SMTP dan API key hanya diisi sendiri di dashboard Supabase. Jangan tuliskan di berkas ini atau di repositori.
