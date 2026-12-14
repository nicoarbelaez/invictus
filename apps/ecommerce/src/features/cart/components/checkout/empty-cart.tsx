import { Button } from '@/components/ui/button'

export function EmptyCart() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-24 text-center md:py-32">
      <h1 className="type-page">Tu bolsa está vacía</h1>
      <p className="text-muted-foreground max-w-sm text-[15px] leading-relaxed md:text-base">
        Explora la colección de oro 18K y agrega las piezas que quieras pedir.
      </p>
      <Button asChild size="lg" className="mt-2">
        <a href="/catalog">Ver colección</a>
      </Button>
    </div>
  )
}
