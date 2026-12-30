import { useCallback } from 'react'
import { Link, useNavigate, useOutletContext, useParams } from 'react-router-dom'
import { Marker } from 'react-leaflet'
import {
  ChevronLeft,
  MapPin,
  Bell,
  BellRing,
  MessageCircle,
  Megaphone,
  Droplet,
  TrendingUp,
  Users,
  Route,
  ShieldCheck,
  Phone,
  ExternalLink,
} from 'lucide-react'
import DaftarJalan from '../../components/DaftarJalan'
import { BaseMap } from '../../components/FloodMap'
import { Badge, DataState, Foto, Stat } from '../../components/ui'
import { KONTAK, LEVELS } from '../../data/konstanta'
import { useAkun } from '../../lib/auth'
import { bandingkan, jalanTerdampak, layak, terparah } from '../../lib/hitung'
import { cekPantauan, muatInfoResmi, muatLokasi, ubahPantauan } from '../../lib/laporan'
import { pinIcon } from '../../lib/pin'
import { useData } from '../../lib/useData'
import { useTanda } from '../../lib/useTanda'
import { tautanWa } from '../../lib/wa'
import { tanggalJam } from '../../lib/waktu'
import GrafikKetinggian from './GrafikKetinggian'
import Linimasa from './Linimasa'
import TarikLaporan from './TarikLaporan'
import { t } from '../../lib/bahasa'

const JAM = 3600e3

export default function Detail() {
  const { id } = useParams()
  const { status, data } = useData(useCallback(() => muatLokasi(id), [id]))

  if (status === 'ready' && !data?.laporan) {
    return (
      <section className="container section narrow">
        <h1>{t('Lokasi tidak ditemukan')}</h1>
        <p className="muted">{t('Laporan ini mungkin sudah dihapus atau alamatnya salah.')}</p>
        <Link to="/peta" className="btn btn-primary">
          {t('Kembali ke peta')}
        </Link>
      </section>
    )
  }
  return (
    <div className="container detail">
      <DataState status={status} data={[data]} rows={5}>
        {() => <Lokasi {...data} />}
      </DataState>
    </div>
  )
}

