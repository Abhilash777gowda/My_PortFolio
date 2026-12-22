import { useEffect, useSyncExternalStore } from 'react'

function syncMetaTheme(next) {
  if (typeof document === 'undefined') return
  for (const meta of document.querySelectorAll('meta[name="theme-color"]')) {
    meta.content = next === 'light' ? '#f9faff' : '#090a12'
  }
}

function getSnapshot() {
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'
}

function subscribe(onChange) {
  window.addEventListener('themechange', onChange)
  window.addEventListener('storage', onChange)
  return () => {
    window.removeEventListener('themechange', onChange)
    window.removeEventListener('storage', onChange)
  }
}

export default function useTheme() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, () => 'dark')

  useEffect(() => {
    syncMetaTheme(theme)
  }, [theme])

  function toggleTheme() {
    const next = getSnapshot() === 'light' ? 'dark' : 'light'
    document.documentElement.dataset.theme = next
    syncMetaTheme(next)
    try { localStorage.setItem('theme', next) } catch { /* storage is optional */ }
    window.dispatchEvent(new Event('themechange'))
  }

  return { theme, toggleTheme }
}
