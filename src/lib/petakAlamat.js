// Susunan data di public/alamat/. Dipakai penyusunnya (skrip/susun-alamat.mjs) dan pembacanya (alamat.js).
export const PETAK = 0.02 // derajat, sekitar 2,2 km
export const SKALA_PETAK = 5e4 // ketelitian sekitar 2 meter
export const SKALA_NAMA = 5e3 // ketelitian sekitar 22 meter

const SINGKATAN = { jl: 'jalan', jln: 'jalan', gg: 'gang' }
export const UMUM = ['jalan', 'gang'] // ada di hampir semua nama, jadi tidak dipakai untuk memilih potongan

// "Jl. Giri Kencana" menjadi ['jalan', 'giri', 'kencana'].
export const kata = (teks) =>
  teks
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
    .map((k) => SINGKATAN[k] ?? k)

// Dua huruf awal sebagai nama potongan. Kosong untuk kata umum dan kata satu huruf.
export const awalan = (k) => (k.length < 2 || UMUM.includes(k) ? undefined : k.slice(0, 2))
