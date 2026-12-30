import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CloudLightning, CloudRain, Cloud, Sun, Droplet, Wind } from 'lucide-react'
import { Badge, DataState, PageHero, TabCuaca } from '../components/ui'
import { t } from '../lib/bahasa'
import { reduceMotion } from '../lib/gerak'
import { gambarCuaca } from '../lib/gambarCuaca'
import { HUJAN, muatCuaca, terlebat } from '../lib/cuaca'
import { useLokasiSaya } from '../lib/geolokasi'
import { kelurahanTerdekat } from '../lib/hitung'
import { useData } from '../lib/useData'
import { hari, hariPendek, jam } from '../lib/waktu'

const RISIKO = {
  lebat: { status: 'bahaya', label: t('Tinggi') },
  sedang: { status: 'siaga', label: t('Sedang') },
  ringan: { status: 'aman', label: t('Rendah') },
  berawan: { status: 'aman', label: t('Rendah') },
}

function IkonCuaca({ slot, ...props }) {
  const Icon =
    slot.kode >= 95 ? CloudLightning : slot.hujan !== 'berawan' ? CloudRain : slot.kode <= 1 ? Sun : Cloud
  return <Icon aria-hidden="true" {...props} />
}

function perHari(slot) {
  // Tanpa Map.groupBy karena belum ada di Chrome HP lama.
  const grup = new Map()
  for (const s of slot) {
    const nama = hariPendek(s.waktu)
    grup.set(nama, [...(grup.get(nama) ?? []), s])
  }
  return [...grup].map(([nama, isi]) => {
    const suhu = isi.map((s) => s.suhu)
    return { nama, puncak: terlebat(isi), min: Math.min(...suhu), max: Math.max(...suhu) }
  })
}

