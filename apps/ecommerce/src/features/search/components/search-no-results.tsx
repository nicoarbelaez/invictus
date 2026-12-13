import { MessageCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Chip } from '@/components/ui/chip'
import { buildWhatsAppUrl } from '@/features/cart/utils/checkout-utils'
import type { SearchCategory } from '@/features/search/domain/search-doc'

/** Plain "nothing found" plus ways out: categories and WhatsApp (DESIGN.md §5 Búsqueda). */
export function SearchNoResults({
  query,
  categories,
}: {
  query: string
  categories: SearchCategory[]
}) {
  return (
    <div className="flex flex-col gap-5">
      <p className="text-base">
        No encontramos piezas para <span className="font-semibold">«{query.trim()}»</span>.
      </p>
      {categories.length > 0 && (
        <nav aria-label="Categorías" className="flex flex-col gap-2">
          <p className="text-muted-foreground text-xs">Explora por categoría</p>
          <ul className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <li key={c.slug}>
                <Chip asChild variant="media">
                  <a href={`/category/${c.slug}`}>
                    {c.image ? (
                      <img
                        src={c.image.replace(/-800\.webp$/, '-400.webp')}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        className="bg-surface size-8 rounded-full object-cover"
                      />
                    ) : (
                      <span className="size-1" />
                    )}
                    {c.label}
                  </a>
                </Chip>
              </li>
            ))}
          </ul>
        </nav>
      )}
      <Button
        type="button"
        variant="link"
        onClick={() => {
          // The URL depends on the device (app link vs web), so it is built on click.
          window.open(
            buildWhatsAppUrl(`Hola, busco «${query.trim()}» en la tienda Invictus`),
            '_blank',
            'noopener'
          )
        }}
        className="w-fit gap-2"
      >
        <MessageCircle className="size-4" strokeWidth={1.5} aria-hidden="true" />
        Preguntar por WhatsApp
      </Button>
    </div>
  )
}
