export default function ClientGrid({ rows, onSelect, pagination, headerLeft }) {
  const safe = Array.isArray(rows) ? rows : []
  const page = pagination?.page ?? 1
  const pageSize = pagination?.pageSize ?? safe.length
  const canPrev = Boolean(pagination?.canPrev)
  const canNext = Boolean(pagination?.canNext)
  const onPrev = pagination?.onPrev
  const onNext = pagination?.onNext

  return (
    <div className="overflow-hidden rounded-2xl border border-(--aria-border) bg-white shadow-sm">
      <div className="flex items-center justify-between gap-3 border-b border-(--aria-border) px-4 py-3">
        <div className="flex items-center gap-3">
          {headerLeft ? <div className="shrink-0">{headerLeft}</div> : null}
          <div className="text-sm font-semibold text-slate-900">Clients</div>
        </div>
        {pagination ? (
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <button
              type="button"
              className="rounded-md border border-(--aria-border) bg-white px-2 py-1 text-slate-700 disabled:opacity-50"
              onClick={onPrev}
              disabled={!canPrev}
            >
              Prev
            </button>
            <div className="min-w-22 text-center">
              Page {page}
            </div>
            <button
              type="button"
              className="rounded-md border border-(--aria-border) bg-white px-2 py-1 text-slate-700 disabled:opacity-50"
              onClick={onNext}
              disabled={!canNext}
            >
              Next
            </button>
          </div>
        ) : null}
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3 font-medium">First Name</th>
              <th className="px-4 py-3 font-medium">Last Name</th>
              <th className="px-4 py-3 font-medium">Phone</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-(--aria-border)">
            {safe.map((r) => (
              <tr
                key={r.PTY_ID}
                className="cursor-pointer hover:bg-slate-50"
                onClick={() => onSelect?.(r)}
              >
                <td className="px-4 py-3 text-slate-900">{r.PTY_FirstName}</td>
                <td className="px-4 py-3 text-slate-900">{r.PTY_LastName}</td>
                <td className="px-4 py-3 text-slate-700">{r.PTY_Phone}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pagination ? (
        <div className="flex items-center justify-between border-t border-(--aria-border) bg-slate-50 px-4 py-2 text-xs text-slate-600">
          <div>
            Showing {safe.length} of {pageSize}
          </div>
          <div>Offset: {(page - 1) * pageSize}</div>
        </div>
      ) : null}
    </div>
  )
}
