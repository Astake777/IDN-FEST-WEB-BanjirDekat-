import { useRef, useState } from 'react'
import { Camera, ImagePlus, X } from 'lucide-react'
import Kamera from './Kamera'
import PesanSalah from './PesanSalah'
import PratinjauVideo from './PratinjauVideo'
import { MAKS_FOTO } from './useFoto'
import { t } from '../../lib/bahasa'

// Sebagian HP tidak mengisi tipe file, jadi akhiran namanya ikut dilihat.
const berupaVideo = (f) => f.type.startsWith('video/') || /\.(mp4|mov|3gp|webm|mkv)$/i.test(f.name)

function sekarang() {
  const d = new Date()
  const dua = (n) => String(n).padStart(2, '0')
  return {
    tanggal: `${d.getFullYear()}-${dua(d.getMonth() + 1)}-${dua(d.getDate())}`,
    jam: `${dua(d.getHours())}:${dua(d.getMinutes())}`,
  }
}

export default function LangkahFoto({ hidden, fotos, onTambah, onHapus, video, onVideo, salah }) {
  const galeri = useRef(null)
  const [kamera, setKamera] = useState(false)
  const [waktu] = useState(sekarang)

  const fotoPenuh = fotos.length >= MAKS_FOTO
  const adaVideo = Boolean(video.url) || video.persen !== null
  const penuh = fotoPenuh && adaVideo

  // Kamera dan galeri sama-sama bisa memberi foto maupun video, jadi dipilah di sini.
  function terima(files) {
    const videoBaru = files.find(berupaVideo)
    const fotoBaru = files.filter((f) => !berupaVideo(f))
    if (videoBaru && !adaVideo) onVideo(videoBaru)
    if (fotoBaru.length > 0) onTambah(fotoBaru)
  }

  function dariGaleri(e) {
    const files = [...e.target.files]
    e.target.value = '' // supaya file yang sama bisa dipilih lagi setelah dihapus
    terima(files)
  }

  function hasilKamera(file) {
    setKamera(false)
    terima([file])
  }

  return (
    <div className="lapor-isi" hidden={hidden}>
      {fotos.length > 0 && (
        <div className="foto-row">
          {fotos.map((f, i) => (
            <div key={f.url} className="foto-thumb">
              <img src={f.url} alt={t('Foto {n}', { n: i + 1 })} />
              <button type="button" onClick={() => onHapus(i)} aria-label={t('Hapus foto {n}', { n: i + 1 })}>
                <X size={16} aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      )}
      <PratinjauVideo video={video} />
      <div className="foto-pilih">
        <button type="button" disabled={penuh} onClick={() => setKamera(true)}>
          <Camera size={28} aria-hidden="true" /> {t('Buka kamera')}
        </button>
        <button type="button" disabled={penuh} onClick={() => galeri.current.click()}>
          <ImagePlus size={28} aria-hidden="true" /> {t('Pilih dari galeri')}
        </button>
      </div>
      <input ref={galeri} type="file" accept="image/*,video/*" multiple hidden onChange={dariGaleri} />
      {kamera && (
        <Kamera
          bisaFoto={!fotoPenuh}
          bisaVideo={!adaVideo}
          onHasil={hasilKamera}
          onTutup={() => setKamera(false)}
        />
      )}
      <PesanSalah>{salah.foto}</PesanSalah>
      <PesanSalah>{salah.video}</PesanSalah>
      <p className="hint">
        {t(
          'Paling banyak 3 foto dan 1 video. Video diambil 15 detik pertama, dikecilkan supaya hemat kuota, dan suaranya ikut terkirim.',
        )}
      </p>

      <details className="lapor-tambahan" open={Boolean(salah.waktu) || undefined}>
        <summary>{t('Ubah waktu atau tambah catatan (boleh dilewati)')}</summary>
        <fieldset className="field">
          <legend>{t('Kapan banjirnya?')}</legend>
          <div className="row-2">
            <input name="tanggal" type="date" aria-label={t('Tanggal')} defaultValue={waktu.tanggal} />
            <input name="jam" type="time" aria-label={t('Jam')} defaultValue={waktu.jam} />
          </div>
          <PesanSalah>{salah.waktu}</PesanSalah>
        </fieldset>
        <div className="field">
          <label htmlFor="catatan">{t('Catatan')}</label>
          <textarea
            id="catatan"
            name="catatan"
            rows={3}
            maxLength={1000}
            placeholder={t('Contoh: arus deras, mobil kecil sebaiknya putar balik')}
          />
        </div>
      </details>
      <p className="hint">
        {t(
          'Dengan mengirim, kamu menyatakan laporan ini benar. Foto diperiksa otomatis oleh layanan pendeteksi gambar AI.',
        )}
      </p>
    </div>
  )
}
