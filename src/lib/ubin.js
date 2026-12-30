import L from 'leaflet'

export const URL_UBIN = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
const AIR = [150, 200, 235]
const POHON = [217, 234, 222]
const JALAN_BESAR = [203, 214, 229]

const batas = (n) => Math.min(1, Math.max(0, n))

// Mengubah satu piksel peta OpenStreetMap: sungai dan danau tetap biru, bangunan memudar,
// dan jalan besar menjadi abu-abu kebiruan supaya warna status banjir yang paling menonjol.
export function warnaiPiksel(r, g, b) {
  const gelap = 255 - (0.3 * r + 0.59 * g + 0.11 * b)
  const v = 255 - (gelap < 90 ? gelap * 0.36 : 32 + (gelap - 90) * 1.05)
  const [warna, kuat] =
    b - r > 16 && g > r
      ? [AIR, batas((b - r - 10) / 30)]
      : g - Math.max(r, b) > 8
        ? [POHON, batas((g - Math.max(r, b)) / 20)]
        : [JALAN_BESAR, batas((r - b - 30) / 50)]
  // Tulisan yang gelap tidak ikut diwarnai.
  const k = gelap < 130 ? kuat : 0
  return [v - 3, v, v + 4].map((n, i) => n + (warna[i] - n) * k)
}

function warnaiUbin(ctx, sisi) {
  const gambar = ctx.getImageData(0, 0, sisi, sisi)
  const d = gambar.data
  for (let i = 0; i < d.length; i += 4) {
    const [r, g, b] = warnaiPiksel(d[i], d[i + 1], d[i + 2])
    d[i] = r
    d[i + 1] = g
    d[i + 2] = b
  }
  ctx.putImageData(gambar, 0, 0)
}

// Diwarnai sekali saat petak dimuat, jadi tidak ada filter yang dihitung ulang setiap peta digeser.
export const UbinTenang = L.GridLayer.extend({
  options: {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  },
  createTile(coords, selesai) {
    const sisi = this.getTileSize().x
    const kanvas = document.createElement('canvas')
    kanvas.width = kanvas.height = sisi
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      const ctx = kanvas.getContext('2d', { willReadFrequently: true })
      ctx.drawImage(img, 0, 0, sisi, sisi)
      warnaiUbin(ctx, sisi)
      selesai(null, kanvas)
    }
    img.onerror = () => selesai(new Error('Petak peta gagal dimuat'), kanvas)
    img.src = L.Util.template(URL_UBIN, coords)
    return kanvas
  },
})
