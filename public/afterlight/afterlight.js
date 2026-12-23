/* Afterlight 0.1.0. Optional: light follows the pointer, and enters where you press. Nothing else depends on it. */
const PIECES = 'button, input, select, textarea, details, dialog, [popover]'
let over = null

/** Only the piece you point at is lit. Its neighbours stay as they are. */
const move = (piece) => {
  if (piece === over) return
  over?.style.setProperty('--al-near', '0')
  over = piece
  over?.style.setProperty('--al-near', '1')
}

const place = (piece, name, { clientX, clientY }) => {
  const box = piece.getBoundingClientRect()
  piece.style.setProperty(`--al-${name}x`, `${clientX - box.left}px`)
  piece.style.setProperty(`--al-${name}y`, `${clientY - box.top}px`)
  return box
}

addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse') return
  const piece = e.target.closest?.('.afterlight') && e.target.closest(PIECES)
  move(piece)
  if (piece) place(piece, 'pointer-', e)
}, { passive: true })
document.documentElement.addEventListener('pointerleave', () => move(null))

addEventListener('pointerdown', (e) => {
  const button = e.target.closest?.('.afterlight button')
  if (!button) return
  const { width, height } = place(button, '', e)
  button.style.setProperty('--al-full', `${Math.hypot(width, height)}px`)
}, { passive: true })
