// Hujan di latar hero. Tetes yang dekat lebih panjang, cepat, dan jelas daripada yang jauh.
// Posisinya deterministik supaya tidak berubah tiap render.
export default function Rain({ drops = 36 }) {
  return (
    <div className="rain" aria-hidden="true">
      {Array.from({ length: drops }, (_, i) => {
        const dekat = ((i * 29) % 10) / 9
        return (
          <i
            key={i}
            style={{
              '--x': `${(i * 37) % 118}%`,
              '--d': `${((i * 53) % 100) / -50}s`,
              '--s': `${1.7 - dekat * 0.9}s`,
              '--o': 0.1 + dekat * 0.3,
              height: `${36 + dekat * 70}px`,
            }}
          />
        )
      })}
    </div>
  )
}
