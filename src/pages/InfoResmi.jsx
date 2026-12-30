import { useState } from 'react'
import { CloudLightning, Home, Phone } from 'lucide-react'
import { Badge, DataState, PageHero } from '../components/ui'
import ItemInfo from './info/ItemInfo'
import PeringatanLama from './info/PeringatanLama'
import { KONTAK } from '../data/konstanta'
import { bahasa, t } from '../lib/bahasa'
import { muatInfoResmi, muatPosko } from '../lib/laporan'
import { TAHUN_REKAP, muatRekapBnpb } from '../lib/resmi'
import { useData } from '../lib/useData'
import { tanggalJam } from '../lib/waktu'

const SUMBER = ['Semua', 'BMKG', 'BPBD', 'BNPB', 'PUPR']

function poskoTone(p) {
  if (p >= 80) return 'bahaya'
  if (p >= 60) return 'siaga'
  return 'aman'
}

export default function InfoResmi() {
  const [sumber, setSumber] = useState('Semua')
  const [open, setOpen] = useState(null)
  const { status, data } = useData(muatInfoResmi)
  const posko = useData(muatPosko)
  const rekap = useData(muatRekapBnpb)
  const peringatan = data.find((i) => i.jenis === 'Peringatan')
  const list = data.filter((i) => sumber === 'Semua' || i.sumber === sumber)

  function bacaPeringatan() {
    setSumber('Semua')
    setOpen(peringatan.id)
    requestAnimationFrame(() =>
      document
        .getElementById(`info-${peringatan.id}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' }),
    )
  }

  return (
    <>
      <PageHero
        title={t('Informasi resmi pemerintah')}
        lead={t(
          'Peringatan dini, pengumuman, dan posko pengungsian dari BNPB, BPBD, dan BMKG, ditampilkan apa adanya bila tersedia.',
        )}
      />
      <div className="container page-body">
        {peringatan && (
          <section className="warning" aria-labelledby="judul-peringatan">
            <CloudLightning size={28} aria-hidden="true" className="warning-icon" />
            <div className="warning-text">
              <p className="warning-meta">
                {t('Peringatan {sumber} · {waktu}', {
                  sumber: peringatan.sumber,
                  waktu: tanggalJam(peringatan.waktu),
                })}
              </p>
              <h2 id="judul-peringatan">{peringatan.judul}</h2>
            </div>
            <button type="button" className="btn btn-on-dark" onClick={bacaPeringatan}>
              {t('Baca peringatan')}
            </button>
          </section>
        )}

        <div className="split">
          <div className="stack">
            {bahasa === 'en' && <p className="hint">{t('Teks resmi ditulis dalam bahasa Indonesia.')}</p>}
            <div className="chips" role="group" aria-label={t('Saring menurut sumber')}>
              {SUMBER.map((s) => (
                <button
                  key={s}
                  type="button"
                  className="chip"
                  aria-pressed={sumber === s}
                  onClick={() => setSumber(s)}
                >
                  {t(s)}
                </button>
              ))}
            </div>
            <DataState
              status={status}
              data={list}
              empty={
                sumber === 'Semua'
                  ? t('Belum ada info resmi.')
                  : t('Belum ada info dari {sumber}.', { sumber })
              }
            >
              {(items) => (
                <ul className="news">
                  {items.map((i) => (
                    <ItemInfo
                      key={i.id}
                      info={i}
                      buka={open === i.id}
                      onBuka={() => setOpen(open === i.id ? null : i.id)}
                    />
                  ))}
                </ul>
              )}
            </DataState>
            {['Semua', 'BMKG'].includes(sumber) && <PeringatanLama />}
          </div>

          <div className="stack">
            <section className="panel" aria-labelledby="judul-posko">
              <div className="panel-head">
                <h2 id="judul-posko">{t('Posko pengungsian')}</h2>
                <Badge status="aman">{t('{n} aktif', { n: posko.data.length })}</Badge>
              </div>
              <DataState status={posko.status} data={posko.data} empty={t('Belum ada posko yang dibuka.')}>
                {(list) => (
                  <ul className="rows">
                    {list.map((p) => {
                      const pct = Math.round((p.terisi / p.kapasitas) * 100)
                      const tone = poskoTone(pct)
                      return (
                        <li key={p.nama} className="row row-block">
                          <div className="row-line">
                            <span className="row-icon">
                              <Home size={18} aria-hidden="true" />
                            </span>
                            <div className="row-main">
                              <p className="row-title">{p.nama}</p>
                              <p className="row-sub">{p.kelurahan}</p>
                            </div>
                            <span className={`tabular text-${tone} posko-num`}>
                              {p.terisi}/{p.kapasitas}
                            </span>
                          </div>
                          <div
                            className={`bar bar-${tone}`}
                            role="img"
                            aria-label={t('Kapasitas terisi {pct}%', { pct })}
                          >
                            <span style={{ width: `${pct}%` }} />
                          </div>
                          <p className="row-sub">{t('Kapasitas terisi {pct}%', { pct })}</p>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </DataState>
            </section>

            <section className="panel" aria-labelledby="judul-rekap">
              <div className="panel-head">
                <h2 id="judul-rekap">{t('Bencana di Kota Depok, {tahun}', { tahun: TAHUN_REKAP })}</h2>
              </div>
              <DataState status={rekap.status} data={rekap.data} empty={t('Rekap BNPB belum tersedia.')}>
                {(list) => (
                  <>
                    <ul className="rows">
                      {list.map((r) => (
                        <li key={r.nama} className="row">
                          <p className="row-main">{r.nama}</p>
                          <strong className="tabular">{t('{n} kejadian', { n: r.jumlah })}</strong>
                        </li>
                      ))}
                    </ul>
                    <p className="hint">
                      {t('Sumber: BNPB, rekap tahun {tahun}. Bukan kondisi saat ini.', {
                        tahun: TAHUN_REKAP,
                      })}
                    </p>
                  </>
                )}
              </DataState>
            </section>

            <section className="panel panel-dark" aria-labelledby="judul-kontak">
              <h2 id="judul-kontak" className="panel-title">
                <Phone size={20} aria-hidden="true" /> {t('Kontak darurat')}
              </h2>
              <ul className="contacts contacts-dark">
                {KONTAK.map((k) => (
                  <li key={k.nama}>
                    <div>
                      <p>{k.nama}</p>
                      <a href={`tel:${k.nomor}`} className="contact-num tabular">
                        {k.nomor}
                      </a>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </div>
    </>
  )
}
