import { dalamWilayah } from '../../lib/alamat'
import { t } from '../../lib/bahasa'

// Memeriksa satu langkah form. Mengembalikan { namaIsian: pesan } untuk yang salah saja.
export function periksaLangkah(langkah, { form, lokasi, adaGambar, sekarang = new Date() }) {
  const salah = {}
  if (langkah === 0) {
    if (!lokasi)
      salah.lokasi = t('Tempatnya belum ditandai. Pilih dari daftar, tekan tombol biru, atau ketuk peta.')
    else if (!dalamWilayah(lokasi))
      salah.lokasi = t('Tempatnya di luar Depok dan sekitarnya. Pilih tempat lain.')
    if (form.get('alamat').trim().length < 3)
      salah.alamat = t('Tulis nama jalan atau tempat yang dikenal di dekat situ.')
  }
  if (langkah === 1 && !form.get('ketinggian')) salah.ketinggian = t('Pilih salah satu gambar di atas.')
  if (langkah === 2 && !form.get('kondisi_jalan')) salah.jalan = t('Pilih salah satu di atas.')
  if (langkah === 3) {
    const waktu = new Date(`${form.get('tanggal')}T${form.get('jam')}`)
    if (!adaGambar) salah.foto = t('Tambahkan satu foto atau satu video dulu.')
    if (Number.isNaN(waktu.getTime())) salah.waktu = t('Isi tanggal dan jamnya.')
    else if (waktu > sekarang) salah.waktu = t('Waktunya tidak boleh lewat dari sekarang.')
  }
  return salah
}
