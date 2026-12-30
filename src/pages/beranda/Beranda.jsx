import { useOutletContext } from 'react-router-dom'
import { layak } from '../../lib/hitung'
import { muatLaporanAktif } from '../../lib/laporan'
import { useData } from '../../lib/useData'
import Ajakan from './Ajakan'
import AngkaBeranda from './AngkaBeranda'
import CaraLapor from './CaraLapor'
import Fitur from './Fitur'
import Hero from './Hero'
import Kebutuhan from './Kebutuhan'
import LaporanTerbaru from './LaporanTerbaru'
import TinggiAir from './TinggiAir'

export default function Beranda() {
  const { openReport } = useOutletContext()
  const { status, data } = useData(muatLaporanAktif)
  const laporan = layak(data)

  return (
    <>
      <Hero status={status} laporan={laporan} onLapor={openReport} />
      {laporan.length > 0 && <LaporanTerbaru laporan={laporan} />}
      <Kebutuhan onLapor={openReport} />
      <AngkaBeranda aktif={status === 'ready' ? data.length : undefined} />
      <CaraLapor onLapor={openReport} />
      <Fitur />
      <TinggiAir />
      <Ajakan />
    </>
  )
}
