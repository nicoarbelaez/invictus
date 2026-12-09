import assert from 'node:assert/strict'
import { test } from 'node:test'
import { findPriceError, findRepeatedVariantId } from './variant-ids.ts'

const find = (Tipo: string, lists: Record<string, unknown>) =>
  findRepeatedVariantId(Tipo, lists)

test('repeated Referencia', () => {
  assert.equal(find('Anillo', { VariantesTalla: [{ Referencia: 'A1' }, { Referencia: ' A1 ' }] }), 'A1')
})

test('empty Nombre is derived from the measure', () => {
  assert.equal(find('Anillo', { VariantesTalla: [{ Talla: 7 }, { Talla: '7.00' }] }), 'talla-7')
  assert.equal(find('Cadena', { VariantesLargo: [{ LargoCm: 45 }, { Nombre: '45 CM' }] }), '45-cm')
  assert.equal(find('Topos', { VariantesDiametro: [{ DiametroMm: 6 }, { DiametroMm: 6 }] }), '6-mm')
  assert.equal(find('Dije', { VariantesAlto: [{ AltoMm: 20 }, { AltoMm: 20 }] }), '20-mm')
})

test('Nombre slug ignores case and accents', () => {
  assert.equal(find('Reloj', { Opciones: [{ Nombre: 'Clásico' }, { Nombre: 'clasico' }] }), 'clasico')
})

test('distinct ids pass', () => {
  assert.equal(find('Anillo', { VariantesTalla: [{ Talla: 7 }, { Talla: 7, Referencia: 'B' }, { Talla: 8 }] }), undefined)
})

test('lists of other types never block', () => {
  const stale = [{ Referencia: 'X' }, { Referencia: 'X' }]
  assert.equal(find('Anillo', { VariantesLargo: stale }), undefined)
  assert.equal(find(undefined as never, { VariantesTalla: stale }), undefined)
})

test('rows without data (component ids only) are skipped', () => {
  assert.equal(find('Anillo', { VariantesTalla: [{ id: 1 }, { id: 2 }] }), undefined)
})

test('product Precio below 1 is rejected, as number or string', () => {
  for (const Precio of [0, -5, '0', '-5']) {
    assert.match(findPriceError('Anillo', { Precio }) ?? '', /precio del producto/)
  }
})

test('variant Precio below 1 is rejected', () => {
  for (const Precio of [0, -5, '0']) {
    assert.match(
      findPriceError('Anillo', { Precio: 100, VariantesTalla: [{}, { Precio }] }) ?? '',
      /variante 2/
    )
  }
})

test('valid and empty prices pass', () => {
  const rows = [{ Precio: null }, { Precio: '' }, {}, { Precio: '1' }]
  assert.equal(findPriceError('Anillo', { Precio: '1', VariantesTalla: rows }), undefined)
  assert.equal(findPriceError('Anillo', {}), undefined)
})

test('prices in lists of other types never block', () => {
  assert.equal(findPriceError('Anillo', { VariantesLargo: [{ Precio: 0 }] }), undefined)
})
