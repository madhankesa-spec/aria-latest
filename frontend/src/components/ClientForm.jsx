import { useMemo } from 'react'

function Field({ label, value }) {
  return (
    <div className="rounded-xl border border-(--aria-border) bg-white px-4 py-3">
      <div className="text-xs font-medium text-slate-500">{label}</div>
      <div className="mt-1 text-sm text-slate-900">{value || '—'}</div>
    </div>
  )
}

export default function ClientForm({ client, onGetAddress }) {
  const c = client || {}
  const fullName = useMemo(() => {
    const a = [c.PTY_FirstName, c.PTY_LastName].filter(Boolean).join(' ')
    return a || 'Client'
  }, [c.PTY_FirstName, c.PTY_LastName])

  return (
    <div className="rounded-2xl border border-(--aria-border) bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <div className="text-sm font-semibold text-slate-900">Client Details</div>
          <div className="text-xs text-slate-500">{fullName}</div>
        </div>
        <button
          type="button"
          className="rounded-xl bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
          onClick={() => onGetAddress?.(c)}
          disabled={!c?.PTY_ID}
          title={c?.PTY_ID ? 'Fetch addresses for this client' : 'No client selected'}
        >
          Get Address
        </button>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label="First Name" value={c.PTY_FirstName} />
        <Field label="Last Name" value={c.PTY_LastName} />
        <Field label="Phone" value={c.PTY_Phone} />
        <Field label="SSN" value={c.PTY_SSN} />
        <Field label="Client ID" value={c.PTY_ID} />
      </div>
    </div>
  )
}
