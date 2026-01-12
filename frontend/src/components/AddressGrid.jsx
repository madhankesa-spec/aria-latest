export default function AddressGrid({ rows }) {
  const safe = Array.isArray(rows) ? rows : []

  const displayState = (r) => {
    const st = r?.state
    if (st?.Stt_Name && st?.Stt_Code) return `${st.Stt_Name} (${st.Stt_Code})`
    if (st?.Stt_Name) return st.Stt_Name
    if (st?.Stt_Code) return st.Stt_Code
    return r?.Add_StateName || r?.Add_State
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-(--aria-border) bg-white shadow-sm">
      <div className="border-b border-(--aria-border) px-4 py-3">
        <div className="text-sm font-semibold text-slate-900">Addresses</div>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3 font-medium">Line 1</th>
              <th className="px-4 py-3 font-medium">City</th>
              <th className="px-4 py-3 font-medium">State</th>
              <th className="px-4 py-3 font-medium">Zip</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-(--aria-border)">
            {safe.map((r) => (
              <tr key={r.Add_ID} className="hover:bg-slate-50">
                <td className="px-4 py-3 text-slate-900">{r.Add_Line1}</td>
                <td className="px-4 py-3 text-slate-900">{r.Add_City}</td>
                <td className="px-4 py-3 text-slate-700">{displayState(r)}</td>
                <td className="px-4 py-3 text-slate-700">{r.Add_Zip}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
