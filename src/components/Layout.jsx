import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { Megaphone, Menu, X } from 'lucide-react'
import { useRevealOnScroll } from '../lib/gerak'
import { useAkun } from '../lib/auth'
import { t } from '../lib/bahasa'
import Rain from './Rain'
import Footer from './layout/Footer'
import Logo from './layout/Logo'
import PilihBahasa from './layout/PilihBahasa'
import { NAV, halamanIni } from './layout/navigasi'

const muatForm = () => import('./lapor/ReportModal')
const ReportModal = lazy(muatForm)

function Navbar({ tone, pathname, akun, open, onToggle, onTutup, onReport }) {
  const tombol = useRef(null)

  // Esc menutup menu dan mengembalikan fokus ke tombol menu.
  useEffect(() => {
    if (!open) return
    const esc = (e) => {
      if (e.key !== 'Escape') return
      onTutup()
      tombol.current?.focus()
    }
    addEventListener('keydown', esc)
    return () => removeEventListener('keydown', esc)
  }, [open, onTutup])

  return (
    <div className={`nav nav-${tone}`}>
      <div className="nav-inner">
        <Logo gelap={tone !== 'light'} />
        <div
          id="menu-utama"
          className={`menu-panel ${open ? 'is-open' : ''}`}
          onClick={(e) => e.target.closest('a') && onTutup()}
        >
          <nav className="nav-links" aria-label={t('Menu utama')}>
            {NAV.map((n) => {
              const Ikon = n.icon
              return (
                <Link key={n.to} to={n.to} aria-current={halamanIni(n, pathname)}>
                  <Ikon size={20} aria-hidden="true" />
                  {n.label}
                </Link>
              )
            })}
          </nav>
          <div className="menu-bawah">
            <PilihBahasa penuh />
            {akun ? (
              <Link to="/masuk" className="btn btn-primary btn-lg menu-akun">
                {t('Akun')}
              </Link>
            ) : (
              <div className="menu-masuk">
                <Link to="/masuk" className="btn btn-primary btn-lg">
                  {t('Masuk')}
                </Link>
                <Link to="/masuk?mode=daftar" className="btn btn-quiet btn-lg">
                  {t('Daftar')}
                </Link>
              </div>
            )}
          </div>
        </div>
        <div className="nav-actions">
          <PilihBahasa />
          <Link to="/masuk" className="nav-login">
            {akun ? t('Akun') : t('Masuk')}
          </Link>
          <button type="button" className="btn btn-primary btn-sm nav-lapor" onClick={() => onReport()}>
            <Megaphone size={16} aria-hidden="true" /> {t('Lapor banjir')}
          </button>
          <button
            ref={tombol}
            type="button"
            className="nav-toggle"
            aria-expanded={open}
            aria-controls="menu-utama"
            aria-label={open ? t('Tutup menu') : t('Buka menu')}
            onClick={onToggle}
          >
            {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>
      </div>
    </div>
  )
}

// Bilah bawah khusus HP: empat tujuan utama dan tombol lapor di tengah.
function TabBar({ pathname, onTutup, onReport }) {
  const tab = NAV.filter((n) => n.tab)
  const tautan = (n) => {
    const Ikon = n.icon
    return (
      <Link key={n.to} to={n.to} aria-current={halamanIni(n, pathname)}>
        <Ikon size={22} aria-hidden="true" /> {n.singkat ?? n.label}
      </Link>
    )
  }
  return (
    <nav className="tabbar" aria-label={t('Menu cepat')} onClick={(e) => e.target.closest('a') && onTutup()}>
      {tab.slice(0, 2).map(tautan)}
      <button type="button" onClick={() => onReport()}>
        <span className="tabbar-lapor">
          <Megaphone size={22} aria-hidden="true" />
        </span>{' '}
        {t('Lapor')}
      </button>
      {tab.slice(2).map(tautan)}
    </nav>
  )
}

const APP_PAGES = ['/peta', '/lokasi', '/masuk']

export default function Layout() {
  // null = form tertutup. Isinya nilai awal form, misalnya saat memperbarui satu lokasi.
  const [lapor, setLapor] = useState(null)
  const openReport = (awal) => setLapor({ lokasi: awal?.lokasi ?? null, alamat: awal?.alamat ?? '' })
  const { pathname } = useLocation()
  // Menu menyimpan halaman tempat ia dibuka, jadi pindah halaman otomatis menutupnya.
  const [menuDi, setMenuDi] = useState(null)
  const menuBuka = menuDi === pathname
  const tutupMenu = () => setMenuDi(null)
  const akun = useAkun()
  const isApp = APP_PAGES.some((p) => pathname.startsWith(p))
  const tone = isApp ? 'light' : pathname.startsWith('/kemarau') ? 'warm' : 'water'

  // Sebelum layar digambar, supaya transisi halaman dimulai dari atas.
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])
  useRevealOnScroll(pathname)

  // Menu HP tidak boleh tersisa terbuka saat layar melebar ke tampilan desktop.
  useEffect(() => {
    const desktop = matchMedia('(min-width: 1181px)')
    const cek = () => desktop.matches && tutupMenu()
    desktop.addEventListener('change', cek)
    return () => desktop.removeEventListener('change', cek)
  }, [])

  // Form lapor diunduh diam-diam setelah halaman tampil, supaya tetap terbuka saat sinyal memburuk.
  useEffect(() => {
    const timer = setTimeout(() => muatForm().catch(() => {}), 3000)
    return () => clearTimeout(timer)
  }, [])

  return (
    <>
      <a href="#konten" className="skip-link">
        {t('Langsung ke konten')}
      </a>
      <Navbar
        tone={tone}
        pathname={pathname}
        akun={akun}
        open={menuBuka}
        onToggle={() => setMenuDi(menuBuka ? null : pathname)}
        onTutup={tutupMenu}
        onReport={openReport}
      />
      <main id="konten" className={isApp ? 'main-app' : ''} inert={menuBuka}>
        {isApp && pathname !== '/peta' && <Rain lapis={2} terang />}
        <Suspense
          fallback={
            <div className="halaman-muat" role="status">
              <span className="sr-only">{t('Memuat halaman')}</span>
            </div>
          }
        >
          <Outlet context={{ openReport }} />
        </Suspense>
      </main>
      {pathname !== '/peta' && <Footer onReport={openReport} />}
      <TabBar pathname={pathname} onTutup={tutupMenu} onReport={openReport} />
      {lapor && (
        <Suspense>
          <ReportModal awal={lapor} onClose={() => setLapor(null)} />
        </Suspense>
      )}
    </>
  )
}
