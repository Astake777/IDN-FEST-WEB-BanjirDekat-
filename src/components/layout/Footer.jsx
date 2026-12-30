import { Link } from 'react-router-dom'
import { Megaphone, Phone } from 'lucide-react'
import WaterLine from '../WaterLine'
import { t } from '../../lib/bahasa'
import Logo from './Logo'

const FOOTER = [
  {
    judul: t('Produk'),
    links: [
      ['/peta', t('Peta Banjir')],
      ['/riwayat', t('Riwayat kejadian')],
      ['/masuk?mode=daftar', t('Daftar jadi pelapor')],
    ],
  },
  {
    judul: t('Informasi'),
    links: [
      ['/info-resmi', t('Info Resmi')],
      ['/hujan', t('Hujan sekarang')],
      ['/ramalan', t('Ramalan Hujan')],
      ['/kemarau', t('Info Kemarau')],
    ],
  },
  {
    judul: t('Tentang'),
    links: [
      ['/bantuan', t('Cara melapor dan tanya jawab')],
      ['/tentang', t('Tentang BanjirDekat')],
      ['/masuk', t('Masuk')],
    ],
  },
]

export default function Footer({ onReport }) {
  return (
    <footer className="footer">
      <WaterLine className="footer-air" />
      <div className="container footer-inner">
        <div className="footer-brand">
          <Logo />
          <p className="footer-text">
            {t('Peta banjir dari laporan warga. Dimulai dari Kec. Cimanggis, Depok.')}
          </p>
          <button type="button" className="btn btn-alert" onClick={onReport}>
            <Megaphone size={18} aria-hidden="true" /> {t('Lapor banjir')}
          </button>
        </div>
        <a href="tel:112" className="footer-darurat">
          <span className="footer-darurat-ikon">
            <Phone size={22} aria-hidden="true" />
          </span>
          <span>
            <span className="footer-darurat-judul">{t('Darurat: 112')}</span>
            <span className="footer-darurat-sub">{t('Nomor panggilan darurat nasional')}</span>
          </span>
        </a>
        <div className="footer-links">
          {FOOTER.map((col) => (
            <nav key={col.judul} aria-label={col.judul} className="footer-col">
              <p className="footer-title">{col.judul}</p>
              <ul>
                {col.links.map(([to, label]) => (
                  <li key={label}>
                    <Link to={to}>{label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© 2026 BanjirDekat</span>
      </div>
    </footer>
  )
}
