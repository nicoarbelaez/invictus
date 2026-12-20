import { expect, test, type Page } from '@playwright/test'

/** Home categories: a 3-tile bento (Cadenas, Anillos, Aretes) and a horizontal rail with the rest. */
const section = (page: Page) => page.getByRole('region', { name: 'Categorías' })
const rail = (page: Page) => page.locator('[data-category-rail]')
const visibleHrefs = (page: Page, sel: string) =>
  page
    .locator(sel)
    .evaluateAll((links) =>
      links.filter((a) => a.checkVisibility()).map((a) => a.getAttribute('href'))
    )

const railScroll = (page: Page) =>
  rail(page).evaluate((el) => ({
    left: el.scrollLeft,
    max: el.scrollWidth - el.clientWidth,
  }))

test.beforeEach(async ({ page }) => {
  await page.goto('/')
})

test('shows the 6 categories once each, plus the link to the whole catalog', async ({ page }) => {
  const hrefs = await visibleHrefs(page, '#categorias a[href^="/category/"]')
  expect(hrefs).toHaveLength(6)
  expect(new Set(hrefs).size).toBe(6)
  await expect(section(page).getByRole('link', { name: 'Ver todas las joyas' })).toHaveAttribute(
    'href',
    '/catalog'
  )
})

test('has no visible title but keeps its accessible name', async ({ page }) => {
  await expect(section(page)).toBeVisible()
  const heading = section(page).getByRole('heading', { name: 'Categorías' })
  // sr-only: in the accessibility tree, 1px in the layout.
  expect((await heading.boundingBox())?.height ?? 0).toBeLessThanOrEqual(1)
})

test('Cadenas leads; the other 5 (Anillos and Aretes first) are in the rail', async ({ page }) => {
  expect(await visibleHrefs(page, '[data-category-bento] a[href^="/category/"]')).toEqual([
    '/category/cadenas',
  ])
  const railLinks = await visibleHrefs(page, '[data-category-rail] a')
  expect(railLinks.slice(0, 2)).toEqual(['/category/anillos', '/category/aretes'])
  expect(railLinks).toHaveLength(5)
})

test('the editorial block is text only', async ({ page }) => {
  const editorial = section(page).locator('[data-category-editorial]')
  await expect(editorial).toBeVisible()
  await expect(editorial.locator('img')).toHaveCount(0)
  await expect(editorial.locator('p').first()).not.toBeEmpty()
})

test('"Ver todas las joyas" sits below the rail', async ({ page }) => {
  const link = (await section(page)
    .getByRole('link', { name: 'Ver todas las joyas' })
    .boundingBox())!
  const railBox = (await rail(page).boundingBox())!
  expect(link.y).toBeGreaterThanOrEqual(railBox.y + railBox.height)
})

test('every category name uses the display face (Cormorant)', async ({ page }) => {
  const fonts = await section(page)
    .locator('[data-category-label]')
    .evaluateAll((labels) =>
      labels.filter((l) => l.checkVisibility()).map((l) => getComputedStyle(l).fontFamily)
    )
  expect(fonts.length).toBe(6)
  for (const f of fonts) expect(f).toMatch(/Cormorant/)
})

test('category names sit on a plate at the bottom left of the photo', async ({ page }) => {
  const tile = section(page).locator('[data-category-bento] a').first()
  const img = (await tile.locator('img').boundingBox())!
  const label = (await tile.locator('[data-category-label]').boundingBox())!
  expect(label.x - img.x).toBeLessThanOrEqual(1)
  expect(img.y + img.height - (label.y + label.height)).toBeLessThanOrEqual(1)
  expect(label.width).toBeLessThan(img.width / 2)
})

test('the rail scrolls sideways without widening the page', async ({ page }) => {
  const { max } = await railScroll(page)
  expect(max).toBeGreaterThan(0)
  const pageOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth
  )
  expect(pageOverflow).toBeLessThanOrEqual(0)
})

