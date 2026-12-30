// Ukuran tubuh sebagai pembanding ketinggian air. Ini detail khas BanjirDekat:
// warga tidak perlu mengukur, cukup membandingkan dengan tubuh.
export function Gauge({ fill, status, size = 'md' }) {
  const h = 120
  const water = h * fill
  return (
    <svg className={`gauge gauge-${size}`} viewBox="0 0 80 120" aria-hidden="true">
      <rect width="80" height="120" className="gauge-bg" />
      <g className="gauge-body">
        <circle cx="40" cy="22" r="10" />
        <path d="M28 36h24l3 40h-7l-2 40h-6l-1-36h-2l-1 36h-6l-2-40h-7z" />
      </g>
      <rect y={h - water} width="80" height={water} className={`gauge-water gauge-${status}`} />
      <line x1="0" x2="80" y1={h - water} y2={h - water} className={`gauge-line gauge-${status}`} />
    </svg>
  )
}
