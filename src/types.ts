export interface Draft {
  id: string;
  title: string;
  content: string;
  status: 'draft' | 'scheduled' | 'published';
  tags: string[];
  scheduledDate?: string; // Format: YYYY-MM-DD
  createdAt: string;
  updatedAt: string;
}

export interface FilterState {
  searchQuery: string;
  status: 'all' | 'draft' | 'scheduled' | 'published';
  selectedTags: string[];
  sortBy: 'createdAt' | 'updatedAt' | 'title';
  sortOrder: 'asc' | 'desc';
}

export interface AppState {
  drafts: Draft[];
  filters: FilterState;
  loading: boolean;
  error: string | null;
}
