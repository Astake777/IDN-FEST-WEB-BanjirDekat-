import { bahasa, gantiBahasa, t } from '../../lib/bahasa'

// Nama bahasa sengaja tidak diterjemahkan, supaya orang bisa mengenali pilihannya.
const PILIHAN = [
  ['id', 'Indonesia'],
  ['en', 'English'],
]

// `penuh`: dua tombol besar di menu HP. Tanpa itu: "ID | EN" ringkas di bilah atas.
export default function PilihBahasa({ penuh = false }) {
  return (
    <div
      className={`bahasa ${penuh ? 'bahasa-penuh' : 'bahasa-ringkas'}`}
      role="group"
      aria-label={t('Bahasa')}
    >
      {PILIHAN.map(([kode, nama]) => (
        <button
          key={kode}
          type="button"
          aria-pressed={bahasa === kode}
          aria-label={penuh ? undefined : nama}
          onClick={() => bahasa !== kode && gantiBahasa(kode)}
        >
          {penuh ? nama : kode.toUpperCase()}
        </button>
      ))}
    </div>
  )
}
