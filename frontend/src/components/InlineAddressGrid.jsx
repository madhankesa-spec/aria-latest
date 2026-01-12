import { useState } from 'react'

export default function InlineAddressGrid({ rows = [], pageSize = 5 }) {
    const [page, setPage] = useState(1)

    const total = rows.length
    const totalPages = Math.ceil(total / pageSize)

    const start = (page - 1) * pageSize
    const end = start + pageSize
    const displayRows = rows.slice(start, end)

    const canPrev = page > 1
    const canNext = page < totalPages

    return (
        <div className="overflow-hidden rounded-2xl border border-(--aria-border) bg-white shadow-sm">
            <div className="flex items-center justify-between gap-3 border-b border-(--aria-border) px-4 py-3">
                <div className="flex items-center gap-3">
                    <div className="text-sm font-semibold text-slate-900">Addresses</div>
                </div>
                {totalPages > 1 && (
                    <div className="flex items-center gap-2 text-xs text-slate-600">
                        <button
                            type="button"
                            className="rounded-md border border-(--aria-border) bg-white px-2 py-1 text-slate-700 disabled:opacity-50"
                            onClick={() => setPage(p => p - 1)}
                            disabled={!canPrev}
                        >
                            Prev
                        </button>
                        <div className="min-w-22 text-center">
                            Page {page} of {totalPages}
                        </div>
                        <button
                            type="button"
                            className="rounded-md border border-(--aria-border) bg-white px-2 py-1 text-slate-700 disabled:opacity-50"
                            onClick={() => setPage(p => p + 1)}
                            disabled={!canNext}
                        >
                            Next
                        </button>
                    </div>
                )}
            </div>
            <div className="overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                    <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                        <tr>
                            <th className="px-4 py-3 font-medium">Address</th>
                            <th className="px-4 py-3 font-medium">City</th>
                            <th className="px-4 py-3 font-medium">State</th>
                            <th className="px-4 py-3 font-medium">ZIP</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-(--aria-border)">
                        {displayRows.map((r, i) => (
                            <tr
                                key={r.Add_ID || i}
                                className="hover:bg-slate-50"
                            >
                                <td className="px-4 py-3 text-slate-900">
                                    {r.Add_Line1}
                                    {r.Add_Line2 && <span className="text-slate-500 ml-1">({r.Add_Line2})</span>}
                                </td>
                                <td className="px-4 py-3 text-slate-700">{r.Add_City}</td>
                                <td className="px-4 py-3 text-slate-700">{r.state?.Stt_Name || r.Add_State}</td>
                                <td className="px-4 py-3 text-slate-700">{r.Add_Zip}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    )
}
