import { useEffect, useRef, useState } from 'react'

/**
 * Counts down from `seconds` while running and calls onEnd once at zero.
 * The count restarts whenever `stepKey` changes (a new step), so a finished step never skips the next one.
 */
export function useCountdown(seconds: number | undefined, running: boolean, stepKey: unknown, onEnd: () => void) {
  const [state, setState] = useState({ key: stepKey, left: seconds ?? 0 })
  const left = state.key === stepKey ? state.left : (seconds ?? 0)
  const endRef = useRef(onEnd)
  useEffect(() => { endRef.current = onEnd })

  useEffect(() => {
    if (!running || seconds === undefined) return
    if (left <= 0) { endRef.current(); return }
    const t = setTimeout(() => setState({ key: stepKey, left: left - 1 }), 1000)
    return () => clearTimeout(t)
  }, [left, running, seconds, stepKey])

  return left
}
