import { useTranslation } from 'react-i18next'

export default function SuggestionSection({ onSelect }) {
  const { t } = useTranslation()

  const items = [
    { label: t('suggestions.listClients'), query: t('suggestions.listClients') },
    { label: t('suggestions.showClient'), query: t('suggestions.showClient') },
    { label: t('suggestions.getAddress'), query: t('suggestions.getAddress') },
  ]

  return (
    <section className="mt-12">
      <div className="mx-auto max-w-3xl rounded-2xl bg-white/80 p-8 shadow-(--aria-shadow-md) backdrop-blur">
        <div className="text-center">
          <h2 className="text-2xl font-extrabold text-slate-900 aria-title">{t("dontKnow.title", "Don't know what to ask?")}</h2>
          <p className="mt-2 text-sm text-slate-600">{t('dontKnow.subtitle')}</p>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {items.map((it) => (
            <button
              key={it.label}
              type="button"
              onClick={() => onSelect?.(it.query)}
              className="group flex items-center justify-center rounded-xl border border-slate-200/70 bg-white px-5 py-4 text-center text-sm font-semibold text-slate-900 shadow-(--aria-shadow-sm) transition hover:-translate-y-0.5 hover:border-(--aria-pink) hover:bg-rose-50 hover:shadow-(--aria-shadow-md)"
              aria-label={it.label}
            >
              <span className="relative">
                <span className="relative">{it.label}</span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
