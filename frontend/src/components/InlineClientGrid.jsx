import { useState } from 'react'
import ClientGrid from './ClientGrid'

export default function InlineClientGrid({ rows = [], pageSize = 5 }) {
    const [page, setPage] = useState(1)

    const total = rows.length
    const totalPages = Math.ceil(total / pageSize)

    const start = (page - 1) * pageSize
    const end = start + pageSize
    const displayRows = rows.slice(start, end)

    const canPrev = page > 1
    const canNext = page < totalPages

    return (
        <ClientGrid
            rows={displayRows}
            onSelect={() => { }}
            pagination={{
                page,
                pageSize,
                canPrev,
                canNext,
                onPrev: canPrev ? () => setPage(p => p - 1) : undefined,
                onNext: canNext ? () => setPage(p => p + 1) : undefined,
            }}
            minimal={true}
        />
    )
}
