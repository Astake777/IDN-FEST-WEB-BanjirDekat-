import { useEffect } from 'react'

export const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Elemen dengan atribut data-reveal muncul (fade + naik sedikit) saat masuk layar.
// Isi .page-body dan .stats ditandai otomatis supaya halaman lain ikut tanpa ubah JSX.
// Penanda "sudah tampil" pakai atribut data-shown, bukan class, supaya tidak tertimpa React.
const AUTO = '.page-body > :not([data-reveal]), .stats > :not([data-reveal])'

export function useRevealOnScroll(key) {
  useEffect(() => {
    const root = document.getElementById('konten')
    if (!root) return
    const show = (el) => el.setAttribute('data-shown', '')
    if (reduceMotion() || !('IntersectionObserver' in window)) {
      root.querySelectorAll('[data-reveal]').forEach(show)
      return
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return
          show(e.target)
          io.unobserve(e.target)
        }),
      { rootMargin: '0px 0px -8% 0px' },
    )
    const scan = () => {
      root.querySelectorAll(AUTO).forEach((el) => {
        el.setAttribute('data-reveal', '')
        el.style.setProperty('--i', [...el.parentElement.children].indexOf(el) % 6)
      })
      root.querySelectorAll('[data-reveal]:not([data-shown])').forEach((el) => io.observe(el))
    }
    scan()
    const mo = new MutationObserver(scan)
    mo.observe(root, { childList: true, subtree: true })
    return () => {
      io.disconnect()
      mo.disconnect()
    }
  }, [key])
}
