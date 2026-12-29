export default function GuideTable({ head, rows, caption }: { head: string[]; rows: string[][]; caption: string }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-line">
      <table className={`w-full text-left text-sm ${head.length > 3 ? "min-w-[34rem]" : ""}`}>
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-ink-soft text-paper">
          <tr>{head.map((h) => <th key={h} scope="col" className="px-3 py-3 sm:px-4 font-medium">{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.join("|")} className="border-t border-line align-top">
              {row.map((cell, i) =>
                i === 0 ? (
                  <th key={i} scope="row" className="px-3 py-3 sm:px-4 font-medium text-paper">{cell}</th>
                ) : (
                  <td key={i} className="px-3 py-3 sm:px-4">{cell}</td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
