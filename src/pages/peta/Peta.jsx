import { useEffect, useMemo, useState } from 'react'
import { Link, useOutletContext, useSearchParams } from 'react-router-dom'
import { Search, LocateFixed, Megaphone, AlertTriangle, ArrowRight } from 'lucide-react'
import DaftarJalan from '../../components/DaftarJalan'
import {
  BaseMap,
  BahayaLayer,
  ZoneLayer,
  ReportMarkers,
  FlyTo,
  SaatDigeser,
  TitikSaya,
} from '../../components/FloodMap'
import Rain from '../../components/Rain'
import { DataState } from '../../components/ui'
import { LEVELS, STATUS } from '../../data/konstanta'
import { t } from '../../lib/bahasa'
import { useLokasiSaya } from '../../lib/geolokasi'
import { jalanTerdampak, statusWilayah } from '../../lib/hitung'
import { muatInfoResmi, muatLaporanAktif } from '../../lib/laporan'
import { useData } from '../../lib/useData'
import { tanggalJam } from '../../lib/waktu'
import AturPeta from './AturPeta'
import KartuLaporan from './KartuLaporan'
import LaporanPopup from './LaporanPopup'
import LegendaPeta from './LegendaPeta'
import SaringStatus from './SaringStatus'

const TABS = [
  { id: 'laporan', label: t('Laporan') },
  { id: 'jalan', label: t('Jalan') },
  { id: 'info', label: t('Info resmi') },
]

