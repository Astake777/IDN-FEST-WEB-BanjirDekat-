import CountUp from '../../components/CountUp'
import { t } from '../../lib/bahasa'
import { muatCuaca } from '../../lib/cuaca'
import { muatJumlahLaporan } from '../../lib/laporan'
import { useData } from '../../lib/useData'

const EMPAT_SLOT = 4 // satu slot BMKG 3 jam, jadi 12 jam ke depan

export default function AngkaBeranda({ aktif }) {
  const laporan = useData(muatJumlahLaporan)
  const cuaca = useData(muatCuaca)
  const hujan = cuaca.data.filter((k) => k.slot.slice(0, EMPAT_SLOT).some((s) => s.hujan !== 'berawan'))

  const angka = [
    { label: t('laporan dalam 24 jam terakhir'), nilai: aktif, aksen: true },
    { label: t('laporan warga masuk'), nilai: laporan.data.total },
    { label: t('laporan dibenarkan warga'), nilai: laporan.data.terverifikasi },
    {
      label: t('dari {n} kelurahan di Cimanggis diprakirakan hujan dalam 12 jam', {
        n: cuaca.data.length || 6,
      }),
      nilai: cuaca.status === 'ready' ? hujan.length : undefined,
    },
  ]

  return (
    <section className="national">
      <div className="container">
        <div className="national-head" data-reveal>
          <h2>{t('BanjirDekat dalam angka')}</h2>
          <p className="national-source">{t('Sumber: laporan warga dan prakiraan BMKG')}</p>
        </div>
        <dl className="national-grid">
          {angka.map((a, i) => (
            <div key={a.label} className="national-item" data-reveal style={{ '--i': i }}>
              <dt>{a.label}</dt>
              <dd className={a.aksen ? 'national-accent' : undefined}>
                {a.nilai === undefined ? '-' : <CountUp value={a.nilai} />}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
