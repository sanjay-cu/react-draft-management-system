import React, { useState } from 'react';
import { 
  FileText, 
  Calendar, 
  CheckCircle, 
  TrendingUp, 
  BarChart3, 
  Clock, 
  Cpu, 
  Activity,
} from 'lucide-react';
import type { Draft, FilterState } from '../types';
import { 
  selectStatusStats, 
  selectTagStats, 
  selectAnalyticsSummary, 
  selectorPerfCounters 
} from '../store/selectors';

interface DashboardProps {
  drafts: Draft[];
  filters: FilterState;
}

export const Dashboard: React.FC<DashboardProps> = ({ drafts, filters }) => {
  const [dummyRenderTrigger, setDummyRenderTrigger] = useState(0);

  // Derive memoized statistics
  const state = { drafts, filters };
  const statusStats = selectStatusStats(state);
  const tagStats = selectTagStats(state);
  const analyticsSummary = selectAnalyticsSummary(state);

  const forceReRender = () => {
    setDummyRenderTrigger(prev => prev + 1);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Selector Performance Profiler (Educational Panel) */}
      <div className="glass-card perf-profiler">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 800 }}>
              <Cpu size={20} className="color-indigo" />
              Selector Performance Profiler
            </h3>
            <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
              Shows execution counts for memoized selectors. Triggering component re-renders will <strong>not</strong> increment these counters unless the drafts or filters actually change.
            </p>
          </div>
          <button onClick={forceReRender} className="btn btn-secondary btn-sm" style={{ padding: '0.4rem 1rem' }}>
            Force Render (Render Count: {dummyRenderTrigger})
          </button>
        </div>
        
        <div className="perf-grid">
          <div className="perf-item">
            <div className="perf-val">{selectorPerfCounters.statusStats}</div>
            <div className="perf-label">selectStatusStats</div>
          </div>
          <div className="perf-item">
            <div className="perf-val">{selectorPerfCounters.tagStats}</div>
            <div className="perf-label">selectTagStats</div>
          </div>
          <div className="perf-item">
            <div className="perf-val">{selectorPerfCounters.analyticsSummary}</div>
            <div className="perf-label">selectAnalyticsSummary</div>
          </div>
          <div className="perf-item">
            <div className="perf-val">{selectorPerfCounters.filteredDrafts}</div>
            <div className="perf-label">selectFilteredDrafts</div>
          </div>
          <div className="perf-item">
            <div className="perf-val">{selectorPerfCounters.calendarView}</div>
            <div className="perf-label">selectCalendarView</div>
          </div>
        </div>
      </div>

      {/* Analytics Summary Row */}
      <div className="analytics-grid">
        <div className="glass-card stat-card">
          <div className="stat-icon bg-total">
            <BarChart3 size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-label">Total Drafts</span>
            <span className="stat-value">{statusStats.total}</span>
          </div>
        </div>

        <div className="glass-card stat-card">
          <div className="stat-icon bg-draft">
            <FileText size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-label">In Progress</span>
            <span className="stat-value">{statusStats.draft}</span>
          </div>
        </div>

        <div className="glass-card stat-card">
          <div className="stat-icon bg-scheduled">
            <Calendar size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-label">Scheduled</span>
            <span className="stat-value">{statusStats.scheduled}</span>
          </div>
        </div>

        <div className="glass-card stat-card">
          <div className="stat-icon bg-published">
            <CheckCircle size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-label">Published</span>
            <span className="stat-value">{statusStats.published}</span>
          </div>
        </div>
      </div>

      {/* Content Details Grid */}
      <div className="dashboard-content">
        {/* Left Section: Tag Distribution & Content Metrics */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          <div className="glass-card">
            <h3 className="card-title">
              <TrendingUp size={18} style={{ color: 'var(--color-indigo)' }} />
              Content Metrics & Progress
            </h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginTop: '0.5rem' }}>
              <div style={{ background: 'var(--bg-main)', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Completeness Rate</div>
                <div style={{ fontSize: '1.75rem', fontWeight: 800, marginTop: '0.25rem', color: 'var(--color-emerald)' }}>
                  {analyticsSummary.completenessRate}%
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                  Percentage of posts published or scheduled
                </div>
              </div>
              
              <div style={{ background: 'var(--bg-main)', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Avg Word Count</div>
                <div style={{ fontSize: '1.75rem', fontWeight: 800, marginTop: '0.25rem', color: 'var(--color-cyan)' }}>
                  {analyticsSummary.avgWordCount} words
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                  Average length across all posts
                </div>
              </div>

              <div style={{ background: 'var(--bg-main)', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Trending Topic</div>
                <div style={{ fontSize: '1.75rem', fontWeight: 800, marginTop: '0.25rem', color: 'var(--color-indigo)' }}>
                  #{analyticsSummary.topTag}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                  Most frequently used tag
                </div>
              </div>
            </div>
          </div>

          <div className="glass-card">
            <h3 className="card-title">
              <BarChart3 size={18} style={{ color: 'var(--color-cyan)' }} />
              Tag Distribution
            </h3>
            {tagStats.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>No tags available. Create draft posts and add tags to populate this analytics widget.</p>
            ) : (
              <div className="tag-list">
                {tagStats.map(({ tag, count }) => {
                  const maxCount = tagStats[0].count;
                  const percentage = maxCount > 0 ? (count / maxCount) * 100 : 0;
                  return (
                    <div key={tag} className="tag-stat-item">
                      <span className="tag-badge" style={{ minWidth: '80px', textAlign: 'center' }}>
                        {tag}
                      </span>
                      <div className="tag-stat-bar-container">
                        <div 
                          className="tag-stat-bar" 
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      <span className="tag-stat-count">{count}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Section: Recent Activity Timeline */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column' }}>
          <h3 className="card-title">
            <Activity size={18} style={{ color: 'var(--color-rose)' }} />
            Recent Activity
          </h3>
          {analyticsSummary.recentActivity.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>No updates recorded yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', flexGrow: 1 }}>
              {analyticsSummary.recentActivity.map((activity, idx) => {
                let badgeClass = 'bg-draft';
                if (activity.status === 'scheduled') badgeClass = 'bg-scheduled';
                if (activity.status === 'published') badgeClass = 'bg-published';
                
                const timeStr = new Date(activity.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                const dateStr = new Date(activity.updatedAt).toLocaleDateString([], { month: 'short', day: 'numeric' });

                return (
                  <div key={activity.id} style={{ 
                    display: 'flex', 
                    gap: '0.75rem', 
                    position: 'relative',
                    paddingBottom: idx === analyticsSummary.recentActivity.length - 1 ? 0 : '1rem'
                  }}>
                    {/* Visual line tracker */}
                    {idx !== analyticsSummary.recentActivity.length - 1 && (
                      <div style={{ 
                        position: 'absolute', 
                        left: '12px', 
                        top: '24px', 
                        bottom: 0, 
                        width: '2px', 
                        background: 'var(--border-color)' 
                      }} />
                    )}
                    
                    <div style={{ 
                      width: '26px', 
                      height: '26px', 
                      borderRadius: '50%', 
                      background: 'var(--bg-input)', 
                      border: '2px solid var(--border-color)',
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center',
                      flexShrink: 0
                    }}>
                      <Clock size={12} style={{ color: 'var(--text-muted)' }} />
                    </div>

                    <div style={{ flexGrow: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <h4 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-primary)', maxWidth: '170px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {activity.title}
                        </h4>
                        <span className={`draft-status-badge ${badgeClass}`} style={{ fontSize: '0.6rem', padding: '1px 6px' }}>
                          {activity.status}
                        </span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.25rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        <span>Updated draft</span>
                        <span>{dateStr}, {timeStr}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
