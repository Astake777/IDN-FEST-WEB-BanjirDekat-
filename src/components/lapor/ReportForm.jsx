import { useEffect, useRef, useState } from 'react'
import { pesanError } from '../../lib/auth'
import { t } from '../../lib/bahasa'
import { alamatLengkap, kirimLaporan } from '../../lib/laporan'
import LangkahFoto from './LangkahFoto'
import LangkahJalan from './LangkahJalan'
import LangkahKetinggian from './LangkahKetinggian'
import LangkahLokasi from './LangkahLokasi'
import LaporanTerkirim from './LaporanTerkirim'
import { useFoto } from './useFoto'
import { useVideo } from './useVideo'
import { periksaLangkah } from './validasi'

const LANGKAH = [
  { judul: t('Di mana banjirnya?'), bantu: t('Ketik nama tempatnya, pakai lokasi HP, atau ketuk peta.') },
  { judul: t('Seberapa tinggi airnya?'), bantu: t('Bandingkan dengan badan orang dewasa.') },
  { judul: t('Jalannya masih bisa dilewati?'), bantu: t('Pilih satu yang paling sesuai.') },
  {
    judul: t('Foto atau video keadaannya'),
    bantu: t('Satu foto atau satu video sudah cukup. Gambar buram tetap bisa.'),
  },
]

export default function ReportForm({ awal, langkah, setLangkah, onClose }) {
  const [lokasi, setLokasi] = useState(awal.lokasi)
  const [ketinggian, setKetinggian] = useState('')
  const { fotos, tambah, hapus } = useFoto()
  const video = useVideo()
  const [salah, setSalah] = useState({})
  const [mengirim, setMengirim] = useState(false)
  const [terkirim, setTerkirim] = useState(null)
  const judulRef = useRef(null)
  const { judul, bantu } = LANGKAH[langkah]
  const terakhir = langkah === LANGKAH.length - 1
  const videoDiproses = video.persen !== null

  // Fokus pindah ke judul langkah baru supaya pembaca layar ikut membacakannya.
  const pertama = useRef(true)
  useEffect(() => {
    if (pertama.current) pertama.current = false
    else judulRef.current?.focus()
  }, [langkah])

  function pindah(tujuan) {
    setLangkah(tujuan)
    setSalah({})
  }

  function tandaiLokasi(titik) {
    setLokasi(titik)
    setSalah((s) => ({ ...s, lokasi: undefined, alamat: undefined }))
  }

  // Pesan merah hilang begitu isian diubah. Foto dan video mengatur pesannya sendiri.
  function hapusPesan({ target }) {
    if (target.type !== 'file') setSalah({})
  }

  function tambahFoto(files) {
    const lengkap = tambah(files)
    setSalah({
      foto: lengkap ? undefined : t('Sebagian file dilewati karena bukan foto atau lebih dari 30 MB.'),
    })
  }

  async function pilihVideo(file) {
    setSalah({})
    try {
      await video.pilih(file)
    } catch (err) {
      console.error(err)
      setSalah({ video: pesanError(err) })
    }
  }

  async function kirim(form) {
    setMengirim(true)
    try {
      const hasil = await kirimLaporan({ form, lokasi, fotos, video: video.blob })
      setTerkirim({ ...hasil, alamat: alamatLengkap(form) })
      setLangkah(0) // sudah terkirim, jadi boleh ditutup tanpa ditanya
    } catch (err) {
      console.error(err)
      setSalah({ kirim: t('Laporan belum terkirim. {pesan}', { pesan: pesanError(err) }) })
    }
    setMengirim(false)
  }

  // Tombol Lanjut dan Kirim sama-sama submit, jadi tombol Enter di keyboard HP juga jalan.
  function submit(e) {
    e.preventDefault()
    const el = e.currentTarget
    const form = new FormData(el)
    const hasil = periksaLangkah(langkah, {
      form,
      lokasi,
      adaGambar: fotos.length > 0 || Boolean(video.blob),
    })
    setSalah(hasil)
    if (Object.keys(hasil).length > 0) {
      setTimeout(
        () => el.querySelector('.field-error')?.scrollIntoView({ block: 'center', behavior: 'smooth' }),
        0,
      )
    } else if (terakhir) {
      kirim(form)
    } else {
      pindah(langkah + 1)
    }
  }

  if (terkirim) return <LaporanTerkirim laporan={terkirim} onClose={onClose} />

  // Semua langkah tetap ada di halaman (hanya disembunyikan), jadi isiannya tidak hilang saat mundur.
  return (
    <form className="modal-form" onSubmit={submit} onChange={hapusPesan} noValidate>
      <div className="modal-body lapor">
        <div>
          <p className="lapor-ke">
            {t('Langkah {n} dari {total}', { n: langkah + 1, total: LANGKAH.length })}
          </p>
          <div className="lapor-bar" aria-hidden="true">
            {LANGKAH.map((l, i) => (
              <span key={l.judul} className={i <= langkah ? 'is-isi' : ''} />
            ))}
          </div>
          <h3 ref={judulRef} tabIndex={-1}>
            {judul}
          </h3>
          <p className="muted">{bantu}</p>
        </div>

        <LangkahLokasi
          hidden={langkah !== 0}
          awal={awal}
          lokasi={lokasi}
          onLokasi={tandaiLokasi}
          ketinggian={ketinggian}
          salah={salah}
        />
        <LangkahKetinggian hidden={langkah !== 1} nilai={ketinggian} onPilih={setKetinggian} salah={salah} />
        <LangkahJalan hidden={langkah !== 2} salah={salah} />
        <LangkahFoto
          hidden={langkah !== 3}
          fotos={fotos}
          onTambah={tambahFoto}
          onHapus={hapus}
          video={video}
          onVideo={pilihVideo}
          salah={salah}
        />
      </div>

      <div className="modal-foot">
        {salah.kirim && (
          <p className="field-error" role="alert">
            {salah.kirim}
          </p>
        )}
        <div className="modal-actions">
          <button
            type="button"
            className="btn btn-quiet btn-lg"
            disabled={mengirim}
            onClick={() => (langkah > 0 ? pindah(langkah - 1) : onClose())}
          >
            {langkah > 0 ? t('Kembali') : t('Batal')}
          </button>
          <button
            type="submit"
            className={`btn btn-lg ${terakhir ? 'btn-alert' : 'btn-primary'}`}
            disabled={mengirim || (terakhir && videoDiproses)}
          >
            {mengirim ? t('Mengirim, tunggu...') : terakhir ? t('Kirim laporan') : t('Lanjut')}
          </button>
        </div>
      </div>
    </form>
  )
}
