import * as React from 'react'
import { Volume2, VolumeX, X } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { cldVideo } from '@/lib/media'

type ProductVideoDialogProps = {
  src: string
  poster?: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

const iconButton =
  'absolute z-10 bg-black/40 text-white hover:bg-black/60 hover:text-white focus-visible:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'

/** Reel-style 9:16 viewer. Opens from a user gesture, so it can play with sound. */
export function ProductVideoDialog({ src, poster, open, onOpenChange }: ProductVideoDialogProps) {
  const [muted, setMuted] = React.useState(false)
  const [progress, setProgress] = React.useState(0)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="aspect-[9/16] h-[min(90svh,56rem)] w-[calc(min(90svh,56rem)*9/16)] max-w-[calc(100vw-2rem)] gap-0 overflow-hidden rounded-xl bg-black p-0 sm:max-w-none"
      >
        <DialogTitle className="sr-only">Video del producto</DialogTitle>
        <video
          autoPlay
          loop
          playsInline
          muted={muted}
          poster={poster}
          src={cldVideo(src)}
          onClick={(e) => {
            const el = e.currentTarget
            if (el.paused) void el.play().catch(() => {})
            else el.pause()
          }}
          onTimeUpdate={(e) =>
            setProgress(
              e.currentTarget.duration ? e.currentTarget.currentTime / e.currentTarget.duration : 0
            )
          }
          className="block size-full cursor-pointer object-contain"
        />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-white/30">
          <div className="h-full bg-white" style={{ width: `${progress * 100}%` }} />
        </div>
        <DialogClose asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Cerrar"
            className={`${iconButton} top-3 right-3`}
          >
            <X aria-hidden="true" />
          </Button>
        </DialogClose>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={muted ? 'Activar sonido' : 'Silenciar'}
          onClick={() => setMuted((m) => !m)}
          className={`${iconButton} right-3 bottom-3`}
        >
          {muted ? <VolumeX aria-hidden="true" /> : <Volume2 aria-hidden="true" />}
        </Button>
      </DialogContent>
    </Dialog>
  )
}
