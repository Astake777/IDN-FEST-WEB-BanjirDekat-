import { useEffect, useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { Circle, Tooltip } from 'react-leaflet'
import {
  CloudRain,
  Droplet,
  Clock,
  AlertTriangle,
  Cloud,
  Play,
  Pause,
  Umbrella,
  Megaphone,
  ArrowRight,
} from 'lucide-react'
import { BaseMap, FlyTo, SaatDigeser, TitikSaya } from '../components/FloodMap'
import { Badge, DataState, PageHero, Stat, TabCuaca } from '../components/ui'
import { HUJAN, muatCuaca, terlebat } from '../lib/cuaca'
import { t } from '../lib/bahasa'
import { useLokasiSaya } from '../lib/geolokasi'
import { kelurahanTerdekat } from '../lib/hitung'
import { useData } from '../lib/useData'
import { jam } from '../lib/waktu'

// Skala biru berurutan: makin tua makin lebat.
const RAIN_COLOR = { ringan: '#7cc4ef', sedang: '#3d86e0', lebat: '#1f3f9a' }
const BADGE_TONE = { lebat: 'bahaya', sedang: 'info', ringan: 'aman' }
const RISIKO = { berawan: t('Rendah'), ringan: t('Rendah'), sedang: t('Sedang'), lebat: t('Tinggi') }
const LANGKAH_WAKTU = 5
// Hujan di latar hanya turun kalau BMKG memprakirakan hujan sekarang, dan makin rapat kalau makin lebat.
// Lapis animasi hujan. Gerimis tipis tetap tampil saat tidak hujan, dan makin rapat mengikuti BMKG.
const LAPIS_HUJAN = { berawan: 2, ringan: 3, sedang: 4, lebat: 5 }

export default function Hujan() {
  const { openReport } = useOutletContext()
  const [langkah, setLangkah] = useState(0)
  const [playing, setPlaying] = useState(false)
  const { titik, info } = useLokasiSaya()
  const [digeser, setDigeser] = useState(false)
  const { status, data } = useData(muatCuaca)

  useEffect(() => {
    if (!playing) return
    const id = setInterval(() => setLangkah((v) => (v + 1) % LANGKAH_WAKTU), 1200)
    return () => clearInterval(id)
  }, [playing])

  const kini = data
    .map((k) => ({ ...k, ...k.slot[0] }))
    .sort((a, b) => HUJAN[b.hujan].tingkat - HUJAN[a.hujan].tingkat)
  const sedangHujan = kini.filter((k) => k.hujan !== 'berawan')
  const top = kini[0]
  const reda = sedangHujan.length > 0 && top.slot.find((s) => s.hujan === 'berawan')
  const puncak = data.length ? terlebat(data.flatMap((k) => k.slot.slice(0, LANGKAH_WAKTU))) : null
  const waktuPilih =
    langkah > 0 && data[0]?.slot[langkah] ? `${jam(data[0].slot[langkah].waktu)} WIB` : t('Sekarang')
  // Kelurahan terdekat tampil paling atas, tapi `kini` tetap dipakai untuk kartu cuaca utama.
  const terdekatId = titik ? kelurahanTerdekat(titik) : null
  const daftar = terdekatId ? [...kini].sort((a, b) => (b.id === terdekatId) - (a.id === terdekatId)) : kini

  return (
    <>
      <PageHero
        rain={LAPIS_HUJAN[top?.hujan ?? 'berawan']}
        air={sedangHujan.length ? 'hujan' : 'tenang'}
        title={t('Hujan di Kec. Cimanggis')}
        lead={t('Prakiraan BMKG per kelurahan untuk sekarang sampai 12 jam ke depan, dibagi tiap 3 jam.')}
      >
        <TabCuaca />
      </PageHero>
      <div className="container page-body">
        <div className="stats">
          <Stat
            icon={CloudRain}
            label={t('Perkiraan hujan sekarang')}
            value={top ? t('{n} kelurahan', { n: sedangHujan.length }) : '-'}
            note={top ? t('dari {n} kelurahan', { n: data.length }) : ''}
            tone="blue"
          />
          <Stat
            icon={Droplet}
            label={t('Hujan terlebat sekarang')}
            value={top ? HUJAN[top.hujan].label : '-'}
            note={sedangHujan.length ? top.nama : ''}
          />
          <Stat
            icon={Clock}
            label={t('Perkiraan reda')}
            value={reda ? `± ${jam(reda.waktu)}` : '-'}
            note={top && !sedangHujan.length ? t('tidak sedang hujan') : ''}
          />
          <Stat
            icon={AlertTriangle}
            label={t('Risiko genangan 12 jam')}
            value={puncak ? RISIKO[puncak.hujan] : '-'}
            note={puncak ? t('puncak: {cuaca}', { cuaca: puncak.cuaca }) : ''}
            tone="siaga"
          />
        </div>

        <div className="split">
          <section className="panel panel-flush" aria-labelledby="judul-radar">
            <h2 id="judul-radar" className="sr-only">
              {t('Peta prakiraan hujan')}
            </h2>
            <div className="rain-map">
              <BaseMap petaAsli zoom={14} className="rain-canvas" label={t('Peta prakiraan hujan')}>
                {data.map((k) => {
                  const kat = k.slot[langkah]?.hujan ?? 'berawan'
                  if (kat === 'berawan') return null
                  return (
                    <Circle
                      key={`${k.id}-${kat}`}
                      center={k.center}
                      radius={k.radius}
                      pathOptions={{ stroke: false, fillColor: RAIN_COLOR[kat], fillOpacity: 0.45 }}
                    >
                      <Tooltip direction="top" permanent={kat !== 'ringan'}>
                        {k.nama} · {k.slot[langkah].cuaca}
                      </Tooltip>
                    </Circle>
                  )
                })}
                {titik && <TitikSaya posisi={titik} />}
                <SaatDigeser onGeser={() => setDigeser(true)} />
                <FlyTo target={digeser ? null : titik} zoom={14} />
              </BaseMap>
              <div className="map-legend rain-legend">
                {Object.keys(RAIN_COLOR).map((k) => (
                  <span key={k}>
                    <i className="legend-dot" style={{ background: RAIN_COLOR[k] }} />
                    {HUJAN[k].label}
                  </span>
                ))}
              </div>
              <div className="timebar">
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => setPlaying((p) => !p)}
                  aria-label={playing ? t('Jeda animasi prakiraan') : t('Putar animasi prakiraan')}
                >
                  {playing ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
                </button>
                <label className="sr-only" htmlFor="waktu-radar">
                  {t('Waktu prakiraan')}
                </label>
                <input
                  id="waktu-radar"
                  type="range"
                  min="0"
                  max={LANGKAH_WAKTU - 1}
                  value={langkah}
                  onChange={(e) => setLangkah(Number(e.target.value))}
                  aria-valuetext={waktuPilih}
                />
                <span className="timebar-label tabular">{waktuPilih}</span>
                <a className="timebar-sumber" href="https://www.openstreetmap.org/copyright">
                  © OpenStreetMap
                </a>
              </div>
              {info && (
                <p className="rain-info" role="status">
                  {info}
                </p>
              )}
            </div>
          </section>

          <section className="panel" aria-labelledby="judul-sekarang">
            <h2 id="judul-sekarang" className="panel-title">
              {t('Kondisi per kelurahan')}
            </h2>
            <DataState status={status} data={kini} empty={t('Tidak ada data hujan untuk saat ini.')}>
              {() => (
                <ul className="rows">
                  {daftar.map((k) => (
                    <li key={k.id} className="row">
                      <span className="row-icon">
                        {k.hujan === 'berawan' ? (
                          <Cloud size={18} aria-hidden="true" />
                        ) : (
                          <CloudRain size={18} aria-hidden="true" />
                        )}
                      </span>
                      <div className="row-main">
                        <p className="row-title">
                          {k.nama}
                          {k.id === terdekatId && (
                            <span className="nearby-tag">{t('Terdekat denganmu')}</span>
                          )}
                        </p>
                        <p className="row-sub tabular">
                          {k.cuaca} · {k.suhu}°C
                        </p>
                      </div>
                      <Badge status={BADGE_TONE[k.hujan]}>{HUJAN[k.hujan].label}</Badge>
                    </li>
                  ))}
                </ul>
              )}
            </DataState>
            <Link to="/ramalan" className="link-btn panel-link">
              {t('Lihat ramalan hujan')} <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </section>
        </div>

        <ul className="tips">
          <li className="tip">
            <Umbrella size={20} aria-hidden="true" />
            <div>
              <h3>{t('Hindari underpass dan jalan rendah')}</h3>
              <p className="muted">{t('Air cepat menggenang saat hujan lebat.')}</p>
            </div>
          </li>
          <li className="tip">
            <CloudRain size={20} aria-hidden="true" />
            <div>
              <h3>{t('Cek sebelum berangkat')}</h3>
              <p className="muted">{t('Lihat apakah ada peringatan resmi untuk Cimanggis.')}</p>
              <Link to="/info-resmi" className="link-btn">
                {t('Lihat peringatan resmi')}
              </Link>
            </div>
          </li>
          <li className="tip">
            <Megaphone size={20} aria-hidden="true" />
            <div>
              <h3>{t('Laporkan kondisi sekitar')}</h3>
              <p className="muted">{t('Bantu warga lain dengan foto dan ketinggian air.')}</p>
              <button type="button" className="link-btn" onClick={openReport}>
                {t('Isi laporan')}
              </button>
            </div>
          </li>
        </ul>
        <p className="demo-note">
          {t(
            'Sumber data: BMKG (Badan Meteorologi, Klimatologi, dan Geofisika). Ini prakiraan, bukan pengukuran hujan langsung.',
          )}
        </p>
      </div>
    </>
  )
}
