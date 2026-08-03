import React, { useState } from 'react';
import { ArrowUpDown, Search } from 'lucide-react';
import { Input } from '../common/Input';
import { Pagination } from './Pagination';
import { EmptyState } from '../common/EmptyState';
import { TableSkeleton } from '../common/Skeleton';

export const DataTable = ({
  columns = [],
  data = [],
  isLoading = false,
  searchPlaceholder = 'Search table records...',
  pagination = true,
  itemsPerPage = 10,
}) => {
  const [search, setSearch] = useState('');
  const [sortColumn, setSortColumn] = useState(null);
  const [sortDirection, setSortDirection] = useState('asc');
  const [currentPage, setCurrentPage] = useState(1);

  // Search Filter
  const filteredData = data.filter((row) =>
    columns.some((col) => {
      const val = row[col.accessor];
      return val ? String(val).toLowerCase().includes(search.toLowerCase()) : false;
    })
  );

  // Sorting Logic
  const sortedData = [...filteredData].sort((a, b) => {
    if (!sortColumn) return 0;
    const aVal = a[sortColumn];
    const bVal = b[sortColumn];

    if (aVal === bVal) return 0;
    if (aVal === null || aVal === undefined) return 1;
    if (bVal === null || bVal === undefined) return -1;

    const res = aVal > bVal ? 1 : -1;
    return sortDirection === 'asc' ? res : -res;
  });

  // Pagination Slice
  const totalPages = Math.ceil(sortedData.length / itemsPerPage) || 1;
  const paginatedData = pagination
    ? sortedData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
    : sortedData;

  const handleSort = (accessor) => {
    if (sortColumn === accessor) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortColumn(accessor);
      setSortDirection('asc');
    }
  };

  return (
    <div className="flex flex-col w-full bg-surface-container/60 border border-outline/20 rounded-xl overflow-hidden shadow-glass backdrop-blur-md">
      {/* Top Bar / Search */}
      <div className="p-4 border-b border-outline/20 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="w-full sm:w-72">
          <Input
            icon={Search}
            placeholder={searchPlaceholder}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>
        <div className="text-xs font-mono text-on-surface-variant">
          Total Records: <span className="font-semibold text-primary">{filteredData.length}</span>
        </div>
      </div>

      {/* Table Body */}
      <div className="w-full overflow-x-auto">
        {isLoading ? (
          <TableSkeleton rows={5} />
        ) : paginatedData.length === 0 ? (
          <EmptyState title="No matching rows" description="Try clearing your search terms." />
        ) : (
          <table className="w-full text-left text-sm text-on-surface">
            <thead className="bg-surface-container-high text-xs font-mono uppercase tracking-wider text-on-surface-variant border-b border-outline/20">
              <tr>
                {columns.map((col) => (
                  <th
                    key={col.accessor || col.header}
                    className={`py-3.5 px-4 font-semibold ${
                      col.sortable ? 'cursor-pointer select-none hover:text-primary transition-colors' : ''
                    }`}
                    onClick={() => col.sortable && handleSort(col.accessor)}
                  >
                    <div className="flex items-center gap-1.5">
                      <span>{col.header}</span>
                      {col.sortable && <ArrowUpDown className="w-3.5 h-3.5 opacity-60" />}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-outline/10">
              {paginatedData.map((row, idx) => (
                <tr
                  key={row.id || idx}
                  className="hover:bg-surface-container-high/50 transition-colors duration-150"
                >
                  {columns.map((col) => (
                    <td key={col.accessor || col.header} className="py-3.5 px-4 whitespace-nowrap">
                      {col.cell ? col.cell(row) : row[col.accessor]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination Footer */}
      {pagination && !isLoading && paginatedData.length > 0 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={filteredData.length}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
        />
      )}
    </div>
  );
};
