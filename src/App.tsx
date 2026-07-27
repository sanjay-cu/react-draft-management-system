import { useState, useEffect } from 'react';
import { 
  BarChart3, 
  Calendar as CalendarIcon, 
  FileText, 
  Sun, 
  Moon, 
  AlertCircle,
  Sparkles
} from 'lucide-react';
import type { Draft, FilterState } from './types';
import { MockDraftAPI } from './api/mockApi';
import { Dashboard } from './components/Dashboard';
import { CalendarView } from './components/CalendarView';
import { DraftList } from './components/DraftList';
import { DraftEditor } from './components/DraftEditor';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'info' | 'error';
}

function App() {
  // Global states
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Navigation & Modal state
  const [activeTab, setActiveTab] = useState<'dashboard' | 'drafts' | 'calendar'>('dashboard');
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingDraft, setEditingDraft] = useState<Draft | null>(null);
  const [prefilledCalendarDate, setPrefilledCalendarDate] = useState<string | undefined>(undefined);
  
  // Active Filter state
  const [filters, setFilters] = useState<FilterState>({
    searchQuery: '',
    status: 'all',
    selectedTags: [],
    sortBy: 'updatedAt',
    sortOrder: 'desc',
  });

  // Theme state
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  // Toasts state
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Toast Helper
  const addToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    
    // Auto-dismiss toast
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  // Toggle Theme helper
  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    if (newTheme === 'light') {
      document.documentElement.classList.add('light');
    } else {
      document.documentElement.classList.remove('light');
    }
    addToast(`Theme switched to ${newTheme} mode`, 'info');
  };

  // Fetch initial drafts on mount
  useEffect(() => {
    const loadDrafts = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await MockDraftAPI.fetchDrafts();
        setDrafts(data);
        addToast('Synced drafts with local database', 'info');
      } catch (err: any) {
        setError('Failed to fetch drafts: ' + (err.message || 'Server error'));
        addToast('Failed to load drafts', 'error');
      } finally {
        setLoading(false);
      }
    };

    loadDrafts();
  }, []);

  // Save / Update Draft Handler
  const handleSaveDraft = async (savedDraft: Draft) => {
    // Optimistically update or wait for API
    try {
      const result = await MockDraftAPI.saveDraft(savedDraft);
      setDrafts((prev) => {
        const exists = prev.some((d) => d.id === result.id);
        if (exists) {
          return prev.map((d) => (d.id === result.id ? result : d));
        } else {
          return [...prev, result];
        }
      });
      addToast(
        savedDraft.id.startsWith('d_') 
          ? 'Created new draft successfully' 
          : 'Updated draft contents', 
        'success'
      );
    } catch (err: any) {
      addToast(err.message || 'Could not save draft changes', 'error');
      throw err;
    }
  };

  // Delete Draft Handler
  const handleDeleteDraft = async (id: string) => {
    const draftToDelete = drafts.find((d) => d.id === id);
    const title = draftToDelete?.title || 'this draft';
    
    if (!window.confirm(`Are you sure you want to permanently delete "${title}"?`)) {
      return;
    }

    // Set loading index locally
    try {
      await MockDraftAPI.deleteDraft(id);
      setDrafts((prev) => prev.filter((d) => d.id !== id));
      addToast('Draft permanently deleted', 'success');
    } catch (err: any) {
      addToast('Failed to delete draft', 'error');
    }
  };

  // Editor toggle helper
  const openEditModal = (draft: Draft) => {
    setEditingDraft(draft);
    setPrefilledCalendarDate(undefined);
    setIsEditorOpen(true);
  };

  const openNewDraftModal = (initialDate?: string) => {
    setEditingDraft(null);
    setPrefilledCalendarDate(initialDate);
    setIsEditorOpen(true);
  };

  return (
    <>
      {/* Header Bar */}
      <header className="app-header">
        <div className="logo-section">
          <div className="logo-icon">D</div>
          <span className="logo-text">Draftify Selector Studio</span>
        </div>

        <div className="header-actions">
          {/* Navigation Tabs */}
          <div className="tabs-container">
            <button 
              className={`tab-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => setActiveTab('dashboard')}
            >
              <BarChart3 size={16} />
              Dashboard
            </button>
            <button 
              className={`tab-btn ${activeTab === 'drafts' ? 'active' : ''}`}
              onClick={() => setActiveTab('drafts')}
            >
              <FileText size={16} />
              Drafts Editor
            </button>
            <button 
              className={`tab-btn ${activeTab === 'calendar' ? 'active' : ''}`}
              onClick={() => setActiveTab('calendar')}
            >
              <CalendarIcon size={16} />
              Calendar Planner
            </button>
          </div>

          {/* Theme Toggle Button */}
          <button onClick={toggleTheme} className="btn btn-secondary btn-icon-only" title="Toggle theme">
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </header>

      {/* Main Workspace Container */}
      <main className="app-container">
        {error && (
          <div style={{ 
            background: 'var(--color-rose-glow)', 
            border: '1px solid var(--color-rose)', 
            color: 'var(--color-rose)', 
            padding: '1rem', 
            borderRadius: 'var(--radius-lg)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            fontWeight: 600
          }}>
            <AlertCircle size={20} />
            {error}
          </div>
        )}

        {/* Dynamic Views Switcher */}
        {activeTab === 'dashboard' && (
          <Dashboard drafts={drafts} filters={filters} />
        )}

        {activeTab === 'drafts' && (
          <DraftList 
            drafts={drafts}
            filters={filters}
            onFilterChange={setFilters}
            onEditDraft={openEditModal}
            onDeleteDraft={handleDeleteDraft}
            loading={loading}
            onAddNewDraft={() => openNewDraftModal()}
          />
        )}

        {activeTab === 'calendar' && (
          <CalendarView 
            drafts={drafts}
            onEditDraft={openEditModal}
            onAddNewDraft={openNewDraftModal}
          />
        )}
      </main>

      {/* Draft Editor Modal Dialog */}
      {isEditorOpen && (
        <DraftEditor 
          draft={editingDraft}
          onClose={() => setIsEditorOpen(false)}
          onSave={handleSaveDraft}
          initialScheduledDate={prefilledCalendarDate}
        />
      )}

      {/* Toast Notifications Overlay */}
      <div className="toasts-container">
        {toasts.map((toast) => (
          <div 
            key={toast.id} 
            className={`toast toast-${toast.type}`}
          >
            <Sparkles size={16} style={{ 
              color: toast.type === 'success' ? 'var(--color-emerald)' : 
                     toast.type === 'error' ? 'var(--color-rose)' : 'var(--color-indigo)' 
            }} />
            <span>{toast.message}</span>
          </div>
        ))}
      </div>
    </>
  );
}

export default App;
