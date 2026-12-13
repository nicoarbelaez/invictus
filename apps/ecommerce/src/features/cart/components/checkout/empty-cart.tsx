import { Button } from '@/components/ui/button'

export function EmptyCart() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-24 text-center md:py-32">
      <h1 className="font-heading text-[28px] font-medium md:text-4xl">Tu carrito está vacío</h1>
      <p className="text-muted-foreground max-w-sm text-[15px] leading-relaxed md:text-base">
        Explora la colección de oro 18K y agrega las piezas que quieras pedir.
      </p>
      <Button asChild size="lg" className="mt-2">
        <a href="/">Ver colección</a>
      </Button>
    </div>
  )
}
