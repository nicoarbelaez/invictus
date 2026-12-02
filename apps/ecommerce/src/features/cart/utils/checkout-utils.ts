import { SITE_URL, WHATSAPP_NUMBER } from '@/config/site'

import { formatCurrency } from '@/utils/formatters/currency'

import { CARD_PROVIDERS, PAYMENT_METHODS } from '@/features/cart/config/checkout.config'

import type { CardProvider, FormState, PaymentMethod } from '@/features/cart/types/checkout.types'

import type { CartItem } from '@/features/cart/store'

/**
 * Cart item plus the optional details a line can carry. The store's CartItem does not
 * persist them yet; when it does, they show up in the cart rows and the WhatsApp message.
 */
export type CartLine = CartItem & {
  variant?: string
  weightGrams?: number
  karat?: number
}

/** "3,2 g · Oro 18K", or undefined when the line carries neither field. */
export function formatLineMeta(line: CartLine): string | undefined {
  const parts = [
    line.weightGrams ? `${line.weightGrams.toLocaleString('es-CO')} g` : undefined,
    line.karat ? `Oro ${line.karat}K` : undefined,
  ].filter(Boolean)
  return parts.length ? parts.join(' · ') : undefined
}

function getCurrentPageUrl() {
  if (typeof window === 'undefined') {
    return undefined
  }

  return window.location.href
}

export function buildOrderMessage(
  form: FormState,
  items: CartLine[],
  paymentMethod: PaymentMethod,
  cardProvider: CardProvider,
  siteName: string,
  sourceUrl = getCurrentPageUrl()
): string {
  const paymentLabel =
    paymentMethod === 'card'
      ? `Tarjeta — ${CARD_PROVIDERS.find((p) => p.value === cardProvider)?.label ?? ''}`
      : (PAYMENT_METHODS.find((m) => m.value === paymentMethod)?.label ?? paymentMethod)

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)

  const itemBlocks = items.map((item, index) =>
    [
      `${index + 1}. ${item.title}`,
      ...(item.variant ? [`   Variante: ${item.variant}`] : []),
      `   ${item.quantity} x ${formatCurrency(item.price)} = ${formatCurrency(item.price * item.quantity)}`,
      ...(item.slug ? [`   ${SITE_URL}/products/${item.slug}`] : []),
    ].join('\n')
  )

  return [
    `Hola ${siteName}, quiero realizar el siguiente pedido:`,
    '',
    '*Mis datos*',
    `- Nombre: ${form.fullName}`,
    `- Correo: ${form.email}`,
    `- Teléfono: ${form.phone}`,
    '',
    '*Productos*',
    itemBlocks.join('\n\n'),
    '',
    `*Total estimado: ${formatCurrency(subtotal)}*`,
    '_(El costo de envío se calcula aparte)_',
    '',
    '*Dirección de entrega*',
    `- ${form.address}`,
    `- ${form.city}, ${form.department}`,
    '',
    `*Método de pago:* ${paymentLabel}`,
    ...(sourceUrl ? ['', '*Página de origen:*', sourceUrl] : []),
  ].join('\n')
}

export function buildWhatsAppUrl(message: string): string {
  const normalized = message.normalize('NFC')

  const encoded = encodeURIComponent(normalized)

  const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)

  if (isMobile) {
    return `whatsapp://send?phone=${WHATSAPP_NUMBER}&text=${encoded}`
  }

  return `https://api.whatsapp.com/send?phone=${WHATSAPP_NUMBER}&text=${encoded}`
}
