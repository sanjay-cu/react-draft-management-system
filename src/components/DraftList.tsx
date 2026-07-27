import React from 'react';
import { 
  Search, 
  Plus, 
  Edit3, 
  Trash2, 
  X, 
  Calendar, 
  ArrowUpDown, 
  SlidersHorizontal,
  FolderOpen
} from 'lucide-react';
import type { Draft, FilterState } from '../types';
import { selectFilteredDrafts } from '../store/selectors';

interface DraftListProps {
  drafts: Draft[];
  filters: FilterState;
  onFilterChange: (newFilters: FilterState) => void;
  onEditDraft: (draft: Draft) => void;
  onDeleteDraft: (id: string) => void;
  loading: boolean;
  onAddNewDraft: () => void;
}

export const DraftList: React.FC<DraftListProps> = ({
  drafts,
  filters,
  onFilterChange,
  onEditDraft,
  onDeleteDraft,
  loading,
  onAddNewDraft,
}) => {
  // Use the memoized selector to filter drafts
  const state = { drafts, filters };
  const filteredDrafts = selectFilteredDrafts(state);

  // Extract all unique tags across all raw drafts for filtering
  const allTags = Array.from(
    new Set(drafts.flatMap((d) => d.tags))
  ).filter(Boolean);

  // Filter change handlers
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFilterChange({ ...filters, searchQuery: e.target.value });
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onFilterChange({ ...filters, status: e.target.value as any });
  };

  const handleSortByChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onFilterChange({ ...filters, sortBy: e.target.value as any });
  };

  const toggleSortOrder = () => {
    onFilterChange({
      ...filters,
      sortOrder: filters.sortOrder === 'asc' ? 'desc' : 'asc',
    });
  };

  const handleAddTagFilter = (tag: string) => {
    if (!filters.selectedTags.includes(tag)) {
      onFilterChange({
        ...filters,
        selectedTags: [...filters.selectedTags, tag],
      });
    }
  };

  const handleRemoveTagFilter = (tag: string) => {
    onFilterChange({
      ...filters,
      selectedTags: filters.selectedTags.filter((t) => t !== tag),
    });
  };

  const handleClearFilters = () => {
    onFilterChange({
      searchQuery: '',
      status: 'all',
      selectedTags: [],
      sortBy: 'updatedAt',
      sortOrder: 'desc',
    });
  };

  // Helper for formatting date
  const formatDate = (isoString: string) => {
    const d = new Date(isoString);
    return d.toLocaleDateString(undefined, { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      
      {/* Filters Bar Card */}
      <div className="glass-card">
        <div className="filter-section">
          {/* Search */}
          <div className="search-input-wrapper">
            <Search className="search-icon" size={18} />
            <input
              type="text"
              placeholder="Search by title or content..."
              className="search-input"
              value={filters.searchQuery}
              onChange={handleSearchChange}
            />
          </div>

          {/* Other Filter Dropdowns */}
          <div className="filter-controls-group">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <SlidersHorizontal size={14} style={{ color: 'var(--text-muted)' }} />
              <select
                className="select-input"
                value={filters.status}
                onChange={handleStatusChange}
              >
                <option value="all">All Statuses</option>
                <option value="draft">In Progress (Draft)</option>
                <option value="scheduled">Scheduled</option>
                <option value="published">Published</option>
              </select>
            </div>

            {/* Tag Selection Dropdown */}
            {allTags.length > 0 && (
              <select
                className="select-input"
                value=""
                onChange={(e) => {
                  if (e.target.value) {
                    handleAddTagFilter(e.target.value);
                    e.target.value = ''; // Reset select box
                  }
                }}
              >
                <option value="">Filter by Tag...</option>
                {allTags
                  .filter((t) => !filters.selectedTags.includes(t))
                  .map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
              </select>
            )}

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <ArrowUpDown size={14} style={{ color: 'var(--text-muted)' }} />
              <select
                className="select-input"
                value={filters.sortBy}
                onChange={handleSortByChange}
              >
                <option value="updatedAt">Last Updated</option>
                <option value="createdAt">Date Created</option>
                <option value="title">Alphabetical</option>
              </select>
            </div>

            <button 
              className="btn btn-secondary btn-icon-only" 
              onClick={toggleSortOrder}
              title={`Sort ${filters.sortOrder === 'asc' ? 'Descending' : 'Ascending'}`}
            >
              <ArrowUpDown 
                size={18} 
                style={{ 
                  transform: filters.sortOrder === 'desc' ? 'scaleY(-1)' : 'none', 
                  transition: 'transform 0.2s ease',
                  color: 'var(--text-primary)'
                }} 
              />
            </button>
            
            <button className="btn btn-primary" onClick={() => onAddNewDraft()}>
              <Plus size={16} />
              New Draft
            </button>
          </div>
        </div>

        {/* Selected Tags Filters */}
        {filters.selectedTags.length > 0 && (
          <div className="active-tags-bar">
            <span className="active-tag-label">Active tags:</span>
            {filters.selectedTags.map((tag) => (
              <span key={tag} className="active-tag-item">
                {tag}
                <button 
                  className="active-tag-remove" 
                  onClick={() => handleRemoveTagFilter(tag)}
                >
                  <X size={12} />
                </button>
              </span>
            ))}
            <button 
              className="btn btn-secondary" 
              onClick={handleClearFilters}
              style={{ padding: '0.25rem 0.75rem', fontSize: '0.75rem', height: 'auto' }}
            >
              Clear All
            </button>
          </div>
        )}
      </div>

      {/* Main Grid View */}
      {loading ? (
        // Loading Skeletons
        <div className="drafts-grid">
          {[1, 2, 3].map((n) => (
            <div key={n} className="skeleton-card">
              <div className="skeleton-line skeleton-title" />
              <div className="skeleton-line skeleton-text-1" />
              <div className="skeleton-line skeleton-text-2" />
              <div className="skeleton-line skeleton-text-3" />
            </div>
          ))}
        </div>
      ) : filteredDrafts.length === 0 ? (
        // Empty State
        <div className="glass-card empty-state">
          <FolderOpen className="empty-state-icon" />
          <h3 className="empty-state-title">No Drafts Found</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', maxWidth: '360px', margin: '0 auto' }}>
            No drafts matched your current combination of filters. Try searching for something else or clearing the filters.
          </p>
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', marginTop: '0.5rem' }}>
            <button className="btn btn-secondary" onClick={handleClearFilters}>
              Reset Filters
            </button>
            <button className="btn btn-primary" onClick={() => onAddNewDraft()}>
              Create First Draft
            </button>
          </div>
        </div>
      ) : (
        // Drafts List Grid
        <div className="drafts-grid">
          {filteredDrafts.map((draft) => {
            let statusClass = 'bg-draft';
            if (draft.status === 'scheduled') statusClass = 'bg-scheduled';
            if (draft.status === 'published') statusClass = 'bg-published';

            return (
              <div key={draft.id} className="glass-card draft-card">
                
                <div className="draft-card-header">
                  <h3 className="draft-card-title">{draft.title || 'Untitled Post'}</h3>
                  <span className={`draft-status-badge ${statusClass}`}>
                    {draft.status}
                  </span>
                </div>

                <p className="draft-card-body">
                  {draft.content || <em style={{ color: 'var(--text-muted)' }}>No content written yet. Write content in the editor...</em>}
                </p>

                <div className="draft-card-footer">
                  {/* Tag List */}
                  {draft.tags.length > 0 && (
                    <div className="draft-tags-container">
                      {draft.tags.map((tag) => (
                        <span 
                          key={tag} 
                          className="tag-badge"
                          style={{ cursor: 'pointer' }}
                          onClick={() => handleAddTagFilter(tag)}
                          title="Click to filter by this tag"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Metadata and Actions */}
                  <div className="draft-meta">
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <Calendar size={12} />
                      {draft.status === 'scheduled' && draft.scheduledDate ? (
                        <span style={{ color: 'var(--color-cyan)', fontWeight: 600 }}>
                          Scheduled: {formatDate(draft.scheduledDate)}
                        </span>
                      ) : (
                        <span>Updated: {formatDate(draft.updatedAt)}</span>
                      )}
                    </span>

                    <div className="draft-card-actions">
                      <button 
                        className="btn btn-secondary btn-icon-only" 
                        onClick={() => onEditDraft(draft)}
                        title="Edit Draft"
                        style={{ width: '32px', height: '32px' }}
                      >
                        <Edit3 size={14} />
                      </button>
                      <button 
                        className="btn btn-danger btn-icon-only" 
                        onClick={() => onDeleteDraft(draft.id)}
                        title="Delete Draft"
                        style={{ width: '32px', height: '32px' }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
