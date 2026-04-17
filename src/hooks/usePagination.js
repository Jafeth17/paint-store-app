import { useState, useMemo, useEffect } from 'react';

/**
 * Hook para paginación del lado del cliente
 * @param {Array} data - Array completo de datos
 * @param {number} initialPageSize - Elementos por página
 * @returns {{ paginatedData, totalPages, currentPage, pageSize, setPage, setPageSize, totalItems }}
 */
export function usePagination(data = [], initialPageSize = 10) {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);

  const totalItems = Array.isArray(data) ? data.length : 0;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const startIndex = (safePage - 1) * pageSize;

  // Resetear a página 1 cuando cambian los datos (ej. filtros)
  useEffect(() => {
    if (currentPage > totalPages && totalPages >= 1) {
      setCurrentPage(1);
    }
  }, [totalItems, totalPages, currentPage]);

  const paginatedData = useMemo(() => {
    if (!Array.isArray(data)) return [];
    return data.slice(startIndex, startIndex + pageSize);
  }, [data, startIndex, pageSize]);

  const setPage = (p) => setCurrentPage(Math.max(1, Math.min(p, totalPages)));
  const setPageSizeWithReset = (size) => {
    setPageSize(size);
    setCurrentPage(1);
  };

  return {
    paginatedData,
    totalPages,
    currentPage: safePage,
    pageSize,
    setPage,
    setPageSize: setPageSizeWithReset,
    totalItems,
  };
}
