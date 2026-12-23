/* The page's own conveniences: the theme button and the copy buttons. The elements don't need any of it. */
const root = document.documentElement

const theme = document.querySelector<HTMLButtonElement>('[data-theme-button]')!
const name = () => theme.setAttribute('aria-label', root.dataset.theme === 'dark' ? 'Use light theme' : 'Use dark theme')
theme.hidden = false
name()
theme.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'
  name()
  try {
    localStorage.theme = root.dataset.theme
  } catch {
    // Storage can be blocked. The theme still changes for this visit.
  }
})

for (const button of document.querySelectorAll<HTMLButtonElement>('[data-copy]')) {
  const label = button.querySelector('[role=status]')!
  let timer = 0
  button.hidden = false
  button.addEventListener('click', async () => {
    const text = button.parentElement!.querySelector('code')!.textContent
    label.textContent = await navigator.clipboard.writeText(text).then(
      () => 'Copied',
      () => 'Blocked',
    )
    clearTimeout(timer)
    timer = window.setTimeout(() => (label.textContent = 'Copy'), 2000)
  })
}
