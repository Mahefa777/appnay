import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../../lib/utils';

export function getPageNumbers(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  if (currentPage <= 4) {
    return [1, 2, 3, 4, 5, '...', totalPages];
  }
  if (currentPage >= totalPages - 3) {
    return [1, '...', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
  }
  return [1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages];
}

export function Pagination({
  currentPage = 1,
  totalPages = 1,
  onPageChange,
  disabled = false,
  totalItems,
  itemName = 'éléments',
  showInfo = false,
  className = '',
}) {
  if (!totalPages || totalPages <= 1) return null;

  const pages = getPageNumbers(currentPage, totalPages);

  return (
    <div className={cn("w-full flex flex-col items-center justify-center py-4 gap-2", className)}>
      <nav aria-label="Pagination" className="inline-flex items-center justify-center flex-wrap gap-1 sm:gap-1.5 p-1 bg-white border border-gray-200 rounded-xl shadow-xs max-w-full">
        {/* Précédent */}
        <button
          type="button"
          onClick={() => onPageChange && onPageChange(Math.max(1, currentPage - 1))}
          disabled={currentPage <= 1 || disabled}
          className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium text-gray-700 hover:text-teal-700 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          aria-label="Page précédente"
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Précédent</span>
        </button>

        {/* Separator between Prev and numbers */}
        <span className="text-gray-300 select-none text-xs sm:text-sm font-light px-0.5" aria-hidden="true">|</span>

        {/* Pages numbers */}
        {pages.map((item, idx) => {
          if (item === '...') {
            return (
              <React.Fragment key={`ellipsis-${idx}`}>
                <span className="px-1.5 sm:px-2 py-1 text-xs sm:text-sm text-gray-400 font-medium select-none">
                  …
                </span>
                {idx < pages.length - 1 && (
                  <span className="text-gray-300 select-none text-xs sm:text-sm font-light px-0.5" aria-hidden="true">|</span>
                )}
              </React.Fragment>
            );
          }

          const isCurrent = item === currentPage;
          return (
            <React.Fragment key={item}>
              <button
                type="button"
                onClick={() => onPageChange && onPageChange(item)}
                disabled={disabled}
                aria-current={isCurrent ? 'page' : undefined}
                className={cn(
                  "min-w-[30px] sm:min-w-[34px] h-7 sm:h-8 px-2 rounded-md text-xs sm:text-sm font-medium transition-all cursor-pointer flex items-center justify-center",
                  isCurrent
                    ? "bg-teal-600 text-white font-semibold shadow-xs"
                    : "text-gray-700 hover:text-teal-700 hover:bg-teal-50"
                )}
              >
                {item}
              </button>
              {idx < pages.length - 1 && (
                <span className="text-gray-300 select-none text-xs sm:text-sm font-light px-0.5" aria-hidden="true">|</span>
              )}
            </React.Fragment>
          );
        })}

        {/* Separator between numbers and Next */}
        <span className="text-gray-300 select-none text-xs sm:text-sm font-light px-0.5" aria-hidden="true">|</span>

        {/* Suivant */}
        <button
          type="button"
          onClick={() => onPageChange && onPageChange(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage >= totalPages || disabled}
          className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium text-gray-700 hover:text-teal-700 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          aria-label="Page suivante"
        >
          <span className="hidden sm:inline">Suivant</span>
          <ChevronRight className="h-4 w-4" />
        </button>
      </nav>

      {/* Info text if desired */}
      {(showInfo || totalItems !== undefined) && (
        <p className="text-xs text-gray-500 text-center">
          Page <span className="font-medium text-gray-700">{currentPage}</span> sur{' '}
          <span className="font-medium text-gray-700">{totalPages}</span>
          {totalItems !== undefined && (
            <span> ({totalItems} {itemName})</span>
          )}
        </p>
      )}
    </div>
  );
}

export default Pagination;
