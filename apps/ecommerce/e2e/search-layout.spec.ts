import { expect, test, type Page } from '@playwright/test'

/** Elements inside `root` whose box sticks out of it horizontally (1px tolerance). */
async function overflowing(page: Page, root: string, items: string) {
  return page.evaluate(
    ([rootSel, itemSel]) => {
      const box = document.querySelector(rootSel)!.getBoundingClientRect()
      return [...document.querySelectorAll(`${rootSel} :is(${itemSel})`)]
        .filter((el) => {
          const r = el.getBoundingClientRect()
          return r.width > 0 && (r.left < box.left - 1 || r.right > box.right + 1)
        })
        .map((el) => el.textContent?.trim().slice(0, 40))
    },
    [root, items] as const
  )
}

async function openSearch(page: Page, query = '') {
  await page.goto('/')
  const input = page.getByRole('combobox')
  // The nav hydrates on idle; retry the click until the panel is there.
  await expect(async () => {
    await page.getByRole('button', { name: 'Buscar' }).first().click()
    await expect(input).toBeVisible({ timeout: 1000 })
  }).toPass()
  await expect(input).toBeFocused()
  if (query) await input.fill(query)
  // Wait for the index: the count line or the no-results message appears.
  if (query) await expect(page.getByText(/piezas?$|No encontramos piezas/).first()).toBeVisible()
  else
    await expect(
      page.locator('[data-slot=sheet-content]').getByText('Lo más vendido')
    ).toBeVisible()
}

const SHEET = '[data-slot=sheet-content]'
const SCROLL = '[data-testid=search-scroll]'

for (const query of ['', 'anillo', 't', 'zxqvbn']) {
  test(`search panel does not overflow (query "${query}")`, async ({ page }) => {
    await openSearch(page, query)
    const scroll = page.locator(SCROLL)
    const [scrollWidth, clientWidth] = await scroll.evaluate((el) => [
      el.scrollWidth,
      el.clientWidth,
    ])
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth)
    expect(await overflowing(page, SCROLL, '[cmdk-item], [cmdk-item] > *, a, button')).toEqual([])
    expect(await overflowing(page, SHEET, 'input, [data-slot=sheet-title]')).toEqual([])
    expect(await overflowing(page, 'body', '[data-slot=sheet-content]')).toEqual([])
  })
}

test('title and input stay fixed while results scroll', async ({ page }) => {
  await openSearch(page, 'oro')
  const title = page.locator('[data-slot=sheet-title]')
  const before = await title.boundingBox()
  await page.locator(SCROLL).evaluate((el) => el.scrollTo(0, el.scrollHeight))
  expect(await title.boundingBox()).toEqual(before)
  await expect(title).toHaveText('Buscar')
  await expect(page.getByRole('combobox')).toBeInViewport()
})

test('product prices share one right edge', async ({ page }) => {
  await openSearch(page)
  const rights = await page
    .locator('[cmdk-item] [data-testid=search-price]')
    .evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().right)))
  expect(rights.length).toBeGreaterThan(1)
  expect(new Set(rights).size).toBe(1)
})

test('category chips wrap instead of scrolling sideways', async ({ page }) => {
  await openSearch(page)
  const group = page
    .locator('[cmdk-group]', { hasText: 'Categorías' })
    .locator('[cmdk-group-items]')
  const [scrollWidth, clientWidth] = await group.evaluate((el) => [el.scrollWidth, el.clientWidth])
  expect(scrollWidth).toBeLessThanOrEqual(clientWidth)
})

test('/search page does not overflow', async ({ page }) => {
  await page.goto('/search?q=cadena')
  await expect(page.getByText(/piezas?$/).first()).toBeVisible()
  const [scrollWidth, innerWidth] = await page.evaluate(() => [
    document.documentElement.scrollWidth,
    window.innerWidth,
  ])
  expect(scrollWidth).toBeLessThanOrEqual(innerWidth)
})

for (const query of ['', 'anillo', 'zxqvbn']) {
  test(`results keep a gap below the input (query "${query}")`, async ({ page }) => {
    await openSearch(page, query)
    const input = await page.locator('[data-slot=input-group]').boundingBox()
    const first = page.locator(`${SCROLL} :is([cmdk-group-heading], [cmdk-item])`).first()
    const box = await first.boundingBox()
    expect(box!.y - (input!.y + input!.height)).toBeGreaterThanOrEqual(12)
  })
}

test('row meta ellipsizes instead of sticking out of the row', async ({ page }) => {
  await page.setViewportSize({ width: 300, height: 700 })
  await openSearch(page, 'anillo')
  const rows = await page.evaluate(() =>
    [...document.querySelectorAll('[cmdk-item] [data-part]')].map((el) => {
      const line = el.parentElement!.getBoundingClientRect()
      const r = el.getBoundingClientRect()
      return {
        ellipsis: getComputedStyle(el).textOverflow,
        inside: r.right <= line.right + 1,
      }
    })
  )
  expect(rows.length).toBeGreaterThan(0)
  for (const row of rows) {
    expect(row.ellipsis).toBe('ellipsis')
    expect(row.inside).toBe(true)
  }
})
