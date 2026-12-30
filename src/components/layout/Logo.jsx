import { Link } from 'react-router-dom'
import { t } from '../../lib/bahasa'

// logo-terang: versi untuk latar gelap, bagian biru tuanya dibuat lebih muda.
export default function Logo({ gelap = true }) {
  return (
    <Link to="/" className="logo" aria-label={t('BanjirDekat, ke beranda')}>
      <img src={gelap ? '/logo-terang.webp' : '/logo.webp'} alt="" width="44" height="44" />
      BanjirDekat
    </Link>
  )
}
