import React from 'react';
import { Search, Filter, X } from 'lucide-react';

const SearchAndFilters = ({ 
  searchTerm, 
  onSearchChange, 
  statusFilter, 
  onStatusFilterChange,
  priorityFilter,
  onPriorityFilterChange,
  sortBy,
  onSortByChange,
  sortOrder,
  onSortOrderChange,
  onClearFilters
}) => {
  const hasActiveFilters = searchTerm || statusFilter !== 'all' || priorityFilter !== 'all';

  return (
    <div className="card p-6 mb-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold form-label">Search & Filters</h3>
        <Filter className="h-5 w-5" style={{ color: 'var(--text-muted)' }} />
      </div>

      <div className="space-y-6">
        {/* Search */}
        <div>
          <label htmlFor="search" className="block text-sm font-medium mb-2 form-label">
            Search Tasks
          </label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5" style={{ color: 'var(--text-muted)' }} />
            <input
              type="text"
              id="search"
              value={searchTerm || ''}
              onChange={(e) => {
                console.log('Search input changed:', e.target.value);
                onSearchChange(e.target.value);
              }}
              className="input"
              placeholder="Search by title, description, or tags..."
            />
            {/* Debug info */}
            <div className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
              Current search term: "{searchTerm || 'none'}"
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label htmlFor="statusFilter" className="block text-sm font-medium mb-2 form-label">
              Status
            </label>
            <select
              id="statusFilter"
              value={statusFilter}
              onChange={(e) => onStatusFilterChange(e.target.value)}
              className="input"
            >
              <option value="all">All Status</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          <div>
            <label htmlFor="priorityFilter" className="block text-sm font-medium mb-2 form-label">
              Priority
            </label>
            <select
              id="priorityFilter"
              value={priorityFilter}
              onChange={(e) => onPriorityFilterChange(e.target.value)}
              className="input"
            >
              <option value="all">All Priorities</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>

          <div>
            <label htmlFor="sortBy" className="block text-sm font-medium mb-2 form-label">
              Sort By
            </label>
            <select
              id="sortBy"
              value={sortBy}
              onChange={(e) => onSortByChange(e.target.value)}
              className="input"
            >
              <option value="createdAt">Created Date</option>
              <option value="dueDate">Due Date</option>
              <option value="title">Title</option>
              <option value="priority">Priority</option>
              <option value="status">Status</option>
            </select>
          </div>
        </div>

        {/* Sort Order */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 pt-2">
          <label className="block text-sm font-medium form-label whitespace-nowrap">Sort Order:</label>
          <div className="flex items-center gap-6">
            <label className="flex items-center">
              <input
                type="radio"
                name="sortOrder"
                value="desc"
                checked={sortOrder === 'desc'}
                onChange={(e) => onSortOrderChange(e.target.value)}
                className="mr-2"
              />
              <span className="text-sm form-label">Newest First</span>
            </label>
            <label className="flex items-center">
              <input
                type="radio"
                name="sortOrder"
                value="asc"
                checked={sortOrder === 'asc'}
                onChange={(e) => onSortOrderChange(e.target.value)}
                className="mr-2"
              />
              <span className="text-sm form-label">Oldest First</span>
            </label>
          </div>
        </div>

        {/* Clear Filters */}
        {hasActiveFilters && (
          <div className="flex justify-end pt-2">
            <button
              onClick={onClearFilters}
              className="flex items-center gap-2 text-sm hover:opacity-80 transition-colors"
              style={{ color: 'var(--text-secondary)' }}
            >
              <X className="h-4 w-4" />
              Clear All Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchAndFilters; 