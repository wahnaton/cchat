export const fitKeyboard = () => {
  const screen = window.visualViewport
  if (!screen) return
  screen.addEventListener('resize', () => {
    if (screen.scale !== 1) return
    document.documentElement.style.setProperty('--screen', `${String(screen.height)}px`)
    window.scrollTo(0, 0)
  })
}