function Prakiraan({ data, terdekatId }) {
  // Pilihan manual menang; kalau belum memilih, kelurahan terdekat yang dipakai.
  const [pilih, setPilih] = useState(null)
  const id = pilih ?? terdekatId ?? data[0].id
  const { nama, slot } = data.find((k) => k.id === id) ?? data[0]
  const kini = slot[0]
  const hariList = perHari(slot)
  const tMin = Math.min(...hariList.map((d) => d.min))
  const rentang = Math.max(1, Math.max(...hariList.map((d) => d.max)) - tMin)

  // Potensi genangan 24 jam ke depan (8 slot x 3 jam), dari yang terlebat.
  const potensi = data
    .map((k) => ({ id: k.id, nama: k.nama, puncak: terlebat(k.slot.slice(0, 8)) }))
    .sort((a, b) => HUJAN[b.puncak.hujan].tingkat - HUJAN[a.puncak.hujan].tingkat)
  const rawan = potensi.filter((p) => HUJAN[p.puncak.hujan].tingkat >= HUJAN.sedang.tingkat)
  const utama = potensi[0].puncak

  return (
    <>
      <div className="split split-even">
        <section className="today" aria-labelledby="judul-hari-ini">
          <div>
            <p className="today-date" id="judul-hari-ini">
              {hari(kini.waktu)} · {nama}
            </p>
            <div className="today-temp">
              {reduceMotion() ? (
                <IkonCuaca slot={kini} size={56} strokeWidth={1.25} />
              ) : (
                <img src={gambarCuaca(kini)} alt="" width="112" height="112" />
              )}
              <span className="tabular">{kini.suhu}°</span>
            </div>
            <p className="today-desc">{kini.cuaca}</p>
            <label className="today-sub" htmlFor="pilih-wilayah">
              {t('Pilih kelurahan')}
            </label>
            <select
              id="pilih-wilayah"
              className="toolbar-select"
              value={id}
              onChange={(e) => setPilih(e.target.value)}
            >
              {data.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.id === terdekatId ? t('{nama}, terdekat denganmu', { nama: k.nama }) : k.nama}
                </option>
              ))}
            </select>
          </div>
          <dl className="today-facts">
            <div>
              <dt>
                <CloudRain size={16} aria-hidden="true" /> {t('Hujan')}
              </dt>
              <dd>{HUJAN[kini.hujan].label}</dd>
            </div>
            <div>
              <dt>
                <Droplet size={16} aria-hidden="true" /> {t('Kelembapan')}
              </dt>
              <dd className="tabular">{kini.lembap}%</dd>
            </div>
            <div>
              <dt>
                <Wind size={16} aria-hidden="true" /> {t('Angin')}
              </dt>
              <dd className="tabular">{t('{n} km/j', { n: Math.round(kini.angin) })}</dd>
            </div>
          </dl>
        </section>

        <section
          className={`panel alert-card ${rawan.length ? '' : 'is-tenang'}`}
          aria-labelledby="judul-potensi-tinggi"
        >
          <Badge status={RISIKO[utama.hujan].status}>
            {t('Potensi genangan {tingkat}', { tingkat: RISIKO[utama.hujan].label.toLowerCase() })}
          </Badge>
          <h2 id="judul-potensi-tinggi">
            {rawan.length
              ? t('{cuaca} diperkirakan di {wilayah}', {
                  cuaca: utama.cuaca,
                  wilayah: rawan.map((p) => p.nama).join(', '),
                })
              : t('Tidak ada hujan sedang atau lebat dalam 24 jam ke depan')}
          </h2>
          <p className="muted">
            {rawan.length
              ? t('Mulai sekitar {hari} pukul {jam} WIB. Simpan barang berharga di tempat tinggi.', {
                  hari: hariPendek(utama.waktu),
                  jam: jam(utama.waktu),
                })
              : t('Tetap laporkan kalau ada genangan di sekitarmu.')}
          </p>
          <Link to="/info-resmi" className={rawan.length ? 'btn btn-alert' : 'btn btn-quiet'}>
            {t('Lihat peringatan resmi')}
          </Link>
        </section>
      </div>

      <section className="panel" aria-labelledby="judul-per-jam">
        <div className="panel-head">
          <h2 id="judul-per-jam">{t('Prakiraan tiap 3 jam')}</h2>
          <span className="muted">{nama}</span>
        </div>
        <ol className="hours">
          {slot.slice(0, 12).map((s, i) => (
            <li key={s.waktu.getTime()} className={i === 0 ? 'hour is-now' : 'hour'}>
              <span className="hour-time">{i === 0 ? t('Sekarang') : jam(s.waktu)}</span>
              <IkonCuaca slot={s} size={20} />
              <span className="hour-bar" aria-hidden="true">
                <span style={{ height: `${(HUJAN[s.hujan].tingkat / 3) * 100}%` }} />
              </span>
              <span className="hour-suhu tabular">{s.suhu}°</span>
              <span className="hour-ket">{s.cuaca}</span>
            </li>
          ))}
        </ol>
      </section>

      <div className="split">
        <section className="panel" aria-labelledby="judul-3-hari">
          <h2 id="judul-3-hari" className="panel-title">
            {t('3 hari ke depan')}
          </h2>
          <ul className="days">
            {hariList.map((d) => (
              <li key={d.nama} className="day">
                <span className="day-name">{d.nama}</span>
                <IkonCuaca slot={d.puncak} size={20} />
                <span className="day-ket">{d.puncak.cuaca}</span>
                <span className="day-range" aria-hidden="true">
                  <span
                    style={{
                      left: `${((d.min - tMin) / rentang) * 100}%`,
                      width: `${((d.max - d.min) / rentang) * 100}%`,
                    }}
                  />
                </span>
                <span className="day-temp tabular">
                  {d.min}° / {d.max}°
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="panel" aria-labelledby="judul-potensi">
          <h2 id="judul-potensi" className="panel-title">
            {t('Potensi genangan per kelurahan')}
          </h2>
          <ul className="rows">
            {potensi.map((p) => (
              <li key={p.id} className="row">
                <div className="row-main">
                  <p className="row-title">{p.nama}</p>
                  <p className="row-sub">
                    {p.puncak.cuaca} · {hariPendek(p.puncak.waktu)} {jam(p.puncak.waktu)}
                  </p>
                </div>
                <Badge status={RISIKO[p.puncak.hujan].status}>{RISIKO[p.puncak.hujan].label}</Badge>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  )
}

export default function Ramalan() {
  const { status, data } = useData(muatCuaca)
  const { titik } = useLokasiSaya()
  const terdekatId = titik ? kelurahanTerdekat(titik) : null
  return (
    <>
      <PageHero
        title={t('Ramalan hujan dan potensi genangan')}
        lead={t('Prakiraan BMKG tiap 3 jam untuk 3 hari ke depan, per kelurahan di Kec. Cimanggis.')}
      >
        <TabCuaca />
      </PageHero>
      <div className="container page-body">
        <DataState status={status} data={data} rows={5} empty={t('Prakiraan BMKG belum tersedia.')}>
          {(list) => <Prakiraan data={list} terdekatId={terdekatId} />}
        </DataState>
        <p className="demo-note">
          {t(
            'Sumber data: BMKG (Badan Meteorologi, Klimatologi, dan Geofisika). Potensi genangan dihitung dari lebatnya hujan dalam 24 jam, bukan peringatan resmi.',
          )}
        </p>
      </div>
    </>
  )
}
