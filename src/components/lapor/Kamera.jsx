import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { DETIK_MAKS } from '../../lib/video'
import PesanSalah from './PesanSalah'
import { t } from '../../lib/bahasa'

// Dibuat saat dipakai, bukan saat modul dimuat, supaya bahasanya sudah pasti.
const pesan = (nama) =>
  ({
    NotAllowedError: t(
      'Izin kamera ditolak. Tekan ikon di samping alamat web, izinkan kamera dan mikrofon, lalu buka lagi.',
    ),
    NotFoundError: t('Kamera tidak ditemukan. Pakai tombol "Pilih dari galeri" saja.'),
    NotReadableError: t('Kamera sedang dipakai aplikasi lain. Tutup aplikasi itu, lalu buka lagi.'),
  })[nama] ?? t('Kamera tidak bisa dibuka di browser ini. Pakai tombol "Pilih dari galeri" saja.')
const GAMBAR = { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } }
// MP4 diutamakan karena bisa dikirim tanpa diolah ulang. Browser lain memakai format bawaannya.
const MP4 = 'video/mp4;codecs=avc1.42E01F,mp4a.40.2'

const matikan = (stream) => stream?.getTracks().forEach((t) => t.stop())

// Tanpa mikrofon, kamera tetap bisa dipakai.
const nyalakan = () =>
  navigator.mediaDevices
    .getUserMedia({ video: GAMBAR, audio: true })
    .catch(() => navigator.mediaDevices.getUserMedia({ video: GAMBAR }))

// Kamera di dalam web untuk foto dan video sekaligus. Memberikan satu File lewat `onHasil`.
export default function Kamera({ bisaFoto, bisaVideo, onHasil, onTutup }) {
  const dialog = useRef(null)
  const layar = useRef(null)
  const perekam = useRef(null)
  const [siap, setSiap] = useState(false)
  const [bisu, setBisu] = useState(false)
  const [salah, setSalah] = useState(null)
  const [sisa, setSisa] = useState(null) // detik tersisa selama merekam
  const merekam = sisa !== null

  useEffect(() => {
    if (!dialog.current.open) dialog.current.showModal()
    let stream
    let batal = false
    async function mulai() {
      try {
        stream = await nyalakan()
        // Ditutup sebelum izin dijawab: kamera tidak boleh tetap menyala.
        if (batal) return matikan(stream)
        layar.current.srcObject = stream
        setBisu(stream.getAudioTracks().length === 0)
      } catch (err) {
        console.error(err)
        if (!batal) setSalah(pesan(err.name))
      }
    }
    mulai()
    return () => {
      batal = true
      matikan(stream)
    }
  }, [])

  useEffect(() => {
    if (!merekam) return
    const jam = setInterval(() => setSisa((s) => Math.max(0, s - 1)), 1000)
    const batas = setTimeout(() => perekam.current.stop(), DETIK_MAKS * 1000)
    return () => {
      clearInterval(jam)
      clearTimeout(batas)
    }
  }, [merekam])

  // Sebelum gambar pertama masuk, sebagian browser memberi bingkai kosong 2x2 piksel.
  const cekSiap = (e) => setSiap(e.currentTarget.videoWidth > 2)

  function jepret() {
    const { videoWidth: width, videoHeight: height } = layar.current
    const canvas = Object.assign(document.createElement('canvas'), { width, height })
    canvas.getContext('2d').drawImage(layar.current, 0, 0)
    canvas.toBlob((blob) => onHasil(new File([blob], 'kamera.jpg', { type: blob.type })), 'image/jpeg', 0.95)
  }

  function rekam() {
    const potongan = []
    const mimeType = window.MediaRecorder?.isTypeSupported(MP4) ? MP4 : undefined
    let alat
    try {
      alat = new MediaRecorder(layar.current.srcObject, { mimeType, videoBitsPerSecond: 2_000_000 })
      alat.ondataavailable = (e) => potongan.push(e.data)
      // Kalau kamera ditutup di tengah rekaman, hasilnya dibuang.
      alat.onstop = () => {
        if (dialog.current) onHasil(new File(potongan, 'rekaman', { type: alat.mimeType }))
      }
      alat.start()
    } catch (err) {
      console.error(err)
      return setSalah(
        t('Browser ini belum bisa merekam video. Ambil foto saja, atau pilih video dari galeri.'),
      )
    }
    perekam.current = alat
    setSisa(DETIK_MAKS)
  }

  // Tidak diteruskan ke form lapor di belakangnya, supaya form itu tidak ikut tertutup.
  function ditutup(e) {
    e.stopPropagation()
    onTutup()
  }

  return (
    <dialog ref={dialog} className="modal kamera" aria-labelledby="judul-kamera" onClose={ditutup}>
      <div className="modal-head">
        <h2 id="judul-kamera">{t('Kamera')}</h2>
        <button type="button" className="icon-btn" onClick={onTutup} aria-label={t('Tutup kamera')}>
          <X size={20} aria-hidden="true" />
        </button>
      </div>
      <div className="modal-body">
        <PesanSalah>{salah}</PesanSalah>
        {!salah && (
          <>
            <video ref={layar} autoPlay muted playsInline onLoadedData={cekSiap} onResize={cekSiap} />
            <p className="muted" role="status">
              {!siap && t('Membuka kamera. Kalau browser bertanya, pilih Izinkan.')}
              {siap && !merekam && t('Arahkan ke genangan airnya, lalu pilih foto atau video.')}
              {merekam && t('Sedang merekam, sisa {n} detik.', { n: sisa })}
            </p>
            {bisu && (
              <p className="hint">{t('Mikrofon tidak aktif, jadi video akan terekam tanpa suara.')}</p>
            )}
          </>
        )}
      </div>
      <div className="modal-foot">
        <div className="modal-actions">
          {salah && (
            <button type="button" className="btn btn-quiet btn-lg" onClick={onTutup}>
              {t('Tutup')}
            </button>
          )}
          {!salah && merekam && (
            <button type="button" className="btn btn-alert btn-lg" onClick={() => perekam.current.stop()}>
              {t('Selesai merekam')}
            </button>
          )}
          {!salah && !merekam && (
            <>
              {bisaFoto && (
                <button type="button" className="btn btn-primary btn-lg" disabled={!siap} onClick={jepret}>
                  {t('Ambil foto')}
                </button>
              )}
              {bisaVideo && (
                <button type="button" className="btn btn-alert btn-lg" disabled={!siap} onClick={rekam}>
                  {t('Rekam video')}
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </dialog>
  )
}
