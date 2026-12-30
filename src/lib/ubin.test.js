import { expect, test, vi } from 'vitest'

vi.mock('leaflet', () => ({ default: { GridLayer: { extend: (x) => x } } }))
const { warnaiPiksel } = await import('./ubin')

test('sungai tetap biru, bangunan memudar, tulisan tetap gelap', () => {
  const [r, , b] = warnaiPiksel(170, 211, 223)
  expect(b - r).toBeGreaterThan(60)
  expect(Math.min(...warnaiPiksel(217, 208, 201))).toBeGreaterThan(230)
  expect(Math.max(...warnaiPiksel(20, 20, 20))).toBeLessThan(80)
})
