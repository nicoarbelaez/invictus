import { describe, expect, it } from 'vitest'
import { DEFAULT_SYNONYMS } from '@/features/search/domain/normalize'
import { createSearchEngine } from './search-engine'
import type { SearchDoc, SearchIndex } from '@/features/search/domain/search-doc'

const doc = (id: string, title: string, categoryLabel: string, text = ''): SearchDoc => ({
  id,
  slug: id,
  title,
  categoryLabel,
  text,
  meta: '',
  image: '/x.webp',
  price: 100000,
  bestSeller: false,
})

const INDEX: SearchIndex = {
  synonyms: DEFAULT_SYNONYMS,
  popular: ['Anillos de compromiso', 'Cadena cubana', 'Aretes de argolla'],
  categories: [
    { slug: 'anillos', label: 'Anillos' },
    { slug: 'cadenas', label: 'Cadenas' },
    { slug: 'dijes', label: 'Dijes' },
    { slug: 'aretes', label: 'Aretes' },
    { slug: 'pulseras', label: 'Pulseras' },
    { slug: 'relojes', label: 'Relojes' },
  ],
  docs: [
    doc('a1', 'Anillo solitario', 'Anillos', 'Oro amarillo 18K · Circonia'),
    doc('a2', 'Anillo de compromiso princesa', 'Anillos', 'Oro blanco 18K · Diamante'),
    doc('a3', 'Argolla matrimonio clásica', 'Anillos', 'Oro amarillo 18K'),
    doc('c1', 'Cadena cubana', 'Cadenas', 'Oro amarillo 18K'),
    doc('c2', 'Cadena tejido lazo', 'Cadenas', 'Oro italiano ley 750'),
    doc('c3', 'Cadena rolo', 'Cadenas', 'Oro rosa 18K'),
    doc('d1', 'Dije Virgen de Guadalupe', 'Dijes', 'Oro amarillo 18K'),
    doc('d2', 'Dije corazón', 'Dijes', 'Oro rosa 18K · Corazón'),
    doc('d3', 'Dije San Benito', 'Dijes', 'Oro amarillo 18K'),
    doc('e1', 'Aretes topos perla', 'Aretes', 'Oro amarillo 18K · Perla'),
    doc('e2', 'Aretes argolla', 'Aretes', 'Oro amarillo 18K'),
    doc('p1', 'Pulsera tenis', 'Pulseras', 'Oro blanco 18K · Circonias'),
    doc('p2', 'Esclava lisa', 'Pulseras', 'Oro amarillo 18K'),
    doc('r1', 'Reloj Invicta Pro Diver', 'Relojes', 'Acero'),
  ],
}

const run = await createSearchEngine(INDEX)
const ids = (query: string) => run(query).products.map((p) => p.id)

describe('search engine (Spanish spike)', () => {
  it.each([
    ['anillo', 'a1'],
    ['anillos', 'a1'], // plural via stemming
    ['ANILLO', 'a1'], // case
    ['corazon', 'd2'], // accent-insensitive query
    ['corazón', 'd2'],
    ['cadenna', 'c1'], // one typo (extra letter)
    ['anilo', 'a1'], // one typo (missing letter)
    ['cubana', 'c1'],
    ['guadalupe', 'd1'],
    ['perla', 'e1'],
    ['diamante', 'a2'],
    ['compromiso', 'a2'],
    ['oro rosa', 'c3'],
    ['collar', 'c1'], // synonym → cadena
    ['manilla', 'p1'], // synonym → pulsera
    ['zarcillos', 'e1'], // synonym → aretes
    ['reloj', 'r1'],
    ['tenis', 'p1'],
    ['san benito', 'd3'],
  ])('"%s" finds %s', (query, id) => {
    expect(ids(query)).toContain(id)
  })

  it('ranks the title match first', () => {
    expect(ids('cadena cubana')[0]).toBe('c1')
  })

  it('ranks pieces matching every word above partial matches', () => {
    expect(ids('oro rosa').slice(0, 2).sort()).toEqual(['c3', 'd2'])
  })

  it('drops partial matches when some piece matches every word', () => {
    expect(ids('cadena rosa')).toEqual(['c3'])
    expect(ids('collar rosa')).toEqual(['c3']) // synonym still counts as the word
    expect(ids('cadena zxqvbn')).toContain('c1') // no full match: fall back to any word
  })

  it('returns nothing for gibberish and for an empty query', () => {
    expect(ids('zxqvbn')).toEqual([])
    expect(run('   ').products).toEqual([])
  })

  it('suggests popular searches and categories that start with the typed words', () => {
    const results = run('cad')
    expect(results.suggestions).toContain('Cadena cubana')
    expect(results.categories.map((c) => c.slug)).toEqual(['cadenas'])
    expect(results.products.map((p) => p.id)).toContain('c1') // prefix while typing
  })
})

describe('CMS synonyms', () => {
  it('finds a ring by an editor-defined synonym', async () => {
    const run = await createSearchEngine({
      ...INDEX,
      synonyms: { ...DEFAULT_SYNONYMS, churumbela: 'anillo' },
    })
    expect(run('churumbela').products.map((p) => p.id)).toContain('a1')
    const plain = await createSearchEngine(INDEX)
    expect(plain('churumbela').products).toEqual([])
  })
})
