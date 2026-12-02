import * as React from 'react'
import { Ruler } from 'lucide-react'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { getSizeGuide } from '@/features/product/size-guides'

/** Opens the size guide of a category. Renders nothing when the category has no guide. `children` is extra custom content. */
export function SizeGuideDialog({
  category,
  children,
}: {
  category: string | undefined
  children?: React.ReactNode
}) {
  const guide = getSizeGuide(category)
  if (!guide) return null

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          className="decoration-gold focus-visible:ring-ring/50 inline-flex items-center gap-2 rounded-sm text-sm underline underline-offset-4 outline-none focus-visible:ring-3"
        >
          <Ruler className="text-gold size-4" aria-hidden="true" />
          Guía de medidas
        </button>
      </DialogTrigger>
      <DialogContent className="max-h-[85dvh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl font-normal">{guide.title}</DialogTitle>
          {guide.description && (
            <DialogDescription className="text-muted-foreground">
              {guide.description}
            </DialogDescription>
          )}
        </DialogHeader>
        {guide.image && (
          <img
            src={guide.image.src}
            alt={guide.image.alt}
            className="bg-background w-full object-contain"
          />
        )}
        {guide.table && (
          <table className="w-full text-left text-sm tabular-nums">
            <thead>
              <tr className="border-border border-b">
                {guide.table.columns.map((c) => (
                  <th key={c} scope="col" className="text-muted-foreground py-2 pr-3 font-medium">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {guide.table.rows.map((row) => (
                <tr key={row.join('|')} className="border-border border-b last:border-0">
                  {row.map((cell, i) => (
                    <td key={i} className="py-2 pr-3">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {guide.notes && (
          <ul className="text-muted-foreground list-disc space-y-1 pl-4">
            {guide.notes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        )}
        {children}
      </DialogContent>
    </Dialog>
  )
}
