/*
  The part of Afterlight that CSS can't know: where the pointer is, where a press landed, and which
  neighbour is lit. It writes positions and nothing else. One listener set serves the whole page.
*/

const LAMP_REACH = 170
const NEIGHBOUR_REACH = 230
const LIT = '[data-lit], [aria-checked="true"], [aria-pressed="true"], label:has(input:checked)'

export function startAfterlight(): () => void {
  let frame = 0
  let pointer: { x: number; y: number } | null = null
  const touched = new Set<HTMLElement>()
  // Only pieces on screen are measured.
  const seen = new Set<HTMLElement>()
  const sight = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) seen.add(target as HTMLElement)
      else seen.delete(target as HTMLElement)
    }
  })
  const watch = (root: ParentNode) => root.querySelectorAll<HTMLElement>('.light').forEach((el) => sight.observe(el))
  watch(document)
  // Pieces that arrive later, such as the menu.
  const arrivals = new MutationObserver((records) => {
    for (const { addedNodes, removedNodes } of records) {
      for (const n of removedNodes) if (n instanceof HTMLElement) for (const el of [...seen]) if (!el.isConnected) {
        seen.delete(el)
        touched.delete(el)
        sight.unobserve(el)
      }
      for (const n of addedNodes) if (n instanceof HTMLElement) {
        if (n.matches('.light')) sight.observe(n)
        watch(n)
      }
    }
  })
  arrivals.observe(document.body, { childList: true, subtree: true })

  const lamp = () => {
    frame = 0
    // Read every box first, then write, so the browser lays out once.
    const pieces = [...seen].map((el) => [el, el.getBoundingClientRect()] as const)
    for (const [el, r] of pieces) {
      const away = pointer
        ? Math.hypot(Math.max(r.left - pointer.x, 0, pointer.x - r.right), Math.max(r.top - pointer.y, 0, pointer.y - r.bottom))
        : Infinity
      if (away < LAMP_REACH) {
        touched.add(el)
        el.style.setProperty('--lamp-x', `${(pointer!.x - r.left).toFixed(1)}px`)
        el.style.setProperty('--lamp-y', `${(pointer!.y - r.top).toFixed(1)}px`)
        el.style.setProperty('--lamp', '1')
      } else if (touched.delete(el)) el.style.setProperty('--lamp', '0')
    }
  }
  const ask = () => {
    frame ||= requestAnimationFrame(lamp)
  }
  const move = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    pointer = { x: e.clientX, y: e.clientY }
    ask()
  }
  const leave = () => {
    pointer = null
    ask()
  }
  // The lamp rests while the page moves under it, and comes back with the pointer.
  const scroll = () => pointer && leave()

  const press = (e: PointerEvent) => {
    const el = (e.target as Element).closest?.<HTMLElement>('.light:not(.quiet)')
    if (!el) return
    const r = el.getBoundingClientRect()
    el.style.setProperty('--x', `${e.clientX - r.left}px`)
    el.style.setProperty('--y', `${e.clientY - r.top}px`)
    // Far enough to fill it, so a small piece doesn't fill in a blink and a big one still fills.
    el.style.setProperty('--full', `${Math.hypot(r.width, r.height)}px`)
  }

  const share = () => {
    for (const room of document.querySelectorAll<HTMLElement>('[data-room]')) {
      const all = [...room.querySelectorAll<HTMLElement>('.light')].map((el) => ({ el, r: el.getBoundingClientRect(), lit: el.matches(LIT) }))
      const lamps = all.filter((p) => p.lit)
      for (const { el, r, lit } of all) {
        let best = NEIGHBOUR_REACH
        let from: DOMRect | null = null
        for (const l of lit ? [] : lamps) {
          if (el.contains(l.el)) continue
          const x = Math.max(r.left - l.r.right, 0, l.r.left - r.right)
          const y = Math.max(r.top - l.r.bottom, 0, l.r.top - r.bottom)
          const d = Math.hypot(x, y)
          if (d < best) {
            best = d
            from = l.r
          }
        }
        if (from) {
          el.style.setProperty('--near-x', `${from.left + from.width / 2 - r.left}px`)
          el.style.setProperty('--near-y', `${from.top + from.height / 2 - r.top}px`)
        }
        el.style.setProperty('--near', from ? (1 - best / NEIGHBOUR_REACH).toFixed(2) : '0')
      }
    }
  }

  const changes = new MutationObserver(share)
  const sizes = new ResizeObserver(share)
  for (const room of document.querySelectorAll('[data-room]')) {
    changes.observe(room, { subtree: true, attributes: true, attributeFilter: ['data-lit', 'aria-checked', 'aria-pressed'] })
    sizes.observe(room)
    room.addEventListener('change', share)
  }

  window.addEventListener('pointermove', move, { passive: true })
  window.addEventListener('pointerdown', press, { passive: true, capture: true })
  window.addEventListener('scroll', scroll, { passive: true })
  document.documentElement.addEventListener('pointerleave', leave)
  return () => {
    cancelAnimationFrame(frame)
    changes.disconnect()
    sight.disconnect()
    arrivals.disconnect()
    sizes.disconnect()
    for (const room of document.querySelectorAll('[data-room]')) room.removeEventListener('change', share)
    window.removeEventListener('pointermove', move)
    window.removeEventListener('pointerdown', press, { capture: true })
    window.removeEventListener('scroll', scroll)
    document.documentElement.removeEventListener('pointerleave', leave)
  }
}
