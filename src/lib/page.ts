import { useEffect, useState, useSyncExternalStore, type RefObject } from 'react'
import { flushSync } from 'react-dom'

const lessMotion = '(prefers-reduced-motion: reduce)'
export const useStill = () =>
  useSyncExternalStore(
    (l) => {
      const q = matchMedia(lessMotion)
      q.addEventListener('change', l)
      return () => q.removeEventListener('change', l)
    },
    () => matchMedia(lessMotion).matches,
    () => false,
  )

export const useTheme = () =>
  useSyncExternalStore(
    (l) => {
      const o = new MutationObserver(l)
      o.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
      return () => o.disconnect()
    },
    () => document.documentElement.dataset.theme ?? 'dark',
    () => 'dark',
  )

export function toggleTheme() {
  const change = () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    try {
      localStorage.theme = next
    } catch {
      // Storage can be blocked. The theme still changes for this visit.
    }
  }
  if (!document.startViewTransition || matchMedia(lessMotion).matches) change()
  else document.startViewTransition(() => flushSync(change))
}

export function useInView(ref: RefObject<Element | null>) {
  const [inView, set] = useState(false)
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => set(e.isIntersecting))
    if (ref.current) o.observe(ref.current)
    return () => o.disconnect()
  }, [ref])
  return inView
}

export function useWidth(ref: RefObject<HTMLElement | null>, initial: number) {
  const [width, set] = useState(initial)
  useEffect(() => {
    const o = new ResizeObserver(([e]) => set(e.contentRect.width))
    if (ref.current) o.observe(ref.current)
    return () => o.disconnect()
  }, [ref])
  return width
}

/** Copies text and reports for two seconds whether it worked. */
export function useCopy() {
  const [state, set] = useState<'idle' | 'copied' | 'failed'>('idle')
  useEffect(() => {
    if (state === 'idle') return
    const t = setTimeout(() => set('idle'), 2000)
    return () => clearTimeout(t)
  }, [state])
  const copy = (text: string) =>
    navigator.clipboard.writeText(text).then(
      () => set('copied'),
      () => set('failed'),
    )
  return [state, copy] as const
}
