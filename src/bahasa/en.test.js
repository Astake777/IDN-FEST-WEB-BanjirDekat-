import { expect, test } from 'vitest'
import en from './en'
import akun from './en-akun'
import info from './en-info'
import kerangka from './en-kerangka'
import lapor from './en-lapor'

const SUMBER = import.meta.glob(['../**/*.{js,jsx}', '!../**/*.test.js'], {
  query: '?raw',
  import: 'default',
  eager: true,
})
const PANGGILAN = /\bt\(\s*(?:'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)")/g

const dipakai = Object.entries(SUMBER).flatMap(([file, isi]) =>
  [...isi.matchAll(PANGGILAN)].map((m) => ({ file, teks: (m[1] ?? m[2]).replace(/\\(.)/g, '$1') })),
)
const isian = (teks) => (teks.match(/\{\w+\}/g) ?? []).sort().join()

test('semua teks punya terjemahan Inggris', () => {
  expect(dipakai.filter(({ teks }) => !(teks in en)).map(({ file, teks }) => `${file}: ${teks}`)).toEqual([])
})

test('isian seperti {n} sama di kedua bahasa', () => {
  expect(Object.keys(en).filter((teks) => isian(teks) !== isian(en[teks]))).toEqual([])
})

test('satu teks tidak diterjemahkan berbeda di dua kamus', () => {
  const beda = [kerangka, lapor, info, akun].flatMap((k) =>
    Object.keys(k).filter((teks) => k[teks] !== en[teks]),
  )
  expect(beda).toEqual([])
})
