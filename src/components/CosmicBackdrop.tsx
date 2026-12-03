import { useEffect, useRef } from 'react'

/**
 * A slow, looping cosmic visual behind a meditation. Muted and inline so phones allow autoplay.
 * People who prefer reduced motion see a still frame instead.
 */
export default function CosmicBackdrop({ paused }: { paused?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null)
  const still = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
  useEffect(() => {
    const v = ref.current
    if (!v) return
    if (paused) v.pause(); else v.play().catch(() => {})
  }, [paused])
  return (
    <div className="backdrop" aria-hidden="true">
      {still
        ? <img src="/media/cosmic-loop-poster.jpg" alt="" />
        : <video ref={ref} src="/media/cosmic-loop.mp4" poster="/media/cosmic-loop-poster.jpg" autoPlay muted loop playsInline preload="auto" />}
      <div className="backdrop-shade" />
    </div>
  )
}
