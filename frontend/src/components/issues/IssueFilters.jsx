import { useCallback, useState } from 'react';
import { Search, X, SlidersHorizontal } from 'lucide-react';
import useIssueStore from '../../store/issueStore';

let debounceTimer;

export default function IssueFilters() {
  const { filters, setFilters, fetchIssues } = useIssueStore();
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleSearch = useCallback((e) => {
    const val = e.target.value;
    setFilters({ search: val });
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => fetchIssues(1), 400);
  }, [setFilters, fetchIssues]);

  const handleFilter = (key, val) => {
    setFilters({ [key]: val });
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => fetchIssues(1), 100);
  };

  const clearFilters = () => {
    setFilters({ search: '', status: '', priority: '', severity: '', sort: 'created_at', order: 'desc' });
    setTimeout(() => fetchIssues(1), 50);
  };

  const hasActive = filters.search || filters.status || filters.priority || filters.severity;

  const selectClass = 'text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white text-gray-700 focus:outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 transition-all cursor-pointer';

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3 flex-wrap">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            className="input pl-9 pr-8"
            placeholder="Search by title or description..."
            value={filters.search}
            onChange={handleSearch}
          />
          {filters.search && (
            <button onClick={() => handleFilter('search', '')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
              <X size={14} />
            </button>
          )}
        </div>

        {/* Advanced toggle */}
        <button
          onClick={() => setShowAdvanced((v) => !v)}
          className={`btn-secondary gap-2 ${showAdvanced ? 'border-brand-300 text-brand-600 bg-brand-50' : ''}`}
        >
          <SlidersHorizontal size={15} />
          Filters {hasActive && <span className="w-2 h-2 rounded-full bg-brand-500" />}
        </button>

        {hasActive && (
          <button onClick={clearFilters} className="text-sm text-gray-400 hover:text-red-500 transition-colors flex items-center gap-1">
            <X size={13} /> Clear
          </button>
        )}
      </div>

      {showAdvanced && (
        <div className="flex flex-wrap gap-3 p-4 bg-surface-100 rounded-xl border border-gray-100 animate-slide-in">
          <div>
            <label className="label text-xs">Status</label>
            <select className={selectClass} value={filters.status} onChange={(e) => handleFilter('status', e.target.value)}>
              <option value="">All Statuses</option>
              <option value="open">Open</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </select>
          </div>

          <div>
            <label className="label text-xs">Priority</label>
            <select className={selectClass} value={filters.priority} onChange={(e) => handleFilter('priority', e.target.value)}>
              <option value="">All Priorities</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>

          <div>
            <label className="label text-xs">Severity</label>
            <select className={selectClass} value={filters.severity} onChange={(e) => handleFilter('severity', e.target.value)}>
              <option value="">All Severities</option>
              <option value="minor">Minor</option>
              <option value="moderate">Moderate</option>
              <option value="major">Major</option>
              <option value="critical">Critical</option>
            </select>
          </div>

          <div>
            <label className="label text-xs">Sort By</label>
            <select className={selectClass} value={filters.sort} onChange={(e) => handleFilter('sort', e.target.value)}>
              <option value="created_at">Created Date</option>
              <option value="updated_at">Updated Date</option>
              <option value="title">Title</option>
              <option value="priority">Priority</option>
              <option value="status">Status</option>
            </select>
          </div>

          <div>
            <label className="label text-xs">Order</label>
            <select className={selectClass} value={filters.order} onChange={(e) => handleFilter('order', e.target.value)}>
              <option value="desc">Newest First</option>
              <option value="asc">Oldest First</option>
            </select>
          </div>
        </div>
      )}
    </div>
  );
}
