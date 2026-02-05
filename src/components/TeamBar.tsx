import { useState, useRef, useEffect } from 'react';
import { CaretDown, CalendarPlus, ListNumbers, Eye, MapPin } from 'phosphor-react';
import type { User } from '../types';

interface Props {
  users: User[];
  selectedUserId: string | null;
  onSelectUser: (userId: string | null) => void;
  onAction: (userId: string, action: 'APPLY' | 'AVAILABILITY' | 'RECORD' | 'AVAIL_RECORD' | 'VIEW') => void;
}

const TeamBar = ({ users, selectedUserId, onSelectUser, onAction }: Props) => {
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpenDropdownId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleUserClick = (userId: string) => {
    if (selectedUserId === userId) {
      setOpenDropdownId(openDropdownId === userId ? null : userId);
    } else {
      onSelectUser(userId);
      setOpenDropdownId(userId);
    }
  };

  const activeUser = openDropdownId ? users.find(u => u.id === openDropdownId) : null;

  return (
    <div className="team-bar-container">
      {/* Frozen button overlay - fixed position when dropdown is open */}
      {openDropdownId && activeUser && (
        <div className="frozen-user-wrapper" ref={dropdownRef}>
          <button
            className="team-btn active frozen"
            style={{ '--user-color': activeUser.avatarColor } as React.CSSProperties}
          >
            <span className="user-text">{activeUser.name.toUpperCase()}</span>
            <CaretDown size={14} weight="bold" />
          </button>

          <div className="dropdown-menu">
            <button onClick={() => { onAction(activeUser.id, 'APPLY'); setOpenDropdownId(null); }}>
              <CalendarPlus size={18} /> APPLY LEAVE
            </button>
            <button onClick={() => { onAction(activeUser.id, 'AVAILABILITY'); setOpenDropdownId(null); }}>
              <MapPin size={18} /> APPLY AVAILABILITY
            </button>
            <button onClick={() => { onAction(activeUser.id, 'RECORD'); setOpenDropdownId(null); }}>
              <ListNumbers size={18} /> LEAVE RECORD
            </button>
            <button onClick={() => { onAction(activeUser.id, 'AVAIL_RECORD'); setOpenDropdownId(null); }}>
              <ListNumbers size={18} /> AVAILABILITY RECORD
            </button>
            <button onClick={() => { onAction(activeUser.id, 'VIEW'); setOpenDropdownId(null); }}>
              <Eye size={18} /> VIEW
            </button>
          </div>
        </div>
      )}

      <div className="team-bar">
        <button
          className={`team-btn ${selectedUserId === null ? 'active' : ''}`}
          onClick={() => onSelectUser(null)}
        >
          ALL
        </button>

        {users.map(user => (
          <div key={user.id} className="user-btn-wrapper">
            <button
              className={`team-btn ${selectedUserId === user.id ? 'active' : ''} ${openDropdownId === user.id ? 'hidden-btn' : ''}`}
              onClick={() => handleUserClick(user.id)}
              style={{ '--user-color': user.avatarColor } as React.CSSProperties}
            >
              <span className="user-text">{user.name.toUpperCase()}</span>
              {selectedUserId === user.id && <CaretDown size={14} weight="bold" />}
            </button>
          </div>
        ))}
      </div>

      <style>{`
        .team-bar-container {
          overflow-x: auto;
          padding-bottom: 1rem;
          margin-bottom: 2rem;
          position: relative;
          /* Hide scrollbar */
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .team-bar-container::-webkit-scrollbar {
          display: none;
        }

        .team-bar {
          display: flex;
          gap: 1rem;
          min-width: min-content;
        }

        .team-btn {
          background: var(--bg-card);
          padding: 0.75rem 1.5rem;
          border-radius: 30px;
          border: 1px solid var(--glass-border);
          color: var(--text-muted);
          font-weight: 600;
          font-size: 0.9rem;
          white-space: nowrap;
          transition: var(--transition-fast);
          display: flex;
          align-items: center;
          gap: 0.5rem;
          position: relative;
        }

        .team-btn:hover {
          border-color: var(--primary);
          color: var(--text-main);
        }

        .team-btn.active {
          background: var(--primary);
          color: white;
          border-color: var(--primary);
          box-shadow: 0 4px 12px var(--primary-glow);
        }

        .team-btn.hidden-btn {
          visibility: hidden;
        }

        .user-btn-wrapper {
          position: relative;
        }

        /* Frozen user button - stays fixed on left */
        .frozen-user-wrapper {
          position: fixed;
          left: 50%;
          top: 100px;
          transform: translateX(-50%);
          z-index: 1000;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .frozen-user-wrapper .team-btn.frozen {
          box-shadow: 0 8px 32px var(--primary-glow);
          animation: popIn 0.2s ease;
        }

        @keyframes popIn {
          from { opacity: 0; transform: scale(0.9); }
          to { opacity: 1; transform: scale(1); }
        }

        .dropdown-menu {
          margin-top: 0.5rem;
          background: var(--bg-card);
          border: 1px solid var(--glass-border);
          border-radius: var(--radius-md);
          box-shadow: var(--glass-shadow), 0 8px 32px rgba(0,0,0,0.3);
          padding: 0.5rem;
          min-width: 200px;
          display: flex;
          flex-direction: column;
          gap: 2px;
          animation: fadeIn 0.15s ease;
        }

        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .dropdown-menu button {
          display: flex;
          align-items: center;
          gap: 0.8rem;
          padding: 0.8rem;
          color: var(--text-main);
          font-size: 0.85rem;
          text-align: left;
          width: 100%;
          border-radius: var(--radius-sm);
          transition: background 0.2s;
        }

        .dropdown-menu button:hover {
          background: var(--bg-card-hover);
          color: var(--primary);
        }
      `}</style>
    </div>
  );
};

export default TeamBar;
