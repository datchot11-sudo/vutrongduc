import React, { useEffect, useState } from 'react';

interface PagedRowsProps<T> {
  items: T[];
  colSpan: number;
  /** Đổi giá trị này (từ khóa, bộ lọc...) thì quay về trang 1. */
  resetKey?: string;
  pageSize?: number;
  renderRow: (item: T, index: number) => React.ReactNode;
}

/** Các dòng của một bảng, chia trang để bảng dài vẫn nhẹ. Đặt trực tiếp trong <tbody>. */
export default function PagedRows<T>({ items, colSpan, resetKey = '', pageSize = 20, renderRow }: PagedRowsProps<T>) {
  const [page, setPage] = useState(1);
  useEffect(() => setPage(1), [resetKey]);

  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const current = Math.min(page, pageCount);
  const start = (current - 1) * pageSize;
  const buttonClass =
    'px-3 py-1.5 border border-slate-200 rounded-lg font-bold text-slate-700 bg-white hover:bg-slate-50 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed';

  return (
    <>
      {items.slice(start, start + pageSize).map((item, idx) => renderRow(item, start + idx))}
      {pageCount > 1 && (
        <tr>
          <td colSpan={colSpan} className="py-3 px-3 bg-slate-50/70">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span>
                {start + 1}–{Math.min(start + pageSize, items.length)} trong {items.length}
              </span>
              <div className="flex items-center gap-2">
                <button type="button" className={buttonClass} disabled={current === 1} onClick={() => setPage(current - 1)}>
                  Trước
                </button>
                <span className="tabular-nums">
                  Trang {current}/{pageCount}
                </span>
                <button type="button" className={buttonClass} disabled={current === pageCount} onClick={() => setPage(current + 1)}>
                  Sau
                </button>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
