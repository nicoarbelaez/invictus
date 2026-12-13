import * as React from 'react'
import { Expand, Maximize, Pause, Play, Volume2, VolumeX } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { cldPoster, cldVideo } from '@/lib/media'
import { cn } from '@/lib/utils'
import { ProductVideoDialog } from './product-video-dialog'

type ProductVideoProps = {
  src: string
  /** Fallback frame when the source is not a Cloudinary video. */
  cover?: string
  /** True while this slide is the selected one. */
  active: boolean
  className?: string
}

export function formatTime(seconds: number) {
  const s = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

const iconButton =
  'text-white hover:bg-white/20 hover:text-white focus-visible:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'

/** Muted looping inline player: autoplays only while selected and on screen. */
export function ProductVideo({ src, cover, active, className }: ProductVideoProps) {
  const box = React.useRef<HTMLDivElement>(null)
  const video = React.useRef<HTMLVideoElement>(null)
  const [onScreen, setOnScreen] = React.useState(false)
  const [userPaused, setUserPaused] = React.useState(false)
  const [playing, setPlaying] = React.useState(false)
  const [muted, setMuted] = React.useState(true)
  const [volume, setVolume] = React.useState(1)
  const [time, setTime] = React.useState(0)
  const [duration, setDuration] = React.useState(0)
  const [expanded, setExpanded] = React.useState(false)
  const poster = cldPoster(src) ?? cover
  // Not rendered, so the server/client difference cannot cause a hydration mismatch.
  const [reduced] = React.useState(
    () =>
      typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )

  React.useEffect(() => {
    const el = box.current
    if (!el) return
    const io = new IntersectionObserver(([entry]) => setOnScreen(entry.intersectionRatio >= 0.5), {
      threshold: [0, 0.5],
    })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const shouldPlay = active && onScreen && !userPaused && !expanded && !reduced
  React.useEffect(() => {
    const el = video.current
    if (!el) return
    if (shouldPlay) {
      // Autoplay can be refused (NotAllowedError); the paused UI is the fallback.
      Promise.resolve(el.play()).catch(() => {})
    } else {
      el.pause()
    }
  }, [shouldPlay])

  // Metadata can load before hydration attaches onLoadedMetadata (client:visible), so read it now.
  React.useEffect(() => {
    const el = video.current
    if (el && el.readyState >= 1) {
      setDuration(el.duration)
      setTime(el.currentTime)
    }
  }, [])

  React.useEffect(() => {
    if (!video.current) return
    video.current.muted = muted
    video.current.volume = volume
  }, [muted, volume])

  const toggle = () => {
    const el = video.current
    if (!el) return
    if (el.paused) {
      setUserPaused(false)
      Promise.resolve(el.play()).catch(() => {})
    } else {
      setUserPaused(true)
      el.pause()
    }
  }

  const fullscreen = () => {
    const el = video.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null
    if (box.current?.requestFullscreen) void box.current.requestFullscreen().catch(() => {})
    else el?.webkitEnterFullscreen?.()
  }

  return (
    <>
      <div
        ref={box}
        onClick={() => setExpanded(true)}
        className={cn(
          'group/video relative size-full cursor-pointer overflow-hidden bg-black',
          className
        )}
      >
        {poster && (
          <img
            src={poster}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 size-full scale-110 object-cover blur-2xl"
          />
        )}
        <video
          ref={video}
          muted
          loop
          playsInline
          preload="metadata"
          poster={poster}
          src={cldVideo(src)}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
          onDurationChange={(e) => setDuration(e.currentTarget.duration)}
          className="relative block size-full object-contain"
        />

        <div
          data-no-drag
          onClick={(e) => e.stopPropagation()}
          className="absolute inset-x-0 bottom-0 flex items-center gap-1 bg-linear-to-t from-black/70 to-transparent px-2 pt-8 pb-2 text-white"
        >
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={playing ? 'Pausar' : 'Reproducir'}
            onClick={toggle}
            className={iconButton}
          >
            {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
          </Button>
          <input
            type="range"
            aria-label="Progreso del video"
            min={0}
            max={Number.isFinite(duration) ? duration : 0}
            step={0.1}
            value={time}
            onChange={(e) => {
              const t = Number(e.target.value)
              if (video.current) video.current.currentTime = t
              setTime(t)
            }}
            className="h-6 min-w-0 flex-1 cursor-pointer accent-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          />
          <span className="shrink-0 text-xs tabular-nums">
            {formatTime(time)} / {formatTime(duration)}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={muted ? 'Activar sonido' : 'Silenciar'}
            onClick={() => setMuted((m) => !m)}
            className={iconButton}
          >
            {muted ? <VolumeX aria-hidden="true" /> : <Volume2 aria-hidden="true" />}
          </Button>
          {/* iOS ignores element volume, so the slider is desktop-only. */}
          <input
            type="range"
            aria-label="Volumen"
            min={0}
            max={1}
            step={0.05}
            value={muted ? 0 : volume}
            onChange={(e) => {
              const v = Number(e.target.value)
              setVolume(v)
              setMuted(v === 0)
            }}
            className="h-6 w-16 cursor-pointer accent-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white max-md:hidden"
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Pantalla completa"
            onClick={fullscreen}
            className={iconButton}
          >
            <Maximize aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Ver en grande"
            onClick={() => setExpanded(true)}
            className={iconButton}
          >
            <Expand aria-hidden="true" />
          </Button>
        </div>
      </div>

      <ProductVideoDialog src={src} poster={poster} open={expanded} onOpenChange={setExpanded} />
    </>
  )
}
