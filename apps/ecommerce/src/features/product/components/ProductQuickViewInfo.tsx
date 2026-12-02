import * as React from 'react'
import { Award, MessageCircle, ShieldCheck, Truck } from 'lucide-react'

import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { formatCurrency } from '@/utils/formatters/currency'
import { buildWhatsAppUrl } from '@/features/cart/utils/checkout-utils'

import { useProductCard } from '@/features/product/context'
import { useProductActions } from '@/features/product/hooks'
import type { Product, ProductMeasurement } from '@/features/product/domain'
import { formatGold, formatProductMeta, whatsAppProductMessage, withVariant } from './product-meta'

function formatMeasurement(m: ProductMeasurement): string {
  switch (m.type) {
    case 'length':
      return `${m.value} ${m.unit}`
    case 'diameter':
      return `Ø ${m.value} mm`
    case 'ring-size':
      return `Talla ${m.value}${m.system ? ` (${m.system})` : ''}`
    case 'dimensions':
      return `${m.width} × ${m.height} ${m.unit}`
  }
}

const VARIANT_LABEL: Partial<Record<ProductMeasurement['type'], string>> = {
  length: 'Largo',
  'ring-size': 'Talla',
}

function Specs({ product }: { product: Product }) {
  const rows = [
    ['Material', formatGold(product)],
    [
      'Peso',
      product.metal?.weightGrams && `${product.metal.weightGrams.toLocaleString('es-CO')} g`,
    ],
    ['Medida', product.measurement && formatMeasurement(product.measurement)],
    ['Piedra', product.gemstone?.name],
    ['Referencia', product.commercial?.sku],
  ].filter((row): row is [string, string] => Boolean(row[1]))

  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
      {rows.map(([label, value]) => (
        <React.Fragment key={label}>
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="tabular-nums">{value}</dd>
        </React.Fragment>
      ))}
    </dl>
  )
}

interface Props {
  /** `page` renders the h1, the accordion and the mobile sticky bar; `dialog` stays compact. */
  mode?: 'page' | 'dialog'
}

export function ProductQuickViewInfo({ mode = 'dialog' }: Props) {
  const { product } = useProductCard()
  const isPage = mode === 'page'

  const variants = product.variants?.filter((v) => v.active !== false) ?? []
  // Preselect the base variant (no price override) so the shown price matches the listing.
  const [variantId, setVariantId] = React.useState(
    () => (variants.find((v) => !v.price) ?? variants[0])?.id
  )
  const selected = withVariant(
    product,
    variants.find((v) => v.id === variantId)
  )
  const { onAddToCart, finalPrice } = useProductActions(selected)

  const soldOut = !!product.commercial?.soldOut
  const price = formatCurrency(finalPrice)
  const variantLabel = (product.measurement && VARIANT_LABEL[product.measurement.type]) ?? 'Opción'
  const { certificate, warrantyMonths } = product.trust ?? {}

  const askOnWhatsApp = () => {
    const url = new URL(`/products/${product.slug}`, window.location.origin).href
    window.open(
      buildWhatsAppUrl(whatsAppProductMessage(selected, url)),
      '_blank',
      'noopener,noreferrer'
    )
  }

  const addButton = (className?: string) => (
    <Button
      type="button"
      size="lg"
      className={cn('w-full', className)}
      disabled={soldOut}
      onClick={() => onAddToCart(1)}
    >
      {soldOut ? 'Agotado' : 'Añadir al carrito'}
    </Button>
  )

  const Title = isPage ? 'h1' : 'h2'

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Title className="font-heading text-[26px] leading-tight font-normal md:text-[32px]">
          {product.title}
        </Title>
        <p className="text-muted-foreground text-[13px]">{formatProductMeta(product)}</p>
        <p className="pt-1 text-[22px] font-semibold tabular-nums md:text-2xl">{price}</p>
      </div>

      {variants.length > 0 && (
        <fieldset>
          <legend className="mb-3 text-sm font-medium">{variantLabel}</legend>
          <div className="flex flex-wrap gap-2">
            {variants.map((v) => (
              <button
                key={v.id}
                type="button"
                aria-pressed={v.id === variantId}
                onClick={() => setVariantId(v.id)}
                className={cn(
                  'border-border bg-surface focus-visible:ring-ring/50 h-10 rounded-full border px-4 text-sm tabular-nums transition-colors outline-none focus-visible:ring-3 motion-reduce:transition-none',
                  v.id === variantId
                    ? 'border-foreground ring-foreground ring-1'
                    : 'hover:border-foreground/40'
                )}
              >
                {v.name}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <div className="space-y-3">
        {addButton()}
        <Button type="button" variant="link" className="mx-auto flex" onClick={askOnWhatsApp}>
          <MessageCircle className="text-gold" aria-hidden="true" />
          Preguntar por WhatsApp
        </Button>
      </div>

      <ul className="border-border space-y-3 border-t pt-6 text-sm">
        {certificate && (
          <li className="flex items-center gap-3">
            <ShieldCheck className="text-gold size-5 shrink-0" aria-hidden="true" />
            {certificate}
          </li>
        )}
        {warrantyMonths && (
          <li className="flex items-center gap-3">
            <Award className="text-gold size-5 shrink-0" aria-hidden="true" />
            Garantía de {warrantyMonths} meses
          </li>
        )}
        <li className="flex items-center gap-3">
          <Truck className="text-gold size-5 shrink-0" aria-hidden="true" />
          Envío nacional e internacional
        </li>
      </ul>

      {isPage ? (
        <Accordion type="multiple" className="border-border border-y">
          <AccordionItem value="specs">
            <AccordionTrigger className="py-4 text-[15px]">Especificaciones</AccordionTrigger>
            <AccordionContent className="pb-4">
              <Specs product={product} />
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="care">
            <AccordionTrigger className="py-4 text-[15px]">Cuidados</AccordionTrigger>
            <AccordionContent className="text-muted-foreground pb-4 leading-relaxed">
              Guarda la pieza por separado en su estuche para evitar rayones. Retírala antes de
              nadar, hacer ejercicio o usar perfumes y productos de limpieza. Límpiala con un paño
              suave y seco.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="shipping">
            <AccordionTrigger className="py-4 text-[15px]">Envíos y garantía</AccordionTrigger>
            <AccordionContent className="text-muted-foreground pb-4 leading-relaxed">
              Enviamos a todo Colombia y al exterior, con número de guía para seguir el pedido.
              {warrantyMonths && ` Cada pieza tiene garantía escrita de ${warrantyMonths} meses.`}
              {certificate && ` Incluye ${certificate.toLowerCase()}.`}
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      ) : (
        <Button asChild variant="link" className="px-0">
          <a href={`/products/${product.slug}`}>Ver ficha completa</a>
        </Button>
      )}

      {isPage && (
        <div className="border-border bg-background fixed inset-x-0 bottom-0 z-40 flex items-center gap-4 border-t px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden">
          <p className="shrink-0 text-base font-semibold tabular-nums">{price}</p>
          {addButton('flex-1')}
        </div>
      )}
    </div>
  )
}
