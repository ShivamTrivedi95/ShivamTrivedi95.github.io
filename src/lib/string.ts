import { release } from './motion'

/*
  A plucked string, the way physics textbooks do it: the shape at the moment you let go is a sum of
  sine waves, and each one then swings at its own multiple of the base speed. The high ones fade
  first, which is why a sharp corner softens into one slow wave.
*/
export const MODES = 8

/** Strength of each sine wave for a string pulled by 1 at `at` (0 to 1), scaled so the peak is exact. */
export function modes(at: number): number[] {
  const b = Array.from({ length: MODES }, (_, i) => Math.sin((i + 1) * Math.PI * at) / (i + 1) ** 2)
  const peak = b.reduce((sum, v, i) => sum + v * Math.sin((i + 1) * Math.PI * at), 0)
  return b.map((v) => v / peak)
}

/** Same waves, t seconds after letting go. */
export function swing(b: number[], t: number, omega: number, zeta: number): number[] {
  return b.map((v, i) => v * release(t, omega * (i + 1), zeta))
}

/** Height of the string at x (0 to 1). */
export function heightAt(b: number[], x: number): number {
  let y = 0
  for (let i = 0; i < b.length; i++) y += b[i] * Math.sin((i + 1) * Math.PI * x)
  return y
}
