import { useEffect, useRef } from 'react'
import { permukaan } from '../lib/air'
import { reduceMotion } from '../lib/gerak'

// Letak permukaan (0 = atas, 1 = bawah) saat mulai dan sesudahnya, dan kuatnya gelombang.
const KONDISI = {
  tenang: { dari: 0.4, ke: 0.4, kuat: 1 },
  hujan: { dari: 0.45, ke: 0.4, kuat: 1.6 },
  naik: { dari: 0.8, ke: 0.4, kuat: 1 },
  surut: { dari: 0.4, ke: 0.68, kuat: 0.6 },
}
const LAMA_PINDAH = 4

export default function WaterLine({ kondisi = 'tenang', className = '' }) {
  const ref = useRef(null)
  useEffect(() => {
    const svg = ref.current
    const [belakang, tengah, depan] = svg.children
    const { dari, ke, kuat } = KONDISI[kondisi]
    const gambar = (t) => {
      const { clientWidth: w, clientHeight: h } = svg
      const p = Math.min(1, t / LAMA_PINDAH)
      const dasar = h * (dari + (ke - dari) * p * p * (3 - 2 * p))
      belakang.setAttribute('d', permukaan(w, h, dasar - h * 0.26, t * 0.7 + 40, kuat))
      tengah.setAttribute('d', permukaan(w, h, dasar - h * 0.13, t * 0.85 + 90, kuat))
      depan.setAttribute('d', permukaan(w, h, dasar, t, kuat))
    }
    gambar(LAMA_PINDAH)
    if (reduceMotion()) return
    let raf
    let lalu = 0
    let t = 0
    const jalan = (kini) => {
      raf = requestAnimationFrame(jalan)
      if (kini - lalu < 32) return // 30 gambar per detik cukup untuk air, dan hemat baterai
      t += Math.min(0.05, (kini - lalu) / 1000) // tidak melompat setelah tab ditinggal
      lalu = kini
      gambar(t)
    }
    // Berhenti menghitung saat tidak terlihat, supaya hemat baterai.
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf)
      if (e.isIntersecting) raf = requestAnimationFrame(jalan)
    })
    io.observe(svg)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [kondisi])
  return (
    <svg ref={ref} className={`waterline ${className}`} aria-hidden="true">
      <path className="wave-back" />
      <path className="wave-mid" />
      <path />
    </svg>
  )
}
