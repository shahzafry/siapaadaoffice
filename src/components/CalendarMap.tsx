import { useState } from 'react';
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  addMonths,
  subMonths,
  isSameMonth,
  isSameDay,
  isWithinInterval,
  parseISO
} from 'date-fns';
import { CaretLeft, CaretRight, X } from 'phosphor-react';
import type { LeaveRecord, AvailabilityRecord } from '../types';

interface Props {
  leaves: LeaveRecord[];
  availabilities: AvailabilityRecord[];
}

type SelectedItem = { type: 'leave'; data: LeaveRecord } | { type: 'availability'; data: AvailabilityRecord } | null;

const CalendarMap = ({ leaves, availabilities }: Props) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedItem, setSelectedItem] = useState<SelectedItem>(null);

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);

  const days = eachDayOfInterval({ start: startDate, end: endDate });
  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Helper to find leaves for a day
  const getLeavesForDay = (day: Date) => {
    return leaves.filter(leave =>
      isWithinInterval(day, {
        start: parseISO(leave.startDate),
        end: parseISO(leave.endDate)
      })
    );
  };

  // Helper to find availabilities for a day
  const getAvailabilitiesForDay = (day: Date) => {
    return availabilities.filter(avail =>
      isSameDay(day, parseISO(avail.date))
    );
  };

  return (
    <div className="calendar-container">
      <div className="calendar-header">
        <h3>{format(currentDate, 'MMMM yyyy')}</h3>
        <div className="nav-buttons">
          <button onClick={() => setCurrentDate(subMonths(currentDate, 1))}>
            <CaretLeft size={24} color="var(--text-main)" />
          </button>
          <button onClick={() => setCurrentDate(addMonths(currentDate, 1))}>
            <CaretRight size={24} color="var(--text-main)" />
          </button>
        </div>
      </div>

      <div className="calendar-grid">
        {weekDays.map(day => (
          <div key={day} className="day-header">{day}</div>
        ))}

        {days.map(day => {
          const dayLeaves = getLeavesForDay(day);
          const dayAvailabilities = getAvailabilitiesForDay(day);
          const isCurrentMonth = isSameMonth(day, monthStart);
          const isToday = isSameDay(day, new Date());

          return (
            <div
              key={day.toISOString()}
              className={`calendar-day ${!isCurrentMonth ? 'disabled' : ''} ${isToday ? 'today' : ''}`}
            >
              <span className="day-number">{format(day, 'd')}</span>

              <div className="leaves-stack">
                {/* Leaves */}
                {dayLeaves.map(leave => {
                  let typeDisplay = leave.type === 'Replace Leave' ? 'Replacement' :
                    leave.type === 'Annual' ? 'AL' :
                      leave.type === 'Emergency' ? 'EL' :
                        leave.type === 'Medical' ? 'MC' : leave.type;

                  return (
                    <div
                      key={leave.id}
                      className="leave-indicator"
                      onClick={(e) => { e.stopPropagation(); setSelectedItem({ type: 'leave', data: leave }); }}
                      title="Click to view details"
                      style={{
                        backgroundColor: leave.avatarColor || 'var(--accent)',
                        borderLeft: `3px solid ${leave.avatarColor || 'var(--accent)'}`,
                        cursor: 'pointer'
                      }}
                    >
                      <span className="leave-name">{leave.userName} - {typeDisplay} Leave</span>
                    </div>
                  );
                })}

                {/* Availabilities */}
                {dayAvailabilities.map(avail => (
                  <div
                    key={avail.id}
                    className="availability-indicator"
                    onClick={(e) => { e.stopPropagation(); setSelectedItem({ type: 'availability', data: avail }); }}
                    title="Click to view details"
                    style={{
                      backgroundColor: avail.avatarColor || 'var(--success)',
                      cursor: 'pointer'
                    }}
                  >
                    <span className="avail-name">{avail.userName} - Not Available</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Leave Details Modal */}
      {selectedItem?.type === 'leave' && (
        <div className="modal-overlay" onClick={() => setSelectedItem(null)}>
          <div className="details-card" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Leave Details</h3>
              <button onClick={() => setSelectedItem(null)}><X size={20} /></button>
            </div>
            <div className="details-content">
              <div className="user-section">
                <div className="avatar-small" style={{ background: selectedItem.data.avatarColor }}>{selectedItem.data.userName[0]}</div>
                <span className="user-name">{selectedItem.data.userName}</span>
              </div>
              <div className="info-row">
                <label>Type:</label>
                <span>{selectedItem.data.type}</span>
              </div>
              <div className="info-row">
                <label>Days:</label>
                <span>{selectedItem.data.days} day{selectedItem.data.days !== 1 ? 's' : ''}</span>
              </div>
              <div className="info-row">
                <label>Dates:</label>
                <span>{format(parseISO(selectedItem.data.startDate), 'MMM d')} - {format(parseISO(selectedItem.data.endDate), 'MMM d, yyyy')}</span>
              </div>
              {selectedItem.data.reason && (
                <div className="info-row">
                  <label>Reason:</label>
                  <p className="reason-text">"{selectedItem.data.reason}"</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Availability Details Modal */}
      {selectedItem?.type === 'availability' && (
        <div className="modal-overlay" onClick={() => setSelectedItem(null)}>
          <div className="details-card availability-card" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Availability Details</h3>
              <button onClick={() => setSelectedItem(null)}><X size={20} /></button>
            </div>
            <div className="details-content">
              <div className="user-section">
                <div className="avatar-small" style={{ background: selectedItem.data.avatarColor }}>{selectedItem.data.userName[0]}</div>
                <span className="user-name">{selectedItem.data.userName}</span>
              </div>
              <div className="info-row">
                <label>Venue:</label>
                <span className="venue-badge">{selectedItem.data.venue}</span>
              </div>
              <div className="info-row">
                <label>Date:</label>
                <span>{format(parseISO(selectedItem.data.date), 'EEEE, MMM d, yyyy')}</span>
              </div>
              <div className="info-row">
                <label>Time:</label>
                <span>{selectedItem.data.startTime} - {selectedItem.data.endTime}</span>
              </div>
              {selectedItem.data.reason && (
                <div className="info-row">
                  <label>Notes:</label>
                  <p className="reason-text">"{selectedItem.data.reason}"</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <style>{`
        .calendar-container {
          background: var(--bg-card);
          border-radius: var(--radius-lg);
          padding: 1.5rem;
          border: 1px solid var(--glass-border);
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
        }

        .calendar-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
        }

        .calendar-header h3 {
          font-size: 1.5rem;
          font-weight: 600;
        }

        .nav-buttons {
          display: flex;
          gap: 1rem;
        }

        .nav-buttons button {
          padding: 0.5rem;
          border-radius: var(--radius-sm);
          transition: background 0.2s;
        }

        .nav-buttons button:hover {
          background: var(--bg-card-hover);
        }

        .calendar-grid {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          gap: 1px;
          background: var(--glass-border);
          border: 1px solid var(--glass-border);
          border-radius: var(--radius-md);
          overflow: hidden;
        }

        .day-header {
          background: var(--bg-card);
          padding: 1rem;
          text-align: center;
          font-weight: 600;
          color: var(--text-muted);
          text-transform: uppercase;
          font-size: 0.8rem;
          letter-spacing: 0.05em;
        }

        .calendar-day {
          background: var(--bg-dark);
          min-height: 120px;
          padding: 0.5rem;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          transition: background 0.2s;
        }
        
        .calendar-day.disabled {
          background: rgba(15, 23, 42, 0.5);
          color: var(--text-muted);
          opacity: 0.5;
        }

        .calendar-day:hover:not(.disabled) {
           background: var(--bg-card);
        }

        .today {
           background: rgba(99, 102, 241, 0.1);
        }

        .day-number {
          font-weight: 500;
          font-size: 0.9rem;
          align-self: flex-end;
          width: 24px;
          height: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
        }

        .today .day-number {
          background: var(--primary);
          color: white;
        }

        .leaves-stack {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .leave-indicator {
          font-size: 0.7rem;
          padding: 2px 6px;
          border-radius: 4px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          color: white;
          background-image: linear-gradient(rgba(0,0,0,0.2), rgba(0,0,0,0.2));
        }

        .leave-indicator:hover {
          filter: brightness(1.2);
        }

        .availability-indicator {
          font-size: 0.65rem;
          padding: 2px 6px;
          border-radius: 4px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          color: white;
          display: flex;
          align-items: center;
          gap: 3px;
          background-image: linear-gradient(rgba(0,0,0,0.1), rgba(0,0,0,0.1));
          border-left: 3px solid rgba(255,255,255,0.3);
        }

        .availability-indicator:hover {
          filter: brightness(1.2);
        }

        .avail-time {
          opacity: 0.8;
          font-size: 0.6rem;
        }

        /* Modal Styles */
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0,0,0,0.7);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 200;
        }

        .details-card {
           background: var(--bg-card);
           padding: 2rem;
           border-radius: var(--radius-lg);
           border: 1px solid var(--glass-border);
           width: 100%;
           max-width: 400px;
           box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
        }

        .availability-card {
          border-color: var(--success);
        }

        .modal-header {
           display: flex;
           justify-content: space-between;
           align-items: center;
           margin-bottom: 1.5rem;
           color: var(--text-main);
        }

        .user-section {
          display: flex;
          align-items: center;
          gap: 1rem;
          margin-bottom: 1.5rem;
          padding-bottom: 1rem;
          border-bottom: 1px solid var(--glass-border);
        }

        .avatar-small {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-weight: bold;
        }
        
        .user-name {
           font-size: 1.2rem;
           font-weight: 600;
        }

        .info-row {
          margin-bottom: 1rem;
        }

        .info-row label {
           display: block;
           color: var(--text-muted);
           font-size: 0.85rem;
           margin-bottom: 0.2rem;
        }

        .venue-badge {
          background: var(--success);
          color: white;
          padding: 0.3rem 0.8rem;
          border-radius: 20px;
          font-size: 0.85rem;
          font-weight: 600;
        }

        .reason-text {
           background: var(--bg-dark);
           padding: 1rem;
           border-radius: var(--radius-md);
           border: 1px solid var(--glass-border);
           font-style: italic;
           color: var(--text-main);
        }
      `}</style>
    </div>
  );
};

export default CalendarMap;
