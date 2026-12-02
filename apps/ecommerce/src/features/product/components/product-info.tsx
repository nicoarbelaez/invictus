import * as React from 'react'
import { createPortal } from 'react-dom'
import { Award, ChevronUp, MessageCircle, Minus, Plus, ShieldCheck, Truck } from 'lucide-react'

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
import { ProductCardPrice } from './ProductCardPrice'
import { ProductLikeButton } from './ProductLikeButton'
import { useHydrated } from './use-hydrated'
import { SizeGuideDialog } from './size-guide-dialog'
import { getSizeGuide } from '@/features/product/size-guides'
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

/** Animated expand/collapse (grid-rows 0fr -> 1fr) so the content height needs no measuring. */
function Expandable({ open, children }: { open: boolean; children: React.ReactNode }) {
  return (
    <div
      className={cn(
        'grid transition-[grid-template-rows,opacity] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
        open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
      )}
    >
      <div className="overflow-hidden" inert={!open}>
        {children}
      </div>
    </div>
  )
}

/** Product page purchase column: title, price, variants, CTA, specs, mobile bar and desktop sticky card. */
export function ProductInfo() {
  const { product } = useProductCard()
  const hydrated = useHydrated()
  const blockRef = React.useRef<HTMLDivElement>(null)
  const [blockVisible, setBlockVisible] = React.useState(true)
  const [stickyOpen, setStickyOpen] = React.useState(false)

  // Desktop sticky card shows once less than half of the purchase block is on screen.
  React.useEffect(() => {
    // Observe the whole product section, not the sticky column (which never leaves the screen).
    const el = blockRef.current?.closest('[data-product-section]') ?? blockRef.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setBlockVisible(e.isIntersecting), {
      threshold: 0.5,
    })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Lift the floating WhatsApp bubble above the mobile bottom bar while this page is open.
  React.useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)')
    const root = document.documentElement
    const sync = () =>
      mq.matches
        ? root.style.setProperty('--bottom-bar-offset', '72px')
        : root.style.removeProperty('--bottom-bar-offset')
    sync()
    mq.addEventListener('change', sync)
    return () => {
      mq.removeEventListener('change', sync)
      root.style.removeProperty('--bottom-bar-offset')
    }
  }, [])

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

  const variantPills = (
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
  )

  const hasOptions = variants.length > 0 || !!getSizeGuide(product.category)
  const [mobileOpen, setMobileOpen] = React.useState(false)

  // Shared by the desktop card and the mobile bottom panel.
  const optionsPanel = (
    <div className="space-y-3">
      {variants.length > 0 && (
        <div>
          <p className="mb-2 text-sm font-medium">{variantLabel}</p>
          {variantPills}
        </div>
      )}
      <SizeGuideDialog category={product.category} />
    </div>
  )

  // Portaled to <body>: the sticky column makes a stacking context that sits under the related grid.
  const stickyCard = (
    <div
      aria-hidden={blockVisible}
      inert={blockVisible}
      className={cn(
        'border-border bg-surface fixed top-22 right-6 z-30 hidden w-80 border p-3 shadow-md transition-[opacity,translate,top] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none md:block [html[data-nav-hidden]_&]:top-4',
        blockVisible ? 'pointer-events-none -translate-y-3 opacity-0' : 'translate-y-0 opacity-100'
      )}
    >
      <div className="flex items-center gap-3">
        <img
          src={product.images[0].src}
          alt=""
          className="bg-background size-12 shrink-0 object-cover"
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{product.title}</p>
          <ProductCardPrice
            product={selected}
            className="text-sm"
            priceClassName="text-sm md:text-sm"
          />
        </div>
        <Button
          type="button"
          variant="outline"
          size="icon-lg"
          aria-expanded={stickyOpen}
          aria-label={stickyOpen ? 'Ocultar opciones de compra' : 'Mostrar opciones de compra'}
          onClick={() => setStickyOpen((o) => !o)}
        >
          {stickyOpen ? <Minus aria-hidden="true" /> : <Plus aria-hidden="true" />}
        </Button>
      </div>
      <Expandable open={stickyOpen}>
        <div className="mt-3 space-y-3">
          {optionsPanel}
          <div className="flex items-center gap-2">
            {addButton('flex-1')}
            <ProductLikeButton className="border-border border" />
          </div>
        </div>
      </Expandable>
    </div>
  )

  return (
    <div className="space-y-6">
      <div ref={blockRef} className="space-y-6">
        <div className="space-y-2">
          <h1 className="font-heading text-[26px] leading-tight font-normal md:text-[32px]">
            {product.title}
          </h1>
          <p className="text-muted-foreground text-[13px]">{formatProductMeta(product)}</p>
          <ProductCardPrice
            product={selected}
            className="pt-1"
            priceClassName="text-[22px] md:text-2xl"
          />
        </div>

        {variants.length > 0 && (
          <fieldset>
            <legend className="mb-3 text-sm font-medium">{variantLabel}</legend>
            {variantPills}
          </fieldset>
        )}
        <SizeGuideDialog category={product.category} />

        <div className="space-y-3">
          {addButton()}
          <Button type="button" variant="link" className="mx-auto flex" onClick={askOnWhatsApp}>
            <MessageCircle className="text-gold" aria-hidden="true" />
            Preguntar por WhatsApp
          </Button>
        </div>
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
            Guarda la pieza por separado en su estuche para evitar rayones. Retírala antes de nadar,
            hacer ejercicio o usar perfumes y productos de limpieza. Límpiala con un paño suave y
            seco.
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

      {/* Mobile: fixed bottom bar; with options it expands upward into a panel */}
      <div className="border-border bg-background fixed inset-x-0 bottom-0 z-40 border-t px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden">
        {hasOptions && (
          <Expandable open={mobileOpen}>
            <div className="pb-3">{optionsPanel}</div>
          </Expandable>
        )}
        <div className="flex items-center gap-4">
          {hasOptions ? (
            <button
              type="button"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((o) => !o)}
              className="focus-visible:ring-ring/50 flex shrink-0 items-center gap-2 rounded-sm text-left outline-none focus-visible:ring-3"
            >
              <span className="text-base font-semibold tabular-nums">{price}</span>
              <span className="text-muted-foreground text-sm">Opciones</span>
              <ChevronUp
                className={cn(
                  'text-muted-foreground size-4 transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
                  !mobileOpen && 'rotate-180'
                )}
                aria-hidden="true"
              />
            </button>
          ) : (
            <p className="shrink-0 text-base font-semibold tabular-nums">{price}</p>
          )}
          {addButton('flex-1')}
        </div>
      </div>

      {hydrated && createPortal(stickyCard, document.body)}
    </div>
  )
}
