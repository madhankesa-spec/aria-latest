import botAvatar from '../assets/aria_bot.jpg'

export default function MessageBubble({ role, content }) {
  const isUser = role === 'user'

  if (isUser) {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] rounded-xl bg-slate-900 px-4 py-3 text-sm leading-relaxed text-white">
          {content}
        </div>
      </div>
    )
  }

  return (
    <div className="flex items-start gap-3">
      <img
        src={botAvatar}
        alt="Aria"
        className="mt-0.5 h-9 w-9 rounded-full border border-slate-200 object-cover"
        loading="lazy"
        decoding="async"
      />
      <div className="max-w-[85%] rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm leading-relaxed text-slate-900">
        {content}
      </div>
    </div>
  )
}
