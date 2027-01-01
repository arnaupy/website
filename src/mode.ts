// Day or night. The site follows the device until the visitor presses the button, and each browser remembers the choice.
// The choice is written on <html data-mode="night">, and styles.css does the rest.
const KEY = 'mode'

export function switchMode() {
  const html = document.documentElement
  const night = html.dataset.mode ? html.dataset.mode === 'night' : matchMedia('(prefers-color-scheme: dark)').matches
  html.dataset.mode = night ? 'day' : 'night'
  try {
    localStorage.setItem(KEY, html.dataset.mode)
  } catch {
    // Some browsers block it in private windows. The choice then lasts until the page is closed.
  }
}

/** This runs in the <head>, before anything is drawn: later, the wrong colours would be seen for a moment. */
export const MODE_SCRIPT = `try{const m=localStorage.getItem('${KEY}');if(m)document.documentElement.dataset.mode=m}catch{}`
