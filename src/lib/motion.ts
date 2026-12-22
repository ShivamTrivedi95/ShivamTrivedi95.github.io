/*
  One motion language. Things arrive without overshooting, and quickly enough that nobody waits.
  Only the line in the hero may swing, because it is the one thing here under tension.
*/
export const SETTLE = { type: 'spring', stiffness: 420, damping: 40, mass: 1 } as const
export const FADE = { duration: 0.16, ease: [0.3, 0, 0.2, 1] } as const

/** How far from rest a released spring is after t seconds, starting at 1. Zeta 1 means no bounce. */
export function release(t: number, omega: number, zeta: number): number {
  if (zeta > 0.995) return (1 + omega * t) * Math.exp(-omega * t)
  const wd = omega * Math.sqrt(1 - zeta * zeta)
  return Math.exp(-zeta * omega * t) * (Math.cos(wd * t) + ((zeta * omega) / wd) * Math.sin(wd * t))
}
