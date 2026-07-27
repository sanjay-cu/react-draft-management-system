import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';
import type { Draft } from '../types';
import { selectCalendarView } from '../store/selectors';

interface CalendarViewProps {
  drafts: Draft[];
  onEditDraft: (draft: Draft) => void;
  onAddNewDraft: (initialDate?: string) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({ drafts, onEditDraft, onAddNewDraft }) => {
  const [currentDate, setCurrentDate] = useState(new Date(2026, 6, 27)); // Seeding specifically to July 27, 2026

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth(); // 0-indexed

  // Group scheduled drafts using the memoized selector
  const state = { drafts, filters: {} as any }; // filters not needed for calendar selector
  const calendarGroups = selectCalendarView(state);

  // Month navigation handlers
  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  // Helper calculations for calendar grid
  const firstDayOfMonth = new Date(year, month, 1).getDay(); // 0 is Sunday, 1 is Monday, etc.
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  // Create list of days
  const calendarCells: { dateString: string; dayNum: number; isCurrentMonth: boolean; isToday: boolean }[] = [];

  const todayStr = new Date().toISOString().split('T')[0];

  // Fill in previous month's trailing days
  for (let i = firstDayOfMonth - 1; i >= 0; i--) {
    const dayVal = daysInPrevMonth - i;
    const prevMonthIdx = month - 1;
    const prevYearVal = prevMonthIdx < 0 ? year - 1 : year;
    const prevMonthVal = prevMonthIdx < 0 ? 11 : prevMonthIdx;
    
    // Construct date string
    const mStr = String(prevMonthVal + 1).padStart(2, '0');
    const dStr = String(dayVal).padStart(2, '0');
    const dateString = `${prevYearVal}-${mStr}-${dStr}`;

    calendarCells.push({
      dateString,
      dayNum: dayVal,
      isCurrentMonth: false,
      isToday: dateString === todayStr
    });
  }

  // Fill in current month's days
  for (let i = 1; i <= daysInMonth; i++) {
    const mStr = String(month + 1).padStart(2, '0');
    const dStr = String(i).padStart(2, '0');
    const dateString = `${year}-${mStr}-${dStr}`;

    calendarCells.push({
      dateString,
      dayNum: i,
      isCurrentMonth: true,
      isToday: dateString === todayStr
    });
  }

  // Fill in next month's leading days to make a grid of 35 or 42 cells (standard calendar grids)
  const remainingCells = calendarCells.length % 7 === 0 ? 0 : 7 - (calendarCells.length % 7);
  for (let i = 1; i <= remainingCells; i++) {
    const nextMonthIdx = month + 1;
    const nextYearVal = nextMonthIdx > 11 ? year + 1 : year;
    const nextMonthVal = nextMonthIdx > 11 ? 0 : nextMonthIdx;

    const mStr = String(nextMonthVal + 1).padStart(2, '0');
    const dStr = String(i).padStart(2, '0');
    const dateString = `${nextYearVal}-${mStr}-${dStr}`;

    calendarCells.push({
      dateString,
      dayNum: i,
      isCurrentMonth: false,
      isToday: dateString === todayStr
    });
  }

  const handleCellClick = (cellDate: string) => {
    onAddNewDraft(cellDate);
  };

  return (
    <div className="glass-card">
      <div className="calendar-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div className="stat-icon bg-scheduled" style={{ width: '40px', height: '40px' }}>
            <CalendarIcon size={20} />
          </div>
          <div>
            <h3 style={{ fontWeight: 800 }}>Draft Schedule Planner</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Assign drafts to specific release calendars.</p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span className="calendar-month-year">
            {monthNames[month]} {year}
          </span>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button onClick={handlePrevMonth} className="btn btn-secondary btn-icon-only">
              <ChevronLeft size={18} />
            </button>
            <button onClick={handleNextMonth} className="btn btn-secondary btn-icon-only">
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>

      <div className="calendar-grid">
        {/* Days of week header */}
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div key={day} className="calendar-day-header">
            {day}
          </div>
        ))}

        {/* Days matrix */}
        {calendarCells.map((cell, idx) => {
          const scheduledPosts = calendarGroups[cell.dateString] || [];
          
          return (
            <div 
              key={idx} 
              className={`calendar-day ${!cell.isCurrentMonth ? 'different-month' : ''} ${cell.isToday ? 'today' : ''}`}
              onClick={() => handleCellClick(cell.dateString)}
            >
              <span className="calendar-day-num">{cell.dayNum}</span>
              
              <div className="calendar-scheduled-items">
                {scheduledPosts.map((post) => (
                  <div 
                    key={post.id} 
                    className="calendar-post-indicator"
                    title={post.title}
                    onClick={(e) => {
                      e.stopPropagation(); // prevent adding new draft trigger on click cell
                      onEditDraft(post);
                    }}
                  >
                    {post.title}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      
      <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
          <div style={{ width: '12px', height: '12px', background: 'var(--color-indigo)', borderRadius: '3px' }} />
          <span>Today</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
          <div style={{ width: '12px', height: '12px', background: 'var(--color-cyan)', borderRadius: '3px' }} />
          <span>Scheduled Post (Click to edit)</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
          <div style={{ width: '12px', height: '12px', border: '1px solid var(--border-color)', borderRadius: '3px' }} />
          <span>Empty Cell (Click to schedule a new draft here)</span>
        </div>
      </div>
    </div>
  );
};
