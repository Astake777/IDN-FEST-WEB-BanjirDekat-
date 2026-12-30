import { useEffect, useState } from 'react'
import { History } from 'lucide-react'
import { t } from '../../lib/bahasa'
import { muatPeringatanLama } from '../../lib/resmi'
import ItemInfo from './ItemInfo'

const HARI_TERJAUH = 30

// Hari ini dan kemarin dimuat langsung. Hari sebelumnya dimuat satu per satu lewat tombol.
export default function PeringatanLama() {
  const [sampai, setSampai] = useState(1)
  const [perHari, setPerHari] = useState([])
  const [gagal, setGagal] = useState(false)
  const [buka, setBuka] = useState(null)
  const berikut = perHari.length
  const memuat = berikut <= sampai && !gagal

  useEffect(() => {
    if (!memuat) return
    let aktif = true
    muatPeringatanLama(berikut).then(
      (daftar) => aktif && setPerHari((p) => [...p, daftar]),
      (err) => {
        console.error(err)
        if (aktif) setGagal(true)
      },
    )
    return () => {
      aktif = false
    }
  }, [berikut, memuat])

  const daftar = perHari.flat()

  return (
    <section className="stack" aria-labelledby="judul-lama">
      <div>
        <h2 id="judul-lama" className="panel-title">
          {t('Peringatan BMKG sebelumnya')}
        </h2>
        <p className="muted">
          {t('Peringatan dini cuaca Jawa Barat yang sudah berakhir. Bukan kondisi saat ini.')}
        </p>
      </div>
      {daftar.length > 0 && (
        <ul className="news">
          {daftar.map((i) => (
            <ItemInfo
              key={i.id}
              info={i}
              lewat
              buka={buka === i.id}
              onBuka={() => setBuka(buka === i.id ? null : i.id)}
            />
          ))}
        </ul>
      )}
      <p className="muted" role="status">
        {memuat && t('Memuat dari BMKG...')}
        {gagal && t('BMKG belum bisa dihubungi. Tunggu sebentar lalu coba lagi.')}
        {!memuat &&
          !gagal &&
          t('{n} peringatan dalam {hari} hari terakhir.', { n: daftar.length, hari: berikut })}
      </p>
      {!memuat && (gagal || sampai < HARI_TERJAUH) && (
        <div>
          <button
            type="button"
            className="btn btn-quiet"
            onClick={() => (gagal ? setGagal(false) : setSampai(sampai + 1))}
          >
            <History size={18} aria-hidden="true" /> {gagal ? t('Coba lagi') : t('Lihat hari sebelumnya')}
          </button>
        </div>
      )}
    </section>
  )
}
