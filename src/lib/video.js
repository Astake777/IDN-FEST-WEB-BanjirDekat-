export const DETIK_MAKS = 15
const SISI_PENDEK = 720
const BITRATE = 2_000_000 // 15 detik menjadi sekitar 4 MB
const UKURAN_MAKS = 5 * 1024 * 1024 // sama dengan batas bucket video-laporan

const galat = (code) => Object.assign(new Error(code), { code })

// Memotong dan mengecilkan video di HP sebelum diunggah. Suaranya ikut, karena keterangan warga ada di situ.
// Metadata dibuang karena bisa berisi lokasi GPS.
export async function siapkanVideo(file, onProgres) {
  // Lumayan besar, jadi baru diunduh saat ada yang memilih video.
  const m = await import('mediabunny')
  const input = new m.Input({ source: new m.BlobSource(file), formats: m.ALL_FORMATS })
  try {
    const video = await input.getPrimaryVideoTrack().catch(() => null)
    if (!video) throw galat('video_rusak')

    const quality = new m.Quality({ bitrate: BITRATE })
    const lebar = await video.getDisplayWidth()
    const tinggi = await video.getDisplayHeight()
    const skala = Math.min(1, SISI_PENDEK / Math.min(lebar, tinggi))
    const genap = (n) => Math.max(2, Math.round((n * skala) / 2) * 2) // syarat H.264
    const ukuran = { width: genap(lebar), height: genap(tinggi) }
    const sudahUmum = (await video.getCodec()) === 'avc'
    // Video yang sudah ringan disalin apa adanya, supaya mutunya tidak turun sedikit pun.
    const sudahRingan = sudahUmum && file.size <= UKURAN_MAKS
    const bisaDikecilkan = await m.canEncodeVideo('avc', { ...ukuran, quality })
    // Browser lama tidak bisa mengecilkan. Videonya dipakai apa adanya kalau formatnya sudah umum.
    if (!bisaDikecilkan && !sudahUmum) throw galat('video_format')

    const output = new m.Output({
      format: new m.Mp4OutputFormat({ fastStart: 'in-memory' }), // bisa diputar sebelum selesai diunduh
      target: new m.BufferTarget(),
    })
    const konversi = await m.Conversion.init({
      input,
      output,
      tracks: 'primary',
      video:
        sudahRingan || !bisaDikecilkan
          ? {}
          : { ...ukuran, fit: 'fill', codec: 'avc', quality, frameRate: 30, forceTranscode: true },
      // Tanpa pilihan `audio`, suara disalin apa adanya. Menyetel kualitasnya memaksa pengodean ulang,
      // dan suaranya hilang di browser yang tidak punya pengode AAC.
      trim: { end: DETIK_MAKS },
      tags: {},
      showWarnings: false,
    })
    if (!konversi.isValid) throw galat('video_format')
    konversi.onProgress = onProgres
    await konversi.execute()

    const blob = new Blob([output.target.buffer], { type: 'video/mp4' })
    if (blob.size > UKURAN_MAKS) throw galat('video_besar')
    const suaraHilang = konversi.discardedTracks.some(({ track }) => track.type === 'audio')
    return { blob, suaraHilang }
  } catch (err) {
    throw err.code ? err : Object.assign(galat('video_rusak'), { cause: err })
  } finally {
    input.dispose()
  }
}

// Satu gambar dari sekitar detik pertama, karena gambar paling awal sering gelap atau goyang.
export async function gambarDariVideo(blob) {
  const url = URL.createObjectURL(blob)
  const video = Object.assign(document.createElement('video'), {
    muted: true,
    playsInline: true,
    preload: 'auto',
  })
  try {
    await new Promise((ok, gagal) => {
      setTimeout(gagal, 15_000)
      video.onerror = gagal
      video.onloadeddata = () => {
        video.onseeked = ok
        video.currentTime = Math.min(1, video.duration / 2)
      }
      video.src = url
    })
    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    canvas.getContext('2d').drawImage(video, 0, 0)
    const gambar = await new Promise((ok) => canvas.toBlob(ok, 'image/jpeg', 0.95))
    if (!gambar) throw galat('video_tanpa_foto')
    return gambar
  } catch {
    throw galat('video_tanpa_foto')
  } finally {
    URL.revokeObjectURL(url)
  }
}