function Lokasi({ laporan: r, sekitar }) {
  const { openReport } = useOutletContext()
  const navigate = useNavigate()
  const akun = useAkun()
  const pantau = useTanda(cekPantauan, ubahPantauan, r.id)
  const info = useData(muatInfoResmi)

  // Kondisi terkini diambil dari laporan yang tidak diragukan, kecuali memang tidak ada yang lain.
  const acuan = layak(sekitar).length ? layak(sekitar) : sekitar
  const kini = acuan[0]
  // Diambil yang tertinggi, supaya satu laporan baru yang salah tidak membuat lokasi banjir terlihat aman.
  const level = LEVELS[terparah(acuan.filter((l) => kini.waktu - l.waktu < 3 * JAM)).ketinggian]
  const tren = bandingkan(kini, acuan[1])
  const jalan = jalanTerdampak(sekitar)
  const ditutup = jalan.filter((j) => j.jalan === 'tidak_bisa').length
  const totalKonfirmasi = sekitar.reduce((s, l) => s + l.konfirmasi, 0)
  const foto = sekitar.flatMap((l) => l.foto).slice(1, 3)
  const berVideo = acuan.find((l) => l.video)
  const kelurahan = r.kelurahan ?? t('Luar Cimanggis')

  return (
    <>
      <nav className="crumbs" aria-label={t('Lokasi halaman')}>
        <Link to="/peta">
          <ChevronLeft size={16} aria-hidden="true" /> {t('Kembali ke peta')}
        </Link>
        <span aria-hidden="true">/</span>
        <span>Kec. Cimanggis</span>
        <span aria-hidden="true">/</span>
        <span>{kelurahan}</span>
      </nav>

      <header className="detail-head">
        <div>
          <div className="detail-title">
            <h1>{r.alamat}</h1>
            <Badge status={level.status} />
          </div>
          <p className="muted detail-addr">
            <MapPin size={16} aria-hidden="true" /> {r.alamat}, {kelurahan}, Kec. Cimanggis, Kota Depok
          </p>
        </div>
        <div className="detail-actions">
          <button
            type="button"
            className="btn btn-quiet"
            aria-pressed={pantau.nilai === true}
            disabled={pantau.sibuk}
            onClick={() =>
              akun
                ? pantau.pilih(true)
                : navigate('/masuk', {
                    state: {
                      kembali: `/lokasi/${r.id}`,
                      pesan: t('Masuk atau daftar dulu untuk memantau lokasi ini.'),
                    },
                  })
            }
          >
            {pantau.nilai ? <BellRing size={18} aria-hidden="true" /> : <Bell size={18} aria-hidden="true" />}
            {pantau.nilai ? t('Dipantau') : t('Pantau lokasi')}
          </button>
          <a className="btn btn-wa" href={tautanWa(r)} target="_blank" rel="noreferrer">
            <MessageCircle size={18} aria-hidden="true" /> {t('Kirim ke WA')}
          </a>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => openReport({ lokasi: [r.lat, r.lng], alamat: r.alamat })}
          >
            <Megaphone size={18} aria-hidden="true" /> {t('Laporkan keadaan sekarang')}
          </button>
          <span className="share-msg" role="status">
            {pantau.pesan}
          </span>
        </div>
      </header>

      <div className={`gallery gallery-${foto.length}`}>
        <figure className="gallery-main">
          <Foto src={kini.foto[0]} label={t('Foto terbaru {alamat}', { alamat: kini.alamat })} />
          <figcaption>{t('Foto terbaru · {waktu}', { waktu: tanggalJam(kini.waktu) })}</figcaption>
        </figure>
        {foto.map((src) => (
          <Foto key={src} src={src} className="gallery-side" />
        ))}
      </div>

      <div className="stats">
        <Stat
          icon={Droplet}
          label={t('Tertinggi 3 jam terakhir')}
          value={level.range}
          note={level.label}
          tone="blue"
        />
        <Stat icon={TrendingUp} label={t('Air naik atau turun')} {...tren} />
        <Stat
          icon={Users}
          label={t('Laporan di sekitar sini')}
          value={sekitar.length}
          note={t('{n} kali dibenarkan', { n: totalKonfirmasi })}
        />
        <Stat
          icon={Route}
          label={t('Jalan kena banjir')}
          value={t('{n} titik', { n: jalan.length })}
          note={t('{n} ditutup total', { n: ditutup })}
          tone="siaga"
        />
      </div>

      <div className="split detail-split">
        <div className="stack">
          {berVideo && (
            <section className="panel" aria-labelledby="judul-video">
              <h2 id="judul-video" className="panel-title">
                {t('Video dari warga')}
              </h2>
              {/* preload none: video baru diunduh saat ditekan, supaya hemat kuota. */}
              <video
                className="detail-video"
                src={berVideo.video}
                poster={berVideo.foto[0]}
                preload="none"
                controls
                playsInline
              />
              <p className="hint">
                {t('Direkam {waktu}. Video tidak diperiksa detektor AI.', {
                  waktu: tanggalJam(berVideo.waktu),
                })}
              </p>
            </section>
          )}
          <GrafikKetinggian sekitar={acuan} />
          <Linimasa laporan={sekitar} />
          <TarikLaporan id={r.id} />
        </div>

        <div className="stack">
          <section className="panel detail-map" aria-label={t('Lokasi di peta')}>
            <BaseMap
              center={[r.lat, r.lng]}
              zoom={15}
              className="detail-map-canvas"
              label={t('Peta lokasi {alamat}', { alamat: r.alamat })}
            >
              <Marker position={[r.lat, r.lng]} icon={pinIcon(level.status)} title={r.alamat} />
            </BaseMap>
            <div className="detail-map-foot">
              <span className="muted tabular">
                {r.lat.toFixed(4)}, {r.lng.toFixed(4)}
              </span>
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${r.lat},${r.lng}`}
                target="_blank"
                rel="noreferrer"
              >
                {t('Buka rute di Google Maps')} <ExternalLink size={14} aria-hidden="true" />
              </a>
            </div>
          </section>

          <section className="panel" aria-labelledby="judul-jalan">
            <h2 id="judul-jalan" className="panel-title">
              {t('Jalan yang kena banjir')}
            </h2>
            {jalan.length === 0 && (
              <p className="muted">{t('Belum ada laporan jalan tergenang di sekitar sini.')}</p>
            )}
            <DaftarJalan laporan={jalan} />
          </section>

          <section className="panel panel-dark" aria-labelledby="judul-resmi">
            <h2 id="judul-resmi" className="panel-title">
              <ShieldCheck size={20} aria-hidden="true" /> {t('Info resmi pemerintah')}
            </h2>
            {info.data.length === 0 && <p>{t('Belum ada info resmi.')}</p>}
            <ul className="dark-list">
              {info.data.slice(0, 2).map((i) => (
                <li key={i.id}>
                  <p className="dark-list-meta">
                    {i.sumber} · {tanggalJam(i.waktu)}
                  </p>
                  <p>{i.isi}</p>
                </li>
              ))}
            </ul>
            <Link to="/info-resmi" className="dark-link">
              {t('Semua info resmi')}
            </Link>
          </section>

          <section className="panel" aria-labelledby="judul-kontak">
            <h2 id="judul-kontak" className="panel-title">
              {t('Kontak darurat')}
            </h2>
            <ul className="contacts">
              {KONTAK.map((k) => (
                <li key={k.nama}>
                  <Phone size={18} aria-hidden="true" />
                  <div>
                    <p className="muted">{k.nama}</p>
                    <a href={`tel:${k.nomor}`} className="contact-num tabular">
                      {k.nomor}
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </>
  )
}
