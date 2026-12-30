import { useOutletContext } from 'react-router-dom'
import { Megaphone, Phone } from 'lucide-react'
import { PageHero } from '../../components/ui'
import { t } from '../../lib/bahasa'
import { LANGKAH, TANYA_JAWAB } from './konten'

export default function Bantuan() {
  const { openReport } = useOutletContext()
  return (
    <>
      <PageHero
        title={t('Bantuan')}
        lead={t('Cara melapor banjir dan jawaban untuk yang sering ditanyakan warga.')}
      />
      <div className="container page-body">
        <section aria-labelledby="judul-cara">
          <h2 id="judul-cara" className="h-section">
            {t('Cara melapor')}
          </h2>
          <p className="muted">{t('Tekan tombol Lapor di layar mana saja, lalu ikuti empat langkah ini.')}</p>
          <ol className="panduan">
            {LANGKAH.map(({ gambar, judul, isi }, i) => (
              <li key={judul}>
                <img src={gambar} alt="" width="480" height="959" loading="lazy" />
                <div>
                  <p className="label">{t('Langkah {n}', { n: i + 1 })}</p>
                  <h3>{judul}</h3>
                  <p className="muted">{isi}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="panduan-aksi">
            <button type="button" className="btn btn-primary btn-lg" onClick={openReport}>
              <Megaphone size={18} aria-hidden="true" /> {t('Lapor sekarang')}
            </button>
            <a href="tel:112" className="btn btn-quiet btn-lg">
              <Phone size={18} aria-hidden="true" /> {t('Darurat, telepon 112')}
            </a>
          </div>
        </section>

        <section className="about-block" aria-labelledby="judul-tanya">
          <h2 id="judul-tanya" className="h-section">
            {t('Tanya jawab')}
          </h2>
          <nav className="tanya-topik" aria-label={t('Topik tanya jawab')}>
            {TANYA_JAWAB.map((grup) => (
              <a key={grup.id} href={`#${grup.id}`} className="chip">
                {grup.judul}
              </a>
            ))}
          </nav>
          {TANYA_JAWAB.map((grup) => (
            <section key={grup.id} id={grup.id} className="tanya" aria-labelledby={`judul-${grup.id}`}>
              <h3 id={`judul-${grup.id}`}>{grup.judul}</h3>
              <div className="faq">
                {grup.isi.map(({ q, a }) => (
                  <details key={q}>
                    <summary>{q}</summary>
                    <p>{a}</p>
                  </details>
                ))}
              </div>
            </section>
          ))}
        </section>
      </div>
    </>
  )
}
