// Jumlah beberapa gelombang (Gerstner) dengan aturan air dalam: gelombang panjang berjalan lebih cepat,
// kecepatan sudut = akar(g * k). Polanya tidak pernah berulang persis, seperti air sungguhan.
// Acuan: GPU Gems bab 1, "Effective Water Simulation from Physical Models".
const GELOMBANG = [
  [640, 5, 0],
  [310, 2.6, 1.7],
  [170, 1.3, 4.1],
  [90, 0.5, 2.6],
] // panjang px, tinggi px, fase
const G = 60
const LANCIP = 2.5

// Bentuk permukaan air sebagai atribut `d` untuk <path>. `dasar` = letak rata-rata permukaan, `t` = detik.
export function permukaan(lebar, tinggi, dasar, t, kuat) {
  let d = `M-60 ${tinggi}`
  for (let x = -60; x <= lebar + 60; x += 16) {
    let px = x
    let py = dasar
    for (const [panjang, a, fase] of GELOMBANG) {
      const k = (2 * Math.PI) / panjang
      const sudut = k * x - Math.sqrt(G * k) * t + fase
      px -= LANCIP * kuat * a * Math.sin(sudut)
      py -= kuat * a * Math.cos(sudut)
    }
    d += `L${px.toFixed(1)} ${py.toFixed(1)}`
  }
  return `${d}L${lebar + 60} ${tinggi}z`
}
