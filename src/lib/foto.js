const SISI_MAKS = 1600 // tetap tajam saat diperbesar di HP
const MUTU = 0.85
// Penanda yang ditulis pembuat gambar AI di dalam file (standar IPTC/C2PA, Stable Diffusion, ComfyUI).
const TANDA_AI = /trainedAlgorithmicMedia|Steps: \d+, Sampler|"class_type"|Midjourney|DALL.E|Stable Diffusion/

const galat = (code) => Object.assign(new Error(code), { code })

// Foto buram, gelap, atau kecil tetap diterima. Yang ditolak hanya file yang tidak bisa dibuka sebagai gambar.
async function bacaGambar(file) {
  try {
    return await createImageBitmap(file, { imageOrientation: 'from-image' })
  } catch {
    // Browser HP lama belum mendukung cara di atas, jadi coba lewat elemen <img>.
    const url = URL.createObjectURL(file)
    const img = new Image()
    try {
      await new Promise((ok, gagal) => {
        img.onload = ok
        img.onerror = gagal
        img.src = url
      })
      return img
    } catch {
      throw galat('foto_rusak')
    } finally {
      URL.revokeObjectURL(url)
    }
  }
}

// Gambar ulang foto di canvas. Hanya pikselnya yang ikut, jadi data EXIF
// (lokasi GPS, jenis HP) hilang sebelum foto masuk ke bucket publik.
// Penanda AI harus dibaca dari file asli, karena ikut hilang di sini.
export async function siapkanFoto(file) {
  if (TANDA_AI.test(new TextDecoder('latin1').decode(await file.arrayBuffer()))) throw galat('foto_ai')
  const gambar = await bacaGambar(file)
  const skala = Math.min(1, SISI_MAKS / Math.max(gambar.width, gambar.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(gambar.width * skala))
  canvas.height = Math.max(1, Math.round(gambar.height * skala))
  const ctx = canvas.getContext('2d')
  ctx.imageSmoothingQuality = 'high'
  ctx.fillStyle = '#fff' // JPEG tidak punya transparansi
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(gambar, 0, 0, canvas.width, canvas.height)
  gambar.close?.()
  // Browser yang belum bisa menulis WebP memberi PNG yang besar, jadi diganti JPEG.
  const simpan = (tipe) => new Promise((selesai) => canvas.toBlob(selesai, tipe, MUTU))
  let blob = await simpan('image/webp')
  if (blob?.type !== 'image/webp') blob = await simpan('image/jpeg')
  if (!blob) throw galat('foto_rusak')
  return { blob, hash: sidikFoto(canvas) }
}

// Sidik foto 64 bit (dHash): foto dibagi 9x8 petak, lalu terang tiap petak dibandingkan
// dengan petak di kanannya. Foto yang sama tetap mirip walau ukuran atau kompresinya berubah.
function sidikFoto(sumber) {
  const PETAK = 16 // piksel per petak, dirata-rata supaya hasilnya stabil
  const kecil = document.createElement('canvas')
  kecil.width = 9 * PETAK
  kecil.height = 8 * PETAK
  const ctx = kecil.getContext('2d')
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(sumber, 0, 0, kecil.width, kecil.height)
  const { data } = ctx.getImageData(0, 0, kecil.width, kecil.height)
  const terang = Array(72).fill(0)
  for (let i = 0; i < data.length; i += 4) {
    const x = (i / 4) % kecil.width
    const y = Math.floor(i / 4 / kecil.width)
    terang[Math.floor(y / PETAK) * 9 + Math.floor(x / PETAK)] +=
      data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114
  }
  // Foto gelap atau sangat buram tidak punya ciri yang cukup untuk dibandingkan.
  // Sidiknya dikosongkan supaya tidak salah dituduh mirip dengan foto lain.
  if (Math.max(...terang) - Math.min(...terang) < 25 * PETAK * PETAK) return '0'.repeat(64)
  return terang.map((t, i) => (i % 9 === 8 ? '' : t > terang[i + 1] ? '1' : '0')).join('')
}
