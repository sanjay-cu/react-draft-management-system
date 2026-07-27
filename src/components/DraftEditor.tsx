import React, { useState, useEffect } from 'react';
import { X, Plus, Tag, Calendar, Info } from 'lucide-react';
import type { Draft } from '../types';

interface DraftEditorProps {
  draft: Draft | null; // null means we are creating a new draft
  onClose: () => void;
  onSave: (draft: Draft) => Promise<void>;
  initialScheduledDate?: string; // Pre-filled date from calendar click
}

export const DraftEditor: React.FC<DraftEditorProps> = ({
  draft,
  onClose,
  onSave,
  initialScheduledDate,
}) => {
  // Local form state
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [status, setStatus] = useState<'draft' | 'scheduled' | 'published'>('draft');
  const [tags, setTags] = useState<string[]>([]);
  const [scheduledDate, setScheduledDate] = useState('');
  const [tagInput, setTagInput] = useState('');
  
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Initialize form state when the editor opens
  useEffect(() => {
    if (draft) {
      setTitle(draft.title);
      setContent(draft.content);
      setStatus(draft.status);
      setTags(draft.tags);
      setScheduledDate(draft.scheduledDate || '');
    } else {
      // New Draft
      setTitle('');
      setContent('');
      setStatus(initialScheduledDate ? 'scheduled' : 'draft');
      setTags([]);
      setScheduledDate(initialScheduledDate || '');
    }
    setErrorMsg(null);
  }, [draft, initialScheduledDate]);

  // Form submission handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (title.trim() === '') {
      setErrorMsg('Please specify a title for the post.');
      return;
    }

    if (status === 'scheduled' && !scheduledDate) {
      setErrorMsg('Please select a release date for scheduling.');
      return;
    }

    setIsSaving(true);
    setErrorMsg(null);

    const draftData: Draft = {
      id: draft?.id || 'd_' + Math.random().toString(36).substr(2, 9),
      title: title.trim(),
      content: content.trim(),
      status,
      tags,
      scheduledDate: status === 'scheduled' ? scheduledDate : undefined,
      createdAt: draft?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    try {
      await onSave(draftData);
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Error occurred while saving draft.');
    } finally {
      setIsSaving(false);
    }
  };

  // Tag manager actions
  const handleAddTag = () => {
    const cleaned = tagInput.trim().replace(/^#/, '');
    if (cleaned && !tags.includes(cleaned)) {
      setTags([...tags, cleaned]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  const handleTagInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddTag();
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-container" onClick={(e) => e.stopPropagation()}>
        
        {/* Header */}
        <div className="modal-header">
          <h3 className="modal-title">
            {draft ? 'Edit Post Draft' : 'Create New Draft'}
          </h3>
          <button className="btn btn-secondary btn-icon-only" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {/* Body Form */}
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {errorMsg && (
              <div style={{ 
                background: 'var(--color-rose-glow)', 
                border: '1px solid var(--color-rose)', 
                color: 'var(--color-rose)', 
                padding: '0.75rem 1rem', 
                borderRadius: 'var(--radius-md)',
                fontSize: '0.875rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}>
                <Info size={16} />
                {errorMsg}
              </div>
            )}

            {/* Title */}
            <div className="form-group">
              <label className="form-label" htmlFor="draft-title">Post Title</label>
              <input
                id="draft-title"
                type="text"
                placeholder="Enter a compelling title..."
                className="form-input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                autoComplete="off"
              />
            </div>

            {/* Content Textarea */}
            <div className="form-group">
              <label className="form-label" htmlFor="draft-content">Body Content</label>
              <textarea
                id="draft-content"
                placeholder="Start writing your thoughts..."
                className="form-input form-textarea"
                value={content}
                onChange={(e) => setContent(e.target.value)}
              />
            </div>

            {/* Status Select and Scheduled Date Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="draft-status">Status</label>
                <select
                  id="draft-status"
                  className="select-input"
                  style={{ width: '100%' }}
                  value={status}
                  onChange={(e) => setStatus(e.target.value as any)}
                >
                  <option value="draft">In Progress (Draft)</option>
                  <option value="scheduled">Scheduled for Release</option>
                  <option value="published">Published</option>
                </select>
              </div>

              {status === 'scheduled' && (
                <div className="form-group">
                  <label className="form-label" htmlFor="draft-date">Release Date</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      id="draft-date"
                      type="date"
                      className="form-input"
                      style={{ width: '100%', paddingLeft: '2.5rem' }}
                      value={scheduledDate}
                      onChange={(e) => setScheduledDate(e.target.value)}
                    />
                    <Calendar 
                      size={16} 
                      style={{ 
                        position: 'absolute', 
                        left: '12px', 
                        top: '50%', 
                        transform: 'translateY(-50%)', 
                        color: 'var(--text-muted)' 
                      }} 
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Tags Manager */}
            <div className="form-group">
              <label className="form-label" htmlFor="tag-input-field">Categorization Tags</label>
              <div className="tag-input-wrapper">
                <input
                  id="tag-input-field"
                  type="text"
                  placeholder="Add custom tags (e.g. Design, React)..."
                  className="form-input"
                  style={{ flexGrow: 1 }}
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={handleTagInputKeyDown}
                  autoComplete="off"
                />
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  onClick={handleAddTag}
                  style={{ padding: '0.625rem 1rem' }}
                >
                  <Plus size={16} />
                  Add
                </button>
              </div>

              {/* Display Current Tags list */}
              {tags.length > 0 && (
                <div className="draft-tags-container" style={{ marginTop: '0.5rem' }}>
                  {tags.map((tag) => (
                    <span 
                      key={tag} 
                      className="active-tag-item" 
                      style={{ background: 'var(--bg-input)', color: 'var(--text-primary)', border: '1px solid var(--border-color)' }}
                    >
                      <Tag size={12} style={{ color: 'var(--text-muted)' }} />
                      {tag}
                      <button 
                        type="button"
                        className="active-tag-remove" 
                        onClick={() => handleRemoveTag(tag)}
                        style={{ marginLeft: '4px' }}
                      >
                        <X size={12} style={{ color: 'var(--text-muted)' }} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="form-actions">
            <button 
              type="button" 
              className="btn btn-secondary" 
              onClick={onClose}
              disabled={isSaving}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={isSaving}
              style={{ minWidth: '120px' }}
            >
              {isSaving ? (
                <>
                  <div className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px' }} />
                  Saving...
                </>
              ) : (
                'Save Draft'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
