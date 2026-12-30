# Email BanjirDekat

Berisi templat email konfirmasi pendaftaran dan cara membuat pengirimnya bernama BanjirDekat.

## 1. Ganti pengirim dengan SMTP sendiri

Kerjakan ini lebih dulu. Pengirim bawaan bernama "Supabase Auth" dan hanya mau mengirim ke alamat anggota tim proyek. Proyek gratis yang dibuat sejak 3 Juni 2026 juga baru bisa mengubah templat setelah memakai SMTP sendiri.

1. Masuk ke **Authentication > Emails > SMTP Settings**.
2. Aktifkan **Enable Custom SMTP**, lalu isi:
   - **Sender email**: alamat pengirim, misalnya alamat Gmail kamu.
   - **Sender name**: `BanjirDekat`.
   - **Host**: `smtp.gmail.com`
   - **Port**: `465`
   - **Username**: alamat Gmail kamu.
   - **Password**: App Password Gmail (bukan kata sandi akun).
3. Tekan **Save**.

### Membuat App Password Gmail (gratis)

1. Aktifkan verifikasi dua langkah di akun Google.
2. Buka halaman App Passwords dari akun Google, buat sandi baru dengan nama `BanjirDekat`.
3. Salin 16 karakter yang muncul, lalu tempel di kolom Password Supabase.

Gmail membatasi jumlah email per hari, cukup untuk tahap uji coba dan lomba.

### Pilihan lain: Resend (perlu domain)

Pakai Resend kalau kamu punya domain sendiri, misalnya `banjirdekat.id`:

1. Verifikasi domain di Resend, lalu tambahkan catatan DNS yang diminta (SPF dan DKIM).
2. Buat API key di Resend.
3. Di SMTP Settings Supabase, isi host `smtp.resend.com`, port `465`, username `resend`, password dengan API key, dan sender email dari domain yang sudah diverifikasi.

## 2. Pasang templat konfirmasi

1. Buka Supabase Dashboard, pilih proyek BanjirDekat.
2. Masuk ke **Authentication > Emails > Templates**, lalu pilih **Confirm sign up**.
3. Isi **Subject** dengan `Konfirmasi akun BanjirDekat`.
4. Hapus isi kotak **Message body**, lalu tempel seluruh isi `konfirmasi.html`.
5. Tekan **Save**.

Templat ini memakai `{{ .ConfirmationURL }}`. Jangan diganti dengan tautan biasa, karena tautan itu yang memverifikasi email.

## 3. Tautan kembali harus diizinkan

Supabase hanya mengarahkan ke alamat yang terdaftar. Di **Authentication > URL Configuration**:

- **Site URL**: alamat utama aplikasi, misalnya `https://banjirdekat.example`.
- **Redirect URLs**: tambahkan `https://banjirdekat.example/masuk` dan `http://localhost:5173/masuk` untuk pengembangan.

Tanpa ini, tautan di email atau setelah login Google tidak kembali ke aplikasi.

## 4. Login Google (opsional)

1. Di Google Cloud Console, buat **OAuth client ID** tipe **Web application**.
2. Di **Authorized redirect URIs**, isi `https://<ref-proyek>.supabase.co/auth/v1/callback`.
3. Salin Client ID dan Client Secret ke Supabase, di **Authentication > Sign In / Providers > Google**, lalu aktifkan.
4. Pastikan alamat `/masuk` di langkah URL Configuration sudah terdaftar.

Kalau Google belum diaktifkan, aplikasi menampilkan pesan dan tidak mengalihkan halaman.

Kata sandi SMTP dan API key hanya diisi sendiri di dashboard Supabase. Jangan tuliskan di berkas ini atau di repositori.
