import { Link, useOutletContext } from 'react-router-dom'
import { Zap, Layers, ShieldCheck, Camera, Users, Map, Megaphone } from 'lucide-react'
import { PageHero } from '../components/ui'
import { muatJumlahLaporan } from '../lib/laporan'
import { t } from '../lib/bahasa'
import { useData } from '../lib/useData'

const NILAI = [
  { icon: Zap, judul: t('Cepat'), isi: t('Laporan tampil di peta segera setelah dikirim.') },
  {
    icon: Layers,
    judul: t('Terstruktur'),
    isi: t('Kategori ketinggian air dan status jalan membuat data mudah dibandingkan.'),
  },
  {
    icon: ShieldCheck,
    judul: t('Terpercaya'),
    isi: t('Konfirmasi antarwarga ditambah data resmi pemerintah bila tersedia.'),
  },
]

const VERIFIKASI = [
  {
    icon: Megaphone,
    judul: t('Warga melapor'),
    isi: t('Foto, lokasi, dan ketinggian air dari tempat kejadian.'),
  },
  {
    icon: Camera,
    judul: t('Foto diperiksa otomatis'),
    isi: t('Dicek apakah pernah dipakai di laporan lain dan apakah terlihat buatan AI.'),
  },
  {
    icon: Users,
    judul: t('Dibenarkan warga'),
    isi: t('Minimal 3 warga dari jaringan berbeda menekan "Masih banjir".'),
  },
  {
    icon: Map,
    judul: t('Status wilayah diperbarui'),
    isi: t('Warna di peta mengikuti ketinggian air yang dilaporkan.'),
  },
]

const MITRA = [
  'BPBD Kota Depok',
  t('Kelurahan Tugu'),
  t('Karang Taruna'),
  'Komunitas Peduli Ciliwung',
  t('Relawan Siaga Bencana'),
]

export default function Tentang() {
  const { openReport } = useOutletContext()
  const { data: jumlah } = useData(muatJumlahLaporan)
  return (
    <>
      <PageHero
        title={t('Dari warga, untuk warga')}
        lead={t(
          'BanjirDekat adalah peta informasi banjir berbasis laporan masyarakat. Dibuat supaya lingkungan lebih siap saat hujan deras.',
        )}
      />
      <div className="container page-body">
        <div className="split">
          <section className="panel mission" aria-labelledby="judul-misi">
            <p className="label">{t('Misi kami')}</p>
            <h2 id="judul-misi">
              {t(
                'Membuat informasi banjir mudah, cepat, dan bisa dipercaya, langsung dari orang yang paling dekat dengan lokasinya',
              )}
            </h2>
            <p className="muted">
              {t(
                'Saat banjir, warga butuh tahu tempat yang banjir, kondisi jalan, dan wilayah yang masih aman. Informasi itu sering tersebar di grup chat dan sulit dipastikan. BanjirDekat merapikannya menjadi laporan terstruktur di satu peta.',
              )}
            </p>
          </section>
          <dl className="facts">
            <div>
              <dt>{t('laporan warga masuk')}</dt>
              <dd className="tabular">{jumlah.total ?? '-'}</dd>
            </div>
            <div>
              <dt>{t('laporan dibenarkan warga')}</dt>
              <dd className="tabular">{jumlah.terverifikasi ?? '-'}</dd>
            </div>
            <div>
              <dt>{t('kelurahan dengan prakiraan hujan BMKG')}</dt>
              <dd className="tabular">6</dd>
            </div>
          </dl>
        </div>

        <section className="about-block" aria-labelledby="judul-nilai">
          <p className="label">{t('Nilai kami')}</p>
          <h2 id="judul-nilai" className="h-section">
            {t('Cepat, terstruktur, terpercaya')}
          </h2>
          <ul className="values">
            {NILAI.map(({ icon: Icon, judul, isi }) => (
              <li key={judul}>
                <Icon size={22} aria-hidden="true" />
                <h3>{judul}</h3>
                <p className="muted">{isi}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="about-block" aria-labelledby="judul-verifikasi">
          <p className="label">{t('Verifikasi data')}</p>
          <h2 id="judul-verifikasi" className="h-section">
            {t('Bagaimana laporan diverifikasi?')}
          </h2>
          <p className="muted">
            {t(
              'Empat tahap dari laporan sampai warna di peta berubah. Sebelum dibenarkan, laporan paling tinggi menaikkan status ke Waspada.',
            )}
          </p>
          <ol className="verify">
            {VERIFIKASI.map(({ icon: Icon, judul, isi }, i) => (
              <li key={judul}>
                <span className="verify-icon">
                  <Icon size={20} aria-hidden="true" />
                </span>
                <span className="verify-num tabular">{String(i + 1).padStart(2, '0')}</span>
                <h3>{judul}</h3>
                <p className="muted">{isi}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="panel partners" aria-labelledby="judul-mitra">
          <h2 id="judul-mitra" className="partners-title">
            {t('Mitra dan kolaborator')} <span className="muted">{t('(rencana, belum resmi)')}</span>
          </h2>
          <ul className="chips">
            {MITRA.map((m) => (
              <li key={m} className="partner">
                {m}
              </li>
            ))}
          </ul>
        </section>

        <p className="tentang-bantuan">
          {t('Masih ada pertanyaan?')} <Link to="/bantuan">{t('Lihat cara melapor dan tanya jawab')}</Link>
        </p>

        <div className="cta-band">
          <div>
            <h2>{t('Jadi pelapor sukarela hari ini')}</h2>
            <p>{t('Satu laporanmu bisa membantu tetangga memilih jalan yang aman.')}</p>
          </div>
          <div className="cta-actions">
            <Link to="/masuk" className="btn btn-on-dark">
              {t('Daftar jadi pelapor')}
            </Link>
            <button type="button" className="btn btn-alert" onClick={openReport}>
              <Megaphone size={18} aria-hidden="true" /> {t('Lapor banjir')}
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
