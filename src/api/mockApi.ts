import type { Draft } from '../types';

const LOCAL_STORAGE_KEY = 'draft_manager_posts';
const LATENCY_MS = 800; // Simulated network delay

// Helper to get raw drafts from localStorage
const getStoredDrafts = (): Draft[] => {
  const data = localStorage.getItem(LOCAL_STORAGE_KEY);
  if (!data) return [];
  try {
    return JSON.parse(data);
  } catch {
    return [];
  }
};

// Helper to set drafts in localStorage
const setStoredDrafts = (drafts: Draft[]): void => {
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(drafts));
};

// Seed initial mock data if localStorage is empty
const seedInitialData = (): void => {
  if (getStoredDrafts().length > 0) return;

  const now = new Date();
  const getRelativeDateString = (offsetDays: number): string => {
    const d = new Date();
    d.setDate(now.getDate() + offsetDays);
    return d.toISOString().split('T')[0];
  };

  const initialDrafts: Draft[] = [
    {
      id: 'd1',
      title: 'Optimizing React Rendering with Reselect',
      content: 'In this article, we dive deep into how Reselect optimizes state selection. By memoizing inputs and outputs, we can avoid recalculations during unrelated state updates. Learn the core patterns of createSelector and when to use them...',
      status: 'published',
      tags: ['React', 'Performance', 'Reselect'],
      createdAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(now.getTime() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'd2',
      title: 'Designing Beautiful Glassmorphic UI Components',
      content: 'Glassmorphism is still incredibly popular when done right. We explore using backdrop-filter, linear gradient borders, and box-shadow settings in CSS. Learn to construct layouts that feel premium and modern...',
      status: 'published',
      tags: ['CSS', 'UX Design', 'Aesthetics'],
      createdAt: new Date(now.getTime() - 4 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'd3',
      title: 'Mastering TypeScript Generic Types',
      content: 'Generics are the powerhouse of TypeScript. Let\'s explore constraint types, mapped types, and helper types like Pick, Omit, and ReturnType. This guide provides code patterns for everyday generic use cases...',
      status: 'scheduled',
      tags: ['TypeScript', 'React'],
      scheduledDate: getRelativeDateString(2), // 2 days in the future
      createdAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'd4',
      title: 'A Guide to Async Workflows in Single Page Apps',
      content: 'How should you manage loading spinners, error alerts, and cache invalidation? We simulate REST calls, talk about optimistic updates, and detail a clear user experience pattern for saving and retrieving files.',
      status: 'scheduled',
      tags: ['React', 'UX Design', 'Performance'],
      scheduledDate: getRelativeDateString(5), // 5 days in the future
      createdAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'd5',
      title: 'State Management vs Local Component State',
      content: 'When does component local state (useState/useReducer) make sense, and when do you need global state? We discuss prop drilling, React Context, Redux, and custom hooks, highlighting performance trade-offs.',
      status: 'draft',
      tags: ['React', 'State Management'],
      createdAt: new Date(now.getTime() - 3 * 60 * 60 * 1000).toISOString(), // 3 hours ago
      updatedAt: new Date(now.getTime() - 1 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'd6',
      title: 'Exploring WebModelContextProtocol (WebMCP) for AI Agents',
      content: 'WebMCP lets AI agents interact with browser-based tools. In this tutorial, we construct a declarative form with WebMCP attributes and register custom JS functions to see how agents execute commands within client apps.',
      status: 'draft',
      tags: ['WebMCP', 'TypeScript'],
      createdAt: new Date(now.getTime() - 15 * 60 * 1000).toISOString(), // 15 mins ago
      updatedAt: new Date(now.getTime() - 15 * 60 * 1000).toISOString(),
    }
  ];

  setStoredDrafts(initialDrafts);
};

// Seed initially
seedInitialData();

export const MockDraftAPI = {
  // Fetch all drafts (simulates a GET request)
  fetchDrafts: async (): Promise<Draft[]> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(getStoredDrafts());
      }, LATENCY_MS);
    });
  },

  // Save or update a draft (simulates a POST/PUT request)
  saveDraft: async (draft: Draft): Promise<Draft> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const drafts = getStoredDrafts();
        const existingIdx = drafts.findIndex((d) => d.id === draft.id);
        const now = new Date().toISOString();

        const draftToSave: Draft = {
          ...draft,
          updatedAt: now,
          createdAt: existingIdx >= 0 ? drafts[existingIdx].createdAt : now,
        };

        if (existingIdx >= 0) {
          drafts[existingIdx] = draftToSave;
        } else {
          drafts.push(draftToSave);
        }

        setStoredDrafts(drafts);
        resolve(draftToSave);
      }, LATENCY_MS);
    });
  },

  // Delete a draft (simulates a DELETE request)
  deleteDraft: async (id: string): Promise<void> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const drafts = getStoredDrafts();
        const filtered = drafts.filter((d) => d.id !== id);
        setStoredDrafts(filtered);
        resolve();
      }, LATENCY_MS);
    });
  }
};
