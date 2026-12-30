import { useMemo, useState } from 'react'
import {
  Search,
  Download,
  History,
  Droplet,
  Clock,
  CalendarDays,
  Users,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { Badge, DataState, PageHero, Stat } from '../components/ui'
import { KELURAHAN, LEVELS } from '../data/konstanta'
import { t } from '../lib/bahasa'
import { terparah } from '../lib/hitung'
import { muatKejadian } from '../lib/laporan'
import { unduhCsv } from '../lib/csv'
import { useData } from '../lib/useData'
import { tanggal as fmt } from '../lib/waktu'

const TAHUN_INI = new Date().getFullYear()
const YEARS = [0, 1, 2].map((n) => String(TAHUN_INI - n)).concat('Semua')
const BULAN = [
  t('Jan'),
  t('Feb'),
  t('Mar'),
  t('Apr'),
  t('Mei'),
  t('Jun'),
  t('Jul'),
  t('Agu'),
  t('Sep'),
  t('Okt'),
  t('Nov'),
  t('Des'),
]
const PER_PAGE = 7

export default function Riwayat() {
  const [q, setQ] = useState('')
  const [year, setYear] = useState(YEARS[0])
  const [kel, setKel] = useState('')
  const [page, setPage] = useState(1)
  const { status, data } = useData(muatKejadian)

  const rows = useMemo(
    () =>
      data
        .filter((k) => year === 'Semua' || k.tanggal.startsWith(year))
        .filter((k) => !kel || k.kelurahan === kel)
        .filter((k) => `${k.lokasi} ${k.kelurahan}`.toLowerCase().includes(q.toLowerCase()))
        .sort((a, b) => b.tanggal.localeCompare(a.tanggal)),
    [data, year, kel, q],
  )

  const perBulan = BULAN.map((_, m) => rows.filter((r) => new Date(r.tanggal).getMonth() === m).length)
  const peak = Math.max(...perBulan)
  const tertinggi = terparah(rows)
  const rataDurasi = rows.length ? Math.round(rows.reduce((s, r) => s + r.durasi, 0) / rows.length) : 0
  const bulanPuncak = peak ? BULAN.filter((_, m) => perBulan[m] === peak).join(', ') : '-'

  const pages = Math.max(1, Math.ceil(rows.length / PER_PAGE))
  const cur = Math.min(page, pages)
  const shown = rows.slice((cur - 1) * PER_PAGE, cur * PER_PAGE)

  function update(fn) {
    fn()
    setPage(1)
  }

  return (
    <>
      <PageHero
        air="naik"
        title={t('Riwayat banjir Kec. Cimanggis')}
        lead={t(
          'Semua kejadian banjir yang pernah dilaporkan warga. Bisa disaring, dibandingkan, dan diunduh.',
        )}
      />
      <div className="container page-body">
        <div className="toolbar">
          <div className="input-icon toolbar-search">
            <Search size={16} aria-hidden="true" />
            <label className="sr-only" htmlFor="cari-riwayat">
              {t('Cari lokasi atau jalan')}
            </label>
            <input
              id="cari-riwayat"
              type="search"
              placeholder={t('Cari lokasi atau jalan')}
              value={q}
              onChange={(e) => update(() => setQ(e.target.value))}
            />
          </div>
          <div className="segmented" role="group" aria-label={t('Tahun')}>
            {YEARS.map((y) => (
              <button
                key={y}
                type="button"
                aria-pressed={year === y}
                onClick={() => update(() => setYear(y))}
              >
                {y === 'Semua' ? t('Semua') : y}
              </button>
            ))}
          </div>
          <label className="sr-only" htmlFor="pilih-kelurahan">
            Kelurahan
          </label>
          <select
            id="pilih-kelurahan"
            className="toolbar-select"
            value={kel}
            onChange={(e) => update(() => setKel(e.target.value))}
          >
            <option value="">{t('Semua kelurahan')}</option>
            {KELURAHAN.map((k) => (
              <option key={k.id} value={k.nama}>
                {k.nama}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="btn btn-quiet"
            onClick={() => unduhCsv(rows)}
            disabled={!rows.length}
          >
            <Download size={18} aria-hidden="true" /> {t('Unduh untuk Excel')}
          </button>
        </div>

        <div className="stats">
          <Stat
            icon={History}
            label={year === 'Semua' ? t('Total kejadian') : t('Kejadian tahun {tahun}', { tahun: year })}
            value={t('{n} kejadian', { n: rows.length })}
          />
          <Stat
            icon={Droplet}
            label={t('Ketinggian tertinggi')}
            value={tertinggi ? LEVELS[tertinggi.ketinggian].range : '-'}
            note={tertinggi ? `${tertinggi.kelurahan} · ${fmt(tertinggi.tanggal)}` : ''}
            tone="bahaya"
          />
          <Stat
            icon={Clock}
            label={t('Rata-rata durasi')}
            value={t('{n} jam', { n: rataDurasi })}
            note={t('laporan pertama ke terakhir')}
          />
          <Stat icon={CalendarDays} label={t('Bulan puncak')} value={bulanPuncak} tone="siaga" />
        </div>

        <section className="panel" aria-labelledby="judul-per-bulan">
          <div className="panel-head">
            <h2 id="judul-per-bulan">
              {t('Kejadian banjir per bulan · {tahun}', {
                tahun: year === 'Semua' ? t('semua tahun') : year,
              })}
            </h2>
            <span className="muted tabular">{t('Total {n}', { n: rows.length })}</span>
          </div>
          <div
            className="months"
            role="img"
            aria-label={t('Kejadian per bulan: {daftar}', {
              daftar: BULAN.map((b, i) => `${b} ${perBulan[i]}`).join(', '),
            })}
          >
            {perBulan.map((n, i) => (
              <div key={BULAN[i]} className="month">
                <span className="month-val tabular">{n || ''}</span>
                <span
                  className={`month-bar ${n && n === peak ? 'is-peak' : ''}`}
                  style={{ height: `${peak ? (n / peak) * 100 : 0}%` }}
                />
                <span className="month-name">{BULAN[i]}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="panel" aria-labelledby="judul-daftar">
          <div className="panel-head">
            <h2 id="judul-daftar">{t('Daftar kejadian')}</h2>
            <span className="muted tabular">
              {t('Menampilkan {tampil} dari {total}', { tampil: shown.length, total: rows.length })}
            </span>
          </div>
          <DataState
            status={status}
            data={rows}
            empty={
              data.length
                ? t('Tidak ada kejadian yang cocok dengan saringan ini.')
                : t('Belum ada kejadian yang dilaporkan.')
            }
          >
            {() => (
              <>
                <div className="table-wrap">
                  <table className="table">
                    <thead>
                      <tr>
                        <th scope="col">{t('Tanggal')}</th>
                        <th scope="col">{t('Lokasi')}</th>
                        <th scope="col">{t('Ketinggian maks')}</th>
                        <th scope="col">{t('Durasi')}</th>
                        <th scope="col">{t('Laporan warga')}</th>
                        <th scope="col">{t('Status')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {shown.map((r) => {
                        const lv = LEVELS[r.ketinggian]
                        return (
                          <tr key={`${r.tanggal}-${r.kelurahan}`}>
                            <td className="tabular nowrap">{fmt(r.tanggal)}</td>
                            <td>
                              <strong>{r.lokasi}</strong>
                              <span className="muted">, {r.kelurahan}</span>
                            </td>
                            <td className="nowrap">
                              <span className="tabular">{lv.range}</span> <Badge status={lv.status} />
                            </td>
                            <td className="tabular nowrap">
                              {r.durasi ? t('{n} jam', { n: r.durasi }) : t('< 1 jam')}
                            </td>
                            <td className="nowrap">
                              <Users size={14} aria-hidden="true" className="inline-icon" />{' '}
                              {t('{n} laporan', { n: r.laporan })}
                            </td>
                            <td>
                              {r.surut ? (
                                <Badge status="aman">{t('Sudah surut')}</Badge>
                              ) : (
                                <Badge status="bahaya">{t('Berlangsung')}</Badge>
                              )}
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
                {pages > 1 && (
                  <nav className="pager" aria-label={t('Halaman daftar')}>
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => setPage(cur - 1)}
                      disabled={cur === 1}
                      aria-label={t('Halaman sebelumnya')}
                    >
                      <ChevronLeft size={18} aria-hidden="true" />
                    </button>
                    {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
                      <button
                        key={p}
                        type="button"
                        className="pager-num"
                        aria-current={p === cur ? 'page' : undefined}
                        onClick={() => setPage(p)}
                      >
                        {p}
                      </button>
                    ))}
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => setPage(cur + 1)}
                      disabled={cur === pages}
                      aria-label={t('Halaman berikutnya')}
                    >
                      <ChevronRight size={18} aria-hidden="true" />
                    </button>
                  </nav>
                )}
              </>
            )}
          </DataState>
        </section>
      </div>
    </>
  )
}
