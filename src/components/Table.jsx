export default function Table({
  columns,
  data = [],
  loading = false,
  emptyMessage = "No records found",
  keyField = "_id",
}) {
  if (loading) {
    return (
      <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-10 text-center">
        <div className="mx-auto mb-3 h-7 w-7 animate-spin rounded-full border-3 border-[#2563EB] border-t-transparent" />
        <p className="text-sm text-[#64748B]">Loading data...</p>
      </div>
    );
  }

  if (!data.length) {
    return (
      <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-10 text-center">
        <p className="text-sm font-medium text-[#64748B]">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] shadow-xs">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-[#E2E8F0] text-left text-sm">
          <thead className="bg-[#F8FAFC]">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#64748B]"
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0] bg-[#FFFFFF]">
            {data.map((row, idx) => (
              <tr key={row[keyField] || idx} className="hover:bg-[#F8FAFC]">
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className="whitespace-nowrap px-4 py-3 text-[#0F172A]"
                  >
                    {col.render ? col.render(row) : row[col.key] ?? "—"}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
