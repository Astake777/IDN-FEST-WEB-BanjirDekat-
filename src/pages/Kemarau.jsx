import { Sun, Thermometer, CloudRain, ExternalLink, ShowerHead, Recycle, Wrench, Sprout } from 'lucide-react'
import { Badge, DataState, PageHero, Stat, TabCuaca } from '../components/ui'
import { t } from '../lib/bahasa'
import { muatCuaca } from '../lib/cuaca'
import { muatBahayaKering } from '../lib/resmi'
import { useData } from '../lib/useData'
import { hariPendek, jam } from '../lib/waktu'

const TIPS = [
  {
    icon: ShowerHead,
    judul: t('Mandi pakai gayung'),
    isi: t('Lebih hemat dibanding pancuran yang dibiarkan menyala.'),
  },
  {
    icon: Recycle,
    judul: t('Pakai ulang air cucian'),
    isi: t('Air bilasan sayur bisa untuk menyiram tanaman.'),
  },
  {
    icon: Wrench,
    judul: t('Perbaiki keran bocor'),
    isi: t('Tetesan kecil yang dibiarkan terbuang berhari-hari.'),
  },
  {
    icon: Sprout,
    judul: t('Siram tanaman sore hari'),
    isi: t('Air tidak cepat menguap saat matahari turun.'),
  },
]

// Tiga kelas bahaya InaRISK.
function kelas(indeks) {
  if (indeks === null) return { status: 'info', label: t('Tidak ada data') }
  if (indeks > 0.666) return { status: 'bahaya', label: t('Tinggi') }
  if (indeks > 0.333) return { status: 'waspada', label: t('Sedang') }
  return { status: 'aman', label: t('Rendah') }
}

// Ringkasan prakiraan BMKG 3 hari untuk seluruh kelurahan.
function ringkas(data) {
  const slot = data.flatMap((k) => k.slot)
  const hujan = slot.filter((s) => s.hujan !== 'berawan').sort((a, b) => a.waktu - b.waktu)
  return {
    hujan: hujan[0],
    wilayah: data.filter((k) => k.slot.some((s) => s.hujan !== 'berawan')).length,
    suhu: Math.max(...slot.map((s) => s.suhu)),
  }
}

export default function Kemarau() {
  const cuaca = useData(muatCuaca)
  const bahaya = useData(muatBahayaKering)

  return (
    <div className="page-warm">
      <PageHero
        air="surut"
        tone="warm"
        title={t('Info kemarau dan kekeringan')}
        lead={t('Kapan hujan berikutnya, dan seberapa rawan kekeringan di kelurahanmu.')}
      >
        <TabCuaca />
      </PageHero>
      <div className="container page-body">
        <section className="panel" aria-labelledby="judul-hujan">
          <DataState status={cuaca.status} data={cuaca.data}>
            {(data) => {
              const { hujan, wilayah, suhu } = ringkas(data)
              return (
                <>
                  <h2 id="judul-hujan" className="panel-title">
                    {hujan
                      ? t('Masih ada hujan dalam 3 hari ke depan')
                      : t('Tidak ada hujan dalam 3 hari ke depan. Mulai hemat air.')}
                  </h2>
                  <div className="stats stats-3">
                    <Stat
                      icon={CloudRain}
                      label={t('Hujan berikutnya')}
                      value={hujan ? hariPendek(hujan.waktu) : t('Belum ada')}
                      note={hujan && t('sekitar pukul {jam} WIB', { jam: jam(hujan.waktu) })}
                    />
                    <Stat
                      icon={Sun}
                      label={t('Akan kena hujan')}
                      value={t('{n} kelurahan', { n: wilayah })}
                      note={t('dari {n} kelurahan', { n: data.length })}
                    />
                    <Stat icon={Thermometer} label={t('Suhu tertinggi 3 hari')} value={`${suhu}°C`} />
                  </div>
                  <p className="hint">{t('Sumber: prakiraan BMKG.')}</p>
                  <a
                    className="link-btn"
                    href="https://www.bmkg.go.id/iklim/hari-tanpa-hujan"
                    target="_blank"
                    rel="noreferrer"
                  >
                    {t('Lihat berapa hari sudah tidak hujan di BMKG')}{' '}
                    <ExternalLink size={16} aria-hidden="true" />
                  </a>
                </>
              )
            }}
          </DataState>
        </section>

        <section className="panel" aria-labelledby="judul-kering">
          <h2 id="judul-kering" className="panel-title">
            {t('Seberapa rawan kekeringan?')}
          </h2>
          <DataState status={bahaya.status} data={bahaya.data} empty={t('Belum ada data kekeringan.')}>
            {(list) => (
              <>
                <ul className="rows">
                  {list.map(({ nama, indeks }) => (
                    <li key={nama} className="row row-warm">
                      <p className="row-main row-title">{nama}</p>
                      <Badge status={kelas(indeks).status}>{kelas(indeks).label}</Badge>
                    </li>
                  ))}
                </ul>
                <p className="hint">
                  {t(
                    'Sumber: InaRISK BNPB, di titik tengah kelurahan. Ini tingkat kerawanan, bukan kondisi saat ini.',
                  )}
                </p>
              </>
            )}
          </DataState>
        </section>

        <section className="warm-tips" aria-labelledby="judul-tips">
          <h2 id="judul-tips">{t('Tips hemat air saat kemarau')}</h2>
          <ul>
            {TIPS.map(({ icon: Icon, judul, isi }) => (
              <li key={judul}>
                <Icon size={20} aria-hidden="true" />
                <h3>{judul}</h3>
                <p>{isi}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}
