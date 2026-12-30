import { NavLink } from 'react-router-dom'
import { useState } from 'react'
import { AlertTriangle, Check, Inbox, RotateCw } from 'lucide-react'
import { STATUS } from '../data/konstanta'
import { t } from '../lib/bahasa'
import CountUp from './CountUp'
import Rain from './Rain'
import WaterLine from './WaterLine'

export function DataState({ status, data, empty, children, rows = 3 }) {
  if (status === 'loading') {
    return (
      <div className="state" role="status" aria-live="polite">
        <span className="sr-only">{t('Memuat data')}</span>
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="skeleton" />
        ))}
      </div>
    )
  }
  if (status === 'error') {
    return (
      <div className="state state-msg" role="alert">
        <AlertTriangle size={20} aria-hidden="true" />
        <p>{t('Data gagal dimuat. Periksa koneksi internet lalu coba lagi.')}</p>
        <button type="button" className="btn btn-quiet btn-sm" onClick={() => window.location.reload()}>
          <RotateCw size={16} aria-hidden="true" /> {t('Muat ulang')}
        </button>
      </div>
    )
  }
  if (!data || data.length === 0) {
    return (
      <div className="state state-msg">
        <Inbox size={20} aria-hidden="true" />
        <p>{empty}</p>
      </div>
    )
  }
  return children(data)
}

export function Badge({ status, children }) {
  return (
    <span className={`badge badge-${status}`}>
      <span className="dot" aria-hidden="true" />
      {children ?? STATUS[status]?.label}
    </span>
  )
}

export function Stat({ icon: Icon, label, value, note, tone }) {
  return (
    <div className="stat">
      <p className="stat-label">
        {Icon && <Icon size={16} aria-hidden="true" />}
        {label}
      </p>
      <p className="stat-value">
        <CountUp value={value} />
      </p>
      {note && <p className={`stat-note ${tone ? `text-${tone}` : ''}`}>{note}</p>}
    </div>
  )
}

export function PageHero({ title, lead, tone = 'water', rain = 0, air, children }) {
  return (
    <header className={`page-hero page-hero-${tone}`}>
      {rain > 0 && <Rain drops={rain} />}
      <div className="container page-hero-inner">
        <h1>{title}</h1>
        {lead && <p className="lead">{lead}</p>}
        {children}
      </div>
      <WaterLine kondisi={air} />
    </header>
  )
}

const CUACA = [
  ['/hujan', t('Sekarang')],
  ['/ramalan', t('3 hari ke depan')],
  ['/kemarau', t('Kemarau')],
]

export function TabCuaca() {
  return (
    <nav className="tab-cuaca" aria-label={t('Halaman cuaca')}>
      {CUACA.map(([to, label]) => (
        <NavLink key={to} to={to}>
          {label}
        </NavLink>
      ))}
    </nav>
  )
}

// Seberapa bisa dipercaya sebuah laporan. Statusnya dihitung database (kolom status_cek).
export function Keabsahan({ laporan: r }) {
  const n = r.konfirmasi
  const s = r.sanggahan
  const suara = s
    ? t('{n} warga membenarkan, {s} bilang tidak ada banjir', { n, s })
    : t('{n} warga membenarkan', { n })
  const dariTiga = s
    ? t('{n} dari 3 warga membenarkan, {s} bilang tidak ada banjir', { n, s })
    : t('{n} dari 3 warga membenarkan', { n })
  if (r.status_cek === 'terverifikasi') {
    return (
      <p className="cek cek-ok">
        <Check size={14} aria-hidden="true" /> {n < 3 ? t('Dipastikan petugas') : suara}
      </p>
    )
  }
  if (r.status_cek === 'diragukan') {
    const alasan = [
      s >= 3 && t('dibantah warga'),
      r.foto_ulang && t('foto atau video mirip dengan laporan lain'),
      r.ai_skor >= 0.8 && t('foto seperti buatan komputer (AI)'),
    ]
      .filter(Boolean)
      .join(', ')
    return (
      <p className="cek cek-ragu">
        <AlertTriangle size={14} aria-hidden="true" />{' '}
        <span>
          <strong>{t('Diragukan')}:</strong> {alasan}. {suara}.
        </span>
      </p>
    )
  }
  return (
    <p className="cek">
      {n < 3 ? dariTiga : suara}
      {r.ai_skor === null && ` · ${t('foto belum diperiksa')}`}
    </p>
  )
}

// Foto laporan warga. Tanpa `src` (atau gagal dimuat) tampil ilustrasi rumah tergenang.
export function Foto({ src, className = '', label = t('Foto laporan warga') }) {
  const [gagal, setGagal] = useState(false)
  if (src && !gagal)
    return (
      <img
        src={src}
        alt={label}
        className={`photo ${className}`}
        loading="lazy"
        onError={() => setGagal(true)}
      />
    )
  return (
    <div className={`photo ${className}`} role="img" aria-label={t('Foto tidak tersedia')}>
      <svg viewBox="0 0 320 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="320" height="220" fill="#9FB6CC" />
        <path d="M22 108 72 64l50 44z" fill="#B4553F" />
        <rect x="32" y="106" width="80" height="80" fill="#E8E0D2" />
        <rect x="56" y="122" width="22" height="22" fill="#5F6B7A" />
        <path d="M150 100 210 56h80l20 44z" fill="#8F3A2B" />
        <rect x="162" y="98" width="140" height="90" fill="#DCD3C2" />
        <rect x="190" y="118" width="22" height="22" fill="#5F6B7A" />
        <rect x="240" y="118" width="22" height="22" fill="#5F6B7A" />
        <path d="M0 150c40-8 80-8 120 0s80 8 120 0 80-8 80-8V220H0z" fill="#7A6447" />
        <path d="M0 176c40-8 80-8 120 0s80 8 120 0 80-8 80-8" fill="none" stroke="#A88E68" strokeWidth="3" />
      </svg>
    </div>
  )
}
