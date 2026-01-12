import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'


export default function GlobalLayout({ main, bottomBar, mainFullWidth = false }) {
  const { i18n } = useTranslation()

  useEffect(() => {
    try {
      window.localStorage.setItem('aria_lang', i18n.language)
    } catch (e) {
      void e
    }
  }, [i18n.language])

  return (
    <div className="min-h-dvh flex flex-col">
      <main className="flex-1">
        <div className={`w-full ${mainFullWidth ? '' : 'px-4 py-6 sm:px-6'}`}>{main}</div>
      </main>
    </div>
  )
}
