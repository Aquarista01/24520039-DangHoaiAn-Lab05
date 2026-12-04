export function Pagination({ page, totalPages, onPage }) {
  return <nav className="tools pagination" aria-label="Evidence pages">
    <button disabled={page === 1} onClick={() => onPage(1)}>First</button>
    <button disabled={page === 1} onClick={() => onPage(page - 1)}>Previous</button>
    <output aria-live="polite">Page {page} of {totalPages}</output>
    <button disabled={page === totalPages} onClick={() => onPage(page + 1)}>Next</button>
    <button disabled={page === totalPages} onClick={() => onPage(totalPages)}>Last</button>
  </nav>;
}
