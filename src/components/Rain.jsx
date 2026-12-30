// Hujan di latar hero. Tiap lapis adalah satu gambar tetes berulang yang bergerak utuh, bukan puluhan
// tetes yang dianimasikan sendiri-sendiri, supaya tetap ringan di HP. Lapis ganjil lebih jauh dan pelan.
// `terang`: untuk halaman berlatar terang, hujannya di belakang isi dan memudar ke bawah.
export default function Rain({ lapis = 3, terang = false }) {
  return (
    <div className={`rain ${terang ? 'rain-terang' : ''}`} aria-hidden="true">
      {Array.from({ length: lapis }, (_, i) => (
        <i
          key={i}
          style={{
            '--x': `${i * 230}px`,
            '--s': `${(i % 2 ? 1.3 : 0.8) + i * 0.07}s`,
            '--o': i % 2 ? 0.22 : 0.42,
          }}
        />
      ))}
    </div>
  )
}
