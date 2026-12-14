import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test, type Page } from '@playwright/test'

const PRODUCT = `/products/${readdirSync(join('dist', 'products'))[0]}`
const HEADING = 'Complementa tu pedido'

async function addToBagAndOpenCart(page: Page) {
  await page.goto(PRODUCT)
  await expect(async () => {
    await page.getByRole('button', { name: 'Añadir a la bolsa' }).first().click()
    await expect(page.getByRole('button', { name: /Mi bolsa \(1\)/ }).first()).toBeAttached({
      timeout: 1000,
    })
  }).toPass()
  await page.goto('/cart')
}

const section = (page: Page) => page.getByRole('region', { name: HEADING })

test.describe('mobile', () => {
  test.beforeEach(() => test.skip(test.info().project.name === 'desktop', 'mobile only'))

  test('drawer still opens by itself, and the same section also sits inline below', async ({
    page,
  }) => {
    await addToBagAndOpenCart(page)
    const drawer = page.getByRole('dialog', { name: HEADING })
    await expect(drawer).toBeVisible({ timeout: 5000 })
    await drawer.getByRole('button', { name: 'Cerrar sugerencias' }).click()
    await expect(drawer).toBeHidden()

    const inline = section(page)
    await expect(inline).toBeVisible()
    await expect(inline.getByRole('heading', { name: HEADING })).toBeVisible()
    expect(await inline.locator('a[href^="/products/"]').count()).toBeGreaterThanOrEqual(2)

    const formBottom = await page
      .locator('form:not([hidden])')
      .evaluate((f) => f.getBoundingClientRect().bottom)
    const inlineTop = await inline.evaluate((s) => s.getBoundingClientRect().top)
    expect(inlineTop).toBeGreaterThanOrEqual(formBottom)
  })
})

test.describe('desktop', () => {
  test.beforeEach(() => test.skip(test.info().project.name !== 'desktop', 'desktop only'))

  test('shows the inline section and never opens the drawer', async ({ page }) => {
    await addToBagAndOpenCart(page)
    await expect(section(page)).toBeVisible()
    await page.waitForTimeout(1500)
    await expect(page.getByRole('dialog')).toHaveCount(0)
  })
})