test('the next rail card peeks in, so the rail reads as scrollable', async ({ page }) => {
  const box = await rail(page).boundingBox()
  const cards = await rail(page)
    .locator('li')
    .evaluateAll((items) => items.map((li) => li.getBoundingClientRect().right))
  // One card is cut by the right edge: partly in view, partly out.
  const cut = cards.find(
    (right) => right > box!.x + box!.width && right - 120 < box!.x + box!.width
  )
  expect(cut).toBeDefined()
})

test('a keyboard user tabbing to a hidden card brings it into view', async ({ page }) => {
  const last = rail(page).locator('a').last()
  await last.focus()
  await expect
    .poll(async () => {
      const r = await rail(page).boundingBox()
      const c = await last.boundingBox()
      return c!.x + c!.width <= r!.x + r!.width + 1
    })
    .toBe(true)
})

test('honours reduced motion: smooth scrolling only without it', async ({ page }) => {
  expect(await rail(page).evaluate((el) => getComputedStyle(el).scrollBehavior)).toBe('smooth')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  expect(await rail(page).evaluate((el) => getComputedStyle(el).scrollBehavior)).toBe('auto')
})

test.describe('desktop', () => {
  test.beforeEach(() => test.skip(test.info().project.name !== 'desktop', 'desktop layout'))

  test('bento cells stay close to the 4:5 photos (no strip crops)', async ({ page }) => {
    const ratios = await section(page)
      .locator('[data-category-bento] a img')
      .evaluateAll((imgs) =>
        imgs
          .filter((i) => i.checkVisibility())
          .map((i) => i.getBoundingClientRect().width / i.getBoundingClientRect().height)
      )
    for (const r of ratios) expect(r).toBeLessThanOrEqual(1.45)
  })

  test('the bento stays a band, not a full screen: at most 560 px tall', async ({ page }) => {
    const box = await section(page).locator('[data-category-bento]').boundingBox()
    expect(box!.height).toBeLessThanOrEqual(560)
  })

  test('Cadenas shares the row with the text, centred vertically and set apart', async ({
    page,
  }) => {
    const cadenas = (await section(page).locator('[data-category-bento] a').first().boundingBox())!
    const text = (await section(page).locator('[data-category-editorial] > div').boundingBox())!
    expect(text.x - (cadenas.x + cadenas.width)).toBeGreaterThanOrEqual(56)
    const mid = (b: { y: number; height: number }) => b.y + b.height / 2
    expect(Math.abs(mid(text) - mid(cadenas))).toBeLessThanOrEqual(4)
  })

  test('the arrows sit below the rail, on the row of "Ver todas las joyas"', async ({ page }) => {
    const next = (await section(page).getByRole('button', { name: 'Siguientes' }).boundingBox())!
    const link = (await section(page)
      .getByRole('link', { name: 'Ver todas las joyas' })
      .boundingBox())!
    const railBox = (await rail(page).boundingBox())!
    expect(next.y).toBeGreaterThanOrEqual(railBox.y + railBox.height)
    expect(Math.abs(next.y + next.height / 2 - (link.y + link.height / 2))).toBeLessThanOrEqual(4)
  })

  test('arrows move the rail and switch off at each end', async ({ page }) => {
    const prev = section(page).getByRole('button', { name: 'Anteriores' })
    const next = section(page).getByRole('button', { name: 'Siguientes' })
    await expect(prev).toBeDisabled()
    await expect(next).toBeEnabled()

    await next.click()
    await expect.poll(async () => (await railScroll(page)).left).toBeGreaterThan(0)
    await expect(prev).toBeEnabled()

    await rail(page).evaluate((el) => el.scrollTo({ left: el.scrollWidth, behavior: 'instant' }))
    await expect(next).toBeDisabled()
  })
})

test.describe('mobile', () => {
  test.beforeEach(() => test.skip(test.info().project.name === 'desktop', 'mobile layout'))

  test('the text sits above the Cadenas card', async ({ page }) => {
    const text = (await section(page).locator('[data-category-editorial]').boundingBox())!
    const cadenas = (await section(page).locator('[data-category-bento] a').first().boundingBox())!
    expect(text.y + text.height).toBeLessThanOrEqual(cadenas.y)
  })

  test('hides the arrows: the rail is swiped', async ({ page }) => {
    await expect(section(page).getByRole('button', { name: 'Siguientes' })).toBeHidden()
  })
})