export default function Peta() {
  const { openReport } = useOutletContext()
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const [tab, setTab] = useState(() => TABS.find((x) => x.id === params.get('tab'))?.id ?? 'laporan')
  const [statusFilter, setStatusFilter] = useState(() => params.get('status'))
  const [layers, setLayers] = useState({ titik: true, zona: true, bahaya: false })
  const [bahaya, setBahaya] = useState('memuat')
  const [target, setTarget] = useState(null)
  // Setelah pengguna menggeser peta atau memilih laporan, lokasinya tidak boleh menarik peta lagi.
  const [digeser, setDigeser] = useState(false)
  const saya = useLokasiSaya()
  const { status, data } = useData(muatLaporanAktif)
  const info = useData(muatInfoResmi)
  const peringatan = info.data.find((i) => i.jenis === 'Peringatan')
  const zones = useMemo(() => statusWilayah(data), [data])
  // Tanpa data, status wilayah tidak boleh tampil sebagai Aman.
  const siap = status === 'ready'
  const jalan = jalanTerdampak(data)

  const zoneCount = useMemo(() => {
    const jumlah = { bahaya: 0, siaga: 0, waspada: 0, aman: 0 }
    zones.forEach((z) => jumlah[z.status]++)
    return jumlah
  }, [zones])

  const filtered = data.filter((r) => {
    const matchStatus = !statusFilter || LEVELS[r.ketinggian].status === statusFilter
    const text = `${r.alamat} ${r.kelurahan ?? ''}`.toLowerCase()
    return matchStatus && text.includes(q.toLowerCase())
  })

  // Datang dari tautan ke tab tertentu: di HP isi tab ada di bawah peta, jadi digulirkan ke sana.
  const tabAwal = params.has('tab')
  useEffect(() => {
    if (!tabAwal) return
    // Ditunda sebentar karena Layout menggulir ke atas setiap pindah halaman.
    const tunda = setTimeout(() => document.getElementById('tab-peta').scrollIntoView(), 0)
    return () => clearTimeout(tunda)
  }, [tabAwal])

  function setQuery(value) {
    setParams(value ? { q: value } : {}, { replace: true })
  }

  function tampilkan(posisi) {
    setDigeser(true)
    setTarget(posisi)
  }

  function toggleLayer(key) {
    if (key === 'bahaya') setBahaya('memuat')
    setLayers((l) => ({ ...l, [key]: !l[key] }))
  }

  return (
    <div className="peta">
      <aside className="peta-side" aria-label={t('Kondisi wilayah')}>
        <div className="peta-side-head">
          <Rain />
          <h1>{t('Keadaan sekarang')}</h1>
          <p>
            {siap ? t('{n} laporan dalam 24 jam', { n: data.length }) : t('Kondisi belum diketahui')} ·{' '}
            {t('Depok dan sekitarnya')}
          </p>
        </div>

        <SaringStatus jumlah={siap ? zoneCount : null} pilihan={statusFilter} onPilih={setStatusFilter} />

        <div id="tab-peta" className="segmented peta-tabs" role="tablist" aria-label={t('Isi panel')}>
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={tab === t.id}
              aria-controls={`panel-${t.id}`}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        {peringatan && (
          <div className="peta-notice">
            <AlertTriangle size={18} aria-hidden="true" />
            <p>
              <strong>{peringatan.sumber}:</strong> {peringatan.judul}
            </p>
          </div>
        )}

        {tab === 'laporan' && (
          <div id="panel-laporan" role="tabpanel" aria-labelledby="tab-laporan" className="peta-panel">
            <label className="sr-only" htmlFor="cari-laporan">
              {t('Cari kelurahan atau jalan')}
            </label>
            <div className="input-icon">
              <Search size={16} aria-hidden="true" />
              <input
                id="cari-laporan"
                type="search"
                placeholder={t('Cari kelurahan atau jalan')}
                value={q}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            {statusFilter && (
              <p className="hint">
                {t('Menampilkan status {status}.', { status: STATUS[statusFilter].label })}{' '}
                <button type="button" className="link-btn" onClick={() => setStatusFilter(null)}>
                  {t('Tampilkan semua')}
                </button>
              </p>
            )}
            <DataState
              status={status}
              data={filtered}
              empty={
                q || statusFilter
                  ? t('Tidak ada laporan yang cocok dengan pencarian ini.')
                  : t('Belum ada laporan banjir dalam 24 jam terakhir.')
              }
            >
              {(list) => (
                <ul className="report-list">
                  {list.map((r) => (
                    <KartuLaporan key={r.id} laporan={r} onTampilkan={tampilkan} />
                  ))}
                </ul>
              )}
            </DataState>
          </div>
        )}

        {tab === 'jalan' && (
          <div id="panel-jalan" role="tabpanel" aria-labelledby="tab-jalan" className="peta-panel">
            <DataState status={status} data={jalan} empty={t('Belum ada jalan yang dilaporkan banjir.')}>
              {(list) => <DaftarJalan laporan={list} />}
            </DataState>
          </div>
        )}

        {tab === 'info' && (
          <div id="panel-info" role="tabpanel" aria-labelledby="tab-info" className="peta-panel">
            <DataState status={info.status} data={info.data} empty={t('Belum ada info resmi.')}>
              {(list) => (
                <ul className="rows">
                  {list.slice(0, 3).map((i) => (
                    <li key={i.id} className="row row-block">
                      <p className="row-sub">
                        {i.sumber} · {tanggalJam(i.waktu)}
                      </p>
                      <p className="row-title">{i.judul}</p>
                    </li>
                  ))}
                </ul>
              )}
            </DataState>
            <Link to="/info-resmi" className="link-btn">
              {t('Semua info resmi')} <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        )}
      </aside>

      <section className="peta-map" aria-label={t('Peta banjir')}>
        <BaseMap zoom={15} className="peta-canvas">
          {layers.bahaya && <BahayaLayer onStatus={setBahaya} />}
          {siap && layers.zona && <ZoneLayer zones={zones} />}
          {layers.titik && (
            <ReportMarkers
              reports={filtered}
              liveId={data[0]?.id}
              renderPopup={(r) => <LaporanPopup r={r} />}
            />
          )}
          {saya.titik && <TitikSaya posisi={saya.titik} />}
          <SaatDigeser onGeser={() => setDigeser(true)} />
          <FlyTo target={target} />
          <FlyTo target={digeser ? null : saya.titik} />
        </BaseMap>

        <AturPeta layers={layers} onUbah={toggleLayer} />

        <div className="locate">
          <button
            type="button"
            className="icon-btn"
            onClick={() => {
              setDigeser(false)
              saya.minta()
            }}
            aria-label={t('Tampilkan lokasi saya')}
          >
            <LocateFixed size={20} aria-hidden="true" />
          </button>
          {saya.info && (
            <p className="locate-msg" role="status">
              {saya.info}
            </p>
          )}
        </div>

        <LegendaPeta bahaya={layers.bahaya ? bahaya : null} />

        <button type="button" className="btn btn-alert peta-report" onClick={openReport}>
          <Megaphone size={18} aria-hidden="true" /> {t('Lapor banjir di sini')}
        </button>
      </section>
    </div>
  )
}
