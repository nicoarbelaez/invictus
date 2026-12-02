import { describe, expect, it } from 'vitest'
import { SITE_URL } from '@/config/site'
import { formatCurrency } from '@/utils/formatters/currency'
import { buildOrderMessage, type CartLine } from './checkout-utils'

const form = {
  email: 'ana@example.com',
  fullName: 'Ana Pérez',
  phone: '+57 300 000 0000',
  address: 'Calle 10 # 5-20',
  city: 'Cali',
  department: 'Valle del Cauca',
}

const items: CartLine[] = [
  {
    productId: 'p1',
    slug: 'cadena-gucci-50',
    title: 'Cadena Gucci',
    price: 1250000,
    quantity: 2,
    variant: 'Largo: 50 cm',
  },
  { productId: 'p2', slug: 'topos-esfera-5', title: 'Topos esfera', price: 480000, quantity: 1 },
  { productId: 'p3', title: 'Dije sin enlace', price: 300000, quantity: 1 },
]

describe('buildOrderMessage', () => {
  it('lists every piece with variant, unit price, URL and the total', () => {
    const message = buildOrderMessage(
      form,
      items,
      'cod',
      'mercadopago',
      'Invictus',
      'https://example.com/cart'
    )

    expect(message).toBe(
      [
        'Hola Invictus, quiero realizar el siguiente pedido:',
        '',
        '*Mis datos*',
        '- Nombre: Ana Pérez',
        '- Correo: ana@example.com',
        '- Teléfono: +57 300 000 0000',
        '',
        '*Productos*',
        '1. Cadena Gucci',
        '   Variante: Largo: 50 cm',
        `   2 x ${formatCurrency(1250000)} = ${formatCurrency(2500000)}`,
        `   ${SITE_URL}/products/cadena-gucci-50`,
        '',
        '2. Topos esfera',
        `   1 x ${formatCurrency(480000)} = ${formatCurrency(480000)}`,
        `   ${SITE_URL}/products/topos-esfera-5`,
        '',
        '3. Dije sin enlace',
        `   1 x ${formatCurrency(300000)} = ${formatCurrency(300000)}`,
        '',
        `*Total estimado: ${formatCurrency(3280000)}*`,
        '_(El costo de envío se calcula aparte)_',
        '',
        '*Dirección de entrega*',
        '- Calle 10 # 5-20',
        '- Cali, Valle del Cauca',
        '',
        '*Método de pago:* Pago contra entrega',
        '',
        '*Página de origen:*',
        'https://example.com/cart',
      ].join('\n')
    )
  })

  it('names the card provider when paying by card', () => {
    const message = buildOrderMessage(form, items, 'card', 'wompi', 'Invictus', '')

    expect(message).toContain('*Método de pago:* Tarjeta — Wompi')
    expect(message).not.toContain('Página de origen')
  })
})
