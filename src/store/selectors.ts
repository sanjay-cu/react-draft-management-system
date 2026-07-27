import { createSelector } from 'reselect';
import type { Draft, FilterState } from '../types';

// State inputs selectors
export const selectRawDrafts = (state: { drafts: Draft[]; filters: FilterState }) => state.drafts;
export const selectFilters = (state: { drafts: Draft[]; filters: FilterState }) => state.filters;

// Selector execution performance counters (for educational/demonstration purposes)
export const selectorPerfCounters = {
  filteredDrafts: 0,
  tagStats: 0,
  statusStats: 0,
  calendarView: 0,
  analyticsSummary: 0,
};

// 1. Memoized selector for filtering and sorting drafts
export const selectFilteredDrafts = createSelector(
  [selectRawDrafts, selectFilters],
  (drafts, filters) => {
    selectorPerfCounters.filteredDrafts++;
    console.log(`%c[Reselect Profile] selectFilteredDrafts recalculated (${selectorPerfCounters.filteredDrafts} times)`, 'color: #818cf8; font-weight: bold;');

    const { searchQuery, status, selectedTags, sortBy, sortOrder } = filters;

    // Filter
    let result = drafts.filter((draft) => {
      // Search text filter (title or content)
      const matchesSearch =
        searchQuery.trim() === '' ||
        draft.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        draft.content.toLowerCase().includes(searchQuery.toLowerCase());

      // Status filter
      const matchesStatus = status === 'all' || draft.status === status;

      // Tags filter (draft must have all selected tags)
      const matchesTags =
        selectedTags.length === 0 ||
        selectedTags.every((t) => draft.tags.includes(t));

      return matchesSearch && matchesStatus && matchesTags;
    });

    // Sort
    result = [...result].sort((a, b) => {
      let comparison = 0;
      if (sortBy === 'title') {
        comparison = a.title.localeCompare(b.title);
      } else {
        const dateA = new Date(a[sortBy]).getTime();
        const dateB = new Date(b[sortBy]).getTime();
        comparison = dateA - dateB;
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return result;
  }
);

// 2. Memoized selector for calculating tag distribution stats
export const selectTagStats = createSelector(
  [selectRawDrafts],
  (drafts) => {
    selectorPerfCounters.tagStats++;
    console.log(`%c[Reselect Profile] selectTagStats recalculated (${selectorPerfCounters.tagStats} times)`, 'color: #38bdf8; font-weight: bold;');

    const counts: { [tag: string]: number } = {};
    drafts.forEach((draft) => {
      draft.tags.forEach((tag) => {
        counts[tag] = (counts[tag] || 0) + 1;
      });
    });

    return Object.entries(counts)
      .map(([tag, count]) => ({ tag, count }))
      .sort((a, b) => b.count - a.count);
  }
);

// 3. Memoized selector for calculating draft status statistics
export const selectStatusStats = createSelector(
  [selectRawDrafts],
  (drafts) => {
    selectorPerfCounters.statusStats++;
    console.log(`%c[Reselect Profile] selectStatusStats recalculated (${selectorPerfCounters.statusStats} times)`, 'color: #34d399; font-weight: bold;');

    const stats = {
      draft: 0,
      scheduled: 0,
      published: 0,
      total: drafts.length,
    };

    drafts.forEach((draft) => {
      if (draft.status in stats) {
        stats[draft.status as 'draft' | 'scheduled' | 'published']++;
      }
    });

    return stats;
  }
);

// 4. Memoized selector for grouping scheduled drafts/posts by date for calendar view
export const selectCalendarView = createSelector(
  [selectRawDrafts],
  (drafts) => {
    selectorPerfCounters.calendarView++;
    console.log(`%c[Reselect Profile] selectCalendarView recalculated (${selectorPerfCounters.calendarView} times)`, 'color: #fb7185; font-weight: bold;');

    const scheduled = drafts.filter((d) => d.status === 'scheduled' && d.scheduledDate);
    const groups: { [dateString: string]: Draft[] } = {};

    scheduled.forEach((draft) => {
      const date = draft.scheduledDate!;
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(draft);
    });

    return groups;
  }
);

// 5. Memoized selector for compiling analytics metrics
export const selectAnalyticsSummary = createSelector(
  [selectRawDrafts, selectStatusStats, selectTagStats],
  (drafts, statusStats, tagStats) => {
    selectorPerfCounters.analyticsSummary++;
    console.log(`%c[Reselect Profile] selectAnalyticsSummary recalculated (${selectorPerfCounters.analyticsSummary} times)`, 'color: #e2e8f0; font-weight: bold;');

    const totalWordCount = drafts.reduce((sum, d) => sum + d.content.split(/\s+/).filter(Boolean).length, 0);
    const avgWordCount = drafts.length > 0 ? Math.round(totalWordCount / drafts.length) : 0;

    // Find the tag that is used the most
    const topTag = tagStats.length > 0 ? tagStats[0].tag : 'None';

    // Activity log (e.g. recently updated drafts)
    const recentActivity = [...drafts]
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
      .slice(0, 5)
      .map((d) => ({
        id: d.id,
        title: d.title,
        status: d.status,
        updatedAt: d.updatedAt,
      }));

    return {
      avgWordCount,
      topTag,
      recentActivity,
      completenessRate: statusStats.total > 0 
        ? Math.round(((statusStats.published + statusStats.scheduled) / statusStats.total) * 100) 
        : 0
    };
  }
);
