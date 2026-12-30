// Membuka WhatsApp dengan pesan siap kirim. Orangnya tinggal memilih grup atau kontak.
export const tautanWa = ({ id, alamat }) =>
  `https://wa.me/?text=${encodeURIComponent(`Info banjir di ${alamat}. Lihat kondisinya di sini: ${window.location.origin}/lokasi/${id}`)}`
