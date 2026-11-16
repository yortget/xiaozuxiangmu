import IconGlyph from './IconGlyph.jsx'
import '../../styles/library-pagination.css'

export default function LibraryPagination({ className = '', currentPage, totalPages, onChange }) {
  if (totalPages <= 1) return null

  const pages = Array.from({ length: totalPages }, (_, index) => index + 1)

  return (
    <nav className={`pagination ${className}`.trim()} aria-label="Document pagination">
      <button
        type="button"
        disabled={currentPage === 1}
        aria-label="Previous page"
        onClick={() => onChange(currentPage - 1)}
      >
        <IconGlyph name="chevron-left" />
      </button>
      {pages.map((page) => (
        <button
          key={page}
          type="button"
          className={page === currentPage ? 'is-active' : ''}
          onClick={() => onChange(page)}
        >
          {page}
        </button>
      ))}
      <button
        type="button"
        disabled={currentPage === totalPages}
        aria-label="Next page"
        onClick={() => onChange(currentPage + 1)}
      >
        <IconGlyph name="chevron-right" />
      </button>
    </nav>
  )
}
