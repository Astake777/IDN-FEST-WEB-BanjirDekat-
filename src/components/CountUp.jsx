import { useLayoutEffect, useRef } from 'react'
import { reduceMotion } from '../lib/gerak'

// Angka bulat yang menghitung naik saat terlihat. Teks non-angka ditampilkan apa adanya.
export default function CountUp({ value, duration = 1100 }) {
  const ref = useRef(null)
  const match = /^([+-]?)(\d+)(\D*)$/.exec(String(value))

  useLayoutEffect(() => {
    const el = ref.current
    if (!el || !match || reduceMotion()) return
    const [, sign, num, rest = ''] = match
    const target = Number(num)
    el.textContent = `${sign}0${rest}`
    let raf
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      const t0 = performance.now()
      const tick = (t) => {
        const p = Math.min(1, (t - t0) / duration)
        el.textContent = `${sign}${Math.round(target * (1 - (1 - p) ** 3))}${rest}`
        if (p < 1) raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
    })
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
      el.textContent = String(value)
    }
  }, [value, duration]) // eslint-disable-line react-hooks/exhaustive-deps

  return <span ref={ref}>{value}</span>
}
