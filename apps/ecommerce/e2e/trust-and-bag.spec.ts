import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test, type Page } from '@playwright/test'

const PRODUCT = `/products/${readdirSync(join('dist', 'products'))[0]}`
const trust = (page: Page) => page.getByRole('region', { name: 'Oro 18K certificado' })
const bodyText = (page: Page) => page.locator('body').innerText()

test.describe('trust strip', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('sits right under the hero, before the categories', async ({ page }) => {
    await expect(trust(page)).toHaveCount(1)
    const before = await page.evaluate(() =>
      document.querySelector('#categorias')?.previousElementSibling?.getAttribute('aria-labelledby')
    )
    expect(before).toBe('oro-18k')
  })

  test('promises the certificate and a lifetime warranty, terms stay out of the home', async ({
    page,
  }) => {
    await expect(trust(page)).toContainText('certificado')
    await expect(trust(page)).toContainText('Garantía de por vida')
    await expect(trust(page)).not.toContainText('750')
    await expect(trust(page)).not.toContainText(/broches|soldaduras|engastes/)
    expect(await bodyText(page)).not.toContain('12 meses')
  })

  test('each promise carries one decorative icon', async ({ page }) => {
    await expect(trust(page).locator('svg[aria-hidden="true"]')).toHaveCount(2)
  })

  test('is a compact strip, not a full section', async ({ page }, info) => {
    const box = await trust(page).boundingBox()
    expect(box!.height).toBeLessThan(info.project.name === 'desktop' ? 200 : 360)
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth
    )
    expect(overflow).toBeLessThanOrEqual(0)
  })
})

test.describe('the cart is called "Mi bolsa"; paths stay /cart', () => {
  for (const path of ['/', PRODUCT, '/cart']) {
    test(`no visible "carrito" on ${path}`, async ({ page }) => {
      await page.goto(path)
      await page.waitForLoadState('networkidle')
      expect(await bodyText(page)).not.toMatch(/carrito/i)
    })
  }

  test('the bag button, sheet and checkout use the new name', async ({ page }) => {
    await page.goto(PRODUCT)
    // Islands hydrate late under load: retry each click until it took effect.
    await expect(async () => {
      await page.getByRole('button', { name: 'Añadir a la bolsa' }).first().click()
      await expect(page.getByRole('button', { name: 'Mi bolsa (1)' }).first()).toBeAttached({
        timeout: 1000,
      })
    }).toPass()

    await page.goto('/')
    const sheet = page.getByRole('dialog', { name: 'Mi bolsa' })
    await expect(async () => {
      await page.getByRole('button', { name: 'Mi bolsa (1)' }).first().click()
      await expect(sheet).toBeVisible({ timeout: 1000 })
    }).toPass()
    await expect(sheet).toContainText(/garantía de por vida/i)
    // Same 4:5 as the product card, whatever the height of the row.
    const thumb = (await sheet.locator('a[aria-hidden="true"]').first().boundingBox())!
    expect(thumb.width / thumb.height).toBeCloseTo(0.8, 1)
    await expect(sheet.getByRole('link', { name: 'Finalizar pedido' })).toHaveAttribute(
      'href',
      '/cart'
    )

    await page.goto('/cart')
    await expect(page).toHaveURL(/\/cart$/)
    await expect(page).toHaveTitle(/^Mi bolsa \|/)
  })

  test('the bag trigger is a native button that falls back to /cart without JS', async ({
    page,
    request,
  }) => {
    const html = await (await request.get('/')).text()
    // Server HTML: a submit button wired to a GET form whose action is /cart; no role="button" hacks.
    expect(html).toMatch(/<form[^>]*action="\/cart"[^>]*method="get"/)
    expect(html).toMatch(/<button[^>]*type="submit"[^>]*aria-label="Mi bolsa"/)
    expect(html).not.toMatch(/role="button"[^>]*aria-label="Mi bolsa"/)
    await page.goto('/')
    const trigger = page.locator('button[aria-label^="Mi bolsa"]').first()
    await expect(trigger).toHaveAttribute('aria-haspopup', 'dialog')
  })

  test('without JavaScript the bag trigger still takes you to /cart', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false })
    const page = await context.newPage()
    await page.goto('/')
    await page.locator('button[aria-label^="Mi bolsa"]:visible').first().click()
    await expect(page).toHaveURL(/\/cart/)
    await context.close()
  })

  test('once hydrated, the bag trigger opens the sheet with the Space key, like any button', async ({
    page,
  }) => {
    await page.goto('/')
    // Wait for the nav island to hydrate (Astro drops `ssr`); before that, Space submits to /cart.
    await page.waitForFunction(() =>
      [...document.querySelectorAll('button[aria-label^="Mi bolsa"]')].some(
        (b) => b.checkVisibility() && !b.closest('astro-island')?.hasAttribute('ssr')
      )
    )
    await page.locator('button[aria-label^="Mi bolsa"]:visible').first().focus()
    await page.keyboard.press('Space')
    await expect(page.getByRole('dialog', { name: 'Mi bolsa' })).toBeVisible()
    await expect(page).toHaveURL(/\/$/)
  })

  test('an empty bag says so', async ({ page }) => {
    await page.goto('/')
    const sheet = page.getByRole('dialog', { name: 'Mi bolsa' })
    // The nav is an idle island: retry the click until it has hydrated.
    await expect(async () => {
      await page.getByRole('button', { name: 'Mi bolsa' }).first().click()
      await expect(sheet).toBeVisible({ timeout: 1000 })
    }).toPass()
    await expect(sheet).toContainText('Tu bolsa está vacía')
  })
})
