'use client'

import { lazy, Suspense, useEffect, useState } from 'react'
import { Loader2, Search, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { iconButtonClass } from '@/components/global/nav'

// cmdk, the panel and the engine stay out of the nav chunk that hydrates on every page.
const loadPanel = () => import('@/features/search/components/search-panel')
// A chunk that no longer exists (after a redeploy) must not take the nav down with it.
const SearchPanel = lazy(() =>
  loadPanel().then(
    (m) => ({ default: m.SearchPanel }),
    () => ({
      default: () => (
        <p className="px-4 py-3 text-sm md:px-6">
          No pudimos cargar el buscador.{' '}
          <a href="/search" className="underline underline-offset-4">
            Ir a la página de búsqueda
          </a>
        </p>
      ),
    })
  )
)

/** Warms the panel code and the index on intent; failures surface inside the panel. */
const preload = () => {
  loadPanel().catch(() => {})
  import('@/features/search/hooks/use-search').then((m) => m.preloadSearch()).catch(() => {})
}

/** `shortcut` (Ctrl/⌘ + K) goes on one instance only: the header mounts a desktop and a mobile one. */
export function NavSearch({ shortcut = false }: { shortcut?: boolean }) {
  const [open, setOpen] = useState(false)

  // Opens only: with the panel open, cmdk uses Ctrl+K to move up, and Esc closes.
  useEffect(() => {
    if (!shortcut) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key?.toLowerCase() !== 'k' || !(event.ctrlKey || event.metaKey)) return
      if (event.shiftKey || event.altKey) return
      event.preventDefault()
      preload()
      setOpen(true)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [shortcut])

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          className="h-10 min-w-10 gap-2 px-2.5 md:px-3"
          aria-label="Buscar"
          aria-keyshortcuts={shortcut ? 'Control+K Meta+K' : undefined}
          onPointerEnter={preload}
          onFocus={preload}
        >
          <Search className="size-5" strokeWidth={1.5} />
          <span className="hidden text-sm font-normal md:inline">Buscar</span>
        </Button>
      </SheetTrigger>

      <SheetContent
        side="top"
        showCloseButton={false}
        aria-describedby={undefined}
        className="bg-background gap-0 overflow-hidden data-[side=top]:h-dvh md:max-h-[80vh] md:data-[side=top]:h-auto"
      >
        <div className="mx-auto flex min-h-0 w-full max-w-7xl flex-1 flex-col pb-2 md:pb-4">
          {/* Title and input stay fixed; only the results below them scroll. */}
          <div className="flex shrink-0 items-center justify-between gap-4 px-4 pt-3 md:px-6 md:pt-5">
            <SheetTitle className="text-sm font-medium">Buscar</SheetTitle>
            <SheetClose asChild>
              <Button variant="ghost" size="icon" className={iconButtonClass} aria-label="Cerrar">
                <X className="size-5" strokeWidth={1.5} />
              </Button>
            </SheetClose>
          </div>
          <Suspense
            fallback={
              <p className="text-muted-foreground flex h-16 items-center gap-2 px-4 text-sm md:px-6">
                <Loader2 className="size-4 animate-spin motion-reduce:animate-none" />
                Cargando buscador…
              </p>
            }
          >
            <SearchPanel />
          </Suspense>
        </div>
      </SheetContent>
    </Sheet>
  )
}
