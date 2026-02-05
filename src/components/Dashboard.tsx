import { useState, useEffect } from 'react';
import CalendarMap from './CalendarMap';
import LeaveForm from './LeaveForm';
import AvailabilityForm from './AvailabilityForm';
import TeamBar from './TeamBar';
import type { LeaveRecord, AvailabilityRecord, User, LeaveBalance, LeaveType } from '../types';
import { X, PencilSimple, Trash, FloppyDisk } from 'phosphor-react';

// Sales Team Data
const SALES_TEAM: User[] = [
  { id: 'u1', name: 'Farizul', avatarColor: '#6366f1' }, // Indigo
  { id: 'u2', name: 'Hazim', avatarColor: '#ec4899' },   // Pink
  { id: 'u3', name: 'Amzar', avatarColor: '#10b981' },   // Emerald
  { id: 'u4', name: 'Shah', avatarColor: '#8b5cf6' },    // Violet (Purple)
  { id: 'u5', name: 'Aiman', avatarColor: '#f59e0b' },   // Amber (Orange)
  { id: 'u6', name: 'Firdaus', avatarColor: '#06b6d4' }, // Cyan
];

// Default leave balance
const DEFAULT_BALANCE: LeaveBalance = {
  al: 14,
  el: 3,
  mc: 14,
  paternity: 7,
  replace: 0
};

// Map leave type to balance key
const getBalanceKey = (type: LeaveType): keyof LeaveBalance | null => {
  switch (type) {
    case 'Annual': return 'al';
    case 'Emergency': return 'el';
    case 'Medical': return 'mc';
    case 'Replace Leave': return 'replace';
    default: return null;
  }
};

const Dashboard = () => {
  const [leaves, setLeaves] = useState<LeaveRecord[]>([]);
  const [availabilities, setAvailabilities] = useState<AvailabilityRecord[]>([]);
  const [leaveBalances, setLeaveBalances] = useState<Record<string, LeaveBalance>>({});
  const [showApplyForm, setShowApplyForm] = useState(false);
  const [showAvailabilityForm, setShowAvailabilityForm] = useState(false);
  const [showRecordModal, setShowRecordModal] = useState(false);
  const [showAvailRecordModal, setShowAvailRecordModal] = useState(false);
  const [selectedUserForAction, setSelectedUserForAction] = useState<User | null>(null);
  const [editingRecord, setEditingRecord] = useState<LeaveRecord | null>(null);
  const [editingBalance, setEditingBalance] = useState<LeaveBalance | null>(null);

  // Filter State
  const [filterUserId, setFilterUserId] = useState<string | null>(null);

  useEffect(() => {
    const storedLeaves = localStorage.getItem('sales_leaves');
    if (storedLeaves) {
      setLeaves(JSON.parse(storedLeaves));
    }

    const storedAvailabilities = localStorage.getItem('sales_availabilities');
    if (storedAvailabilities) {
      setAvailabilities(JSON.parse(storedAvailabilities));
    }

    const storedBalances = localStorage.getItem('sales_leave_balances');
    if (storedBalances) {
      setLeaveBalances(JSON.parse(storedBalances));
    }
  }, []);

  const getUserBalance = (userId: string): LeaveBalance => {
    return leaveBalances[userId] || { ...DEFAULT_BALANCE };
  };

  const handleSaveBalance = () => {
    if (!selectedUserForAction || !editingBalance) return;

    const updated = {
      ...leaveBalances,
      [selectedUserForAction.id]: editingBalance
    };
    setLeaveBalances(updated);
    localStorage.setItem('sales_leave_balances', JSON.stringify(updated));
    setEditingBalance(null);
  };

  // Auto-deduct leave balance when applying leave
  const deductLeaveBalance = (userId: string, type: LeaveType, days: number) => {
    const balanceKey = getBalanceKey(type);
    if (!balanceKey) return; // Unpaid/Paternity don't deduct

    const currentBalance = getUserBalance(userId);
    const newBalance = {
      ...currentBalance,
      [balanceKey]: Math.max(0, currentBalance[balanceKey] - days)
    };

    const updated = {
      ...leaveBalances,
      [userId]: newBalance
    };
    setLeaveBalances(updated);
    localStorage.setItem('sales_leave_balances', JSON.stringify(updated));
  };

  const handleAddLeave = (newLeave: LeaveRecord) => {
    let updated: LeaveRecord[];

    if (editingRecord) {
      // Update existing record - adjust balance
      const oldRecord = editingRecord;
      const dayDiff = newLeave.days - oldRecord.days;
      if (dayDiff !== 0) {
        deductLeaveBalance(newLeave.userId, newLeave.type, dayDiff);
      }
      updated = leaves.map(l => l.id === newLeave.id ? newLeave : l);
    } else {
      // Add new record - deduct balance
      deductLeaveBalance(newLeave.userId, newLeave.type, newLeave.days);
      updated = [...leaves, newLeave];
    }

    setLeaves(updated);
    localStorage.setItem('sales_leaves', JSON.stringify(updated));
    setShowApplyForm(false);
    setSelectedUserForAction(null);
    setEditingRecord(null);
  };

  const handleAddAvailability = (newAvailability: AvailabilityRecord) => {
    const updated = [...availabilities.filter(a => a.id !== newAvailability.id), newAvailability];
    setAvailabilities(updated);
    localStorage.setItem('sales_availabilities', JSON.stringify(updated));
    setShowAvailabilityForm(false);
    setSelectedUserForAction(null);
  };

  const handleDeleteLeave = (leaveId: string) => {
    const leave = leaves.find(l => l.id === leaveId);
    if (leave) {
      // Refund the balance
      const balanceKey = getBalanceKey(leave.type);
      if (balanceKey) {
        const currentBalance = getUserBalance(leave.userId);
        const newBalance = {
          ...currentBalance,
          [balanceKey]: currentBalance[balanceKey] + leave.days
        };
        const updatedBalances = {
          ...leaveBalances,
          [leave.userId]: newBalance
        };
        setLeaveBalances(updatedBalances);
        localStorage.setItem('sales_leave_balances', JSON.stringify(updatedBalances));
      }
    }
    const updated = leaves.filter(l => l.id !== leaveId);
    setLeaves(updated);
    localStorage.setItem('sales_leaves', JSON.stringify(updated));
  };

  const handleEditLeave = (leave: LeaveRecord) => {
    const user = SALES_TEAM.find(u => u.id === leave.userId);
    if (user) {
      setSelectedUserForAction(user);
      setEditingRecord(leave);
      setShowRecordModal(false);
      setShowApplyForm(true);
    }
  };

  const handleDeleteAvailability = (id: string) => {
    const updated = availabilities.filter(a => a.id !== id);
    setAvailabilities(updated);
    localStorage.setItem('sales_availabilities', JSON.stringify(updated));
  };

  const handleTeamAction = (userId: string, action: 'APPLY' | 'AVAILABILITY' | 'RECORD' | 'AVAIL_RECORD' | 'VIEW') => {
    const user = SALES_TEAM.find(u => u.id === userId);
    if (!user) return;

    if (action === 'APPLY') {
      setSelectedUserForAction(user);
      setEditingRecord(null);
      setShowApplyForm(true);
    } else if (action === 'AVAILABILITY') {
      setSelectedUserForAction(user);
      setShowAvailabilityForm(true);
    } else if (action === 'RECORD') {
      setSelectedUserForAction(user);
      setEditingBalance(getUserBalance(user.id));
      setShowRecordModal(true);
    } else if (action === 'AVAIL_RECORD') {
      setSelectedUserForAction(user);
      setShowAvailRecordModal(true);
    } else if (action === 'VIEW') {
      setFilterUserId(userId);
    }
  };

  const getRecordWithColor = <T extends { userId: string, avatarColor?: string }>(record: T): T => {
    const user = SALES_TEAM.find(u => u.id === record.userId);
    return user ? { ...record, avatarColor: user.avatarColor } : record;
  };

  const filteredLeaves = (filterUserId
    ? leaves.filter(l => l.userId === filterUserId)
    : leaves).map(getRecordWithColor);

  const filteredAvailabilities = (filterUserId
    ? availabilities.filter(a => a.userId === filterUserId)
    : availabilities).map(getRecordWithColor);

  const userRecords = selectedUserForAction
    ? leaves.filter(l => l.userId === selectedUserForAction.id).map(getRecordWithColor)
    : [];

  return (
    <div className="dashboard">
      <header className="top-bar">
        <h1>Sales Team Availability</h1>
      </header>

      <TeamBar
        users={SALES_TEAM}
        selectedUserId={filterUserId}
        onSelectUser={setFilterUserId}
        onAction={handleTeamAction}
      />

      <div className="main-content">
        <section className="calendar-section">
          <div className="section-header">
            <h2>{filterUserId ? `${SALES_TEAM.find(u => u.id === filterUserId)?.name}'s Calendar` : 'Team Calendar'}</h2>
          </div>
          <CalendarMap leaves={filteredLeaves} availabilities={filteredAvailabilities} />
        </section>
      </div>

      {/* Apply Leave Form Modal */}
      {showApplyForm && selectedUserForAction && (
        <div className="modal-overlay">
          <LeaveForm
            onClose={() => { setShowApplyForm(false); setEditingRecord(null); }}
            onSubmit={handleAddLeave}
            currentUser={selectedUserForAction}
            editRecord={editingRecord}
          />
        </div>
      )}

      {/* Apply Availability Form Modal */}
      {showAvailabilityForm && selectedUserForAction && (
        <div className="modal-overlay">
          <AvailabilityForm
            onClose={() => setShowAvailabilityForm(false)}
            onSubmit={handleAddAvailability}
            currentUser={selectedUserForAction}
          />
        </div>
      )}

      {/* Availability Record Modal */}
      {showAvailRecordModal && selectedUserForAction && (
        <div className="modal-overlay">
          <div className="record-card">
            <div className="modal-header">
              <h3>Availability Record: {selectedUserForAction.name}</h3>
              <button onClick={() => setShowAvailRecordModal(false)}>
                <X size={20} color="var(--text-muted)" />
              </button>
            </div>

            <div className="record-list">
              {availabilities.filter(a => a.userId === selectedUserForAction.id).length === 0 ? (
                <p className="no-records">No availability records found.</p>
              ) : (
                availabilities
                  .filter(a => a.userId === selectedUserForAction.id)
                  .map(avail => (
                    <div key={avail.id} className="record-item">
                      <div className="record-info">
                        <span className="venue-badge">{avail.venue}</span>
                        <span className="dates">{avail.date}</span>
                      </div>
                      <div className="record-dates">
                        <span className="dates">{avail.startTime} - {avail.endTime}</span>
                      </div>
                      {avail.reason && <p className="reason">"{avail.reason}"</p>}
                      <div className="record-actions">
                        <span className="status approved">Active</span>
                        <div className="action-btns">
                          <button
                            className="delete-btn"
                            onClick={() => handleDeleteAvailability(avail.id)}
                            title="Delete"
                          >
                            <Trash size={16} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Leave Record Modal with Balance */}
      {showRecordModal && selectedUserForAction && editingBalance && (
        <div className="modal-overlay">
          <div className="record-card">
            <div className="modal-header">
              <h3>Leave Record: {selectedUserForAction.name}</h3>
              <button onClick={() => { setShowRecordModal(false); setEditingBalance(null); }}>
                <X size={20} color="var(--text-muted)" />
              </button>
            </div>

            {/* Leave Balance Section */}
            <div className="balance-section">
              <h4>Baki Cuti (Leave Balance)</h4>
              <div className="balance-grid">
                <div className="balance-item">
                  <label>AL (Annual)</label>
                  <input
                    type="number"
                    min={0}
                    step={0.5}
                    value={editingBalance.al}
                    onChange={(e) => setEditingBalance({ ...editingBalance, al: parseFloat(e.target.value) || 0 })}
                  />
                </div>
                <div className="balance-item">
                  <label>EL (Emergency)</label>
                  <input
                    type="number"
                    min={0}
                    step={0.5}
                    value={editingBalance.el}
                    onChange={(e) => setEditingBalance({ ...editingBalance, el: parseFloat(e.target.value) || 0 })}
                  />
                </div>
                <div className="balance-item">
                  <label>MC (Medical)</label>
                  <input
                    type="number"
                    min={0}
                    step={0.5}
                    value={editingBalance.mc}
                    onChange={(e) => setEditingBalance({ ...editingBalance, mc: parseFloat(e.target.value) || 0 })}
                  />
                </div>
                <div className="balance-item">
                  <label>Paternity</label>
                  <input
                    type="number"
                    min={0}
                    step={0.5}
                    value={editingBalance.paternity}
                    onChange={(e) => setEditingBalance({ ...editingBalance, paternity: parseFloat(e.target.value) || 0 })}
                  />
                </div>
                <div className="balance-item">
                  <label>Replace Leave</label>
                  <input
                    type="number"
                    min={0}
                    step={0.5}
                    value={editingBalance.replace}
                    onChange={(e) => setEditingBalance({ ...editingBalance, replace: parseFloat(e.target.value) || 0 })}
                  />
                </div>
              </div>
              <button className="save-balance-btn" onClick={handleSaveBalance}>
                <FloppyDisk size={18} /> Save Balance
              </button>
            </div>

            <hr className="divider" />

            {/* Leave Records List */}
            <h4>Leave History</h4>
            <div className="record-list">
              {userRecords.length === 0 ? (
                <p className="no-records">No leave records found.</p>
              ) : (
                userRecords.map(leave => (
                  <div key={leave.id} className="record-item">
                    <div className="record-info">
                      <span className={`type-badge ${leave.type.toLowerCase().replace(' ', '-')}`}>{leave.type}</span>
                      <span className="days-badge">{leave.days || 1} day{(leave.days || 1) !== 1 ? 's' : ''}</span>
                    </div>
                    <div className="record-dates">
                      <span className="dates">{leave.startDate} to {leave.endDate}</span>
                    </div>
                    {leave.reason && <p className="reason">"{leave.reason}"</p>}
                    <div className="record-actions">
                      <span className="status approved">Approved</span>
                      <div className="action-btns">
                        <button className="edit-btn" onClick={() => handleEditLeave(leave)} title="Edit">
                          <PencilSimple size={16} />
                        </button>
                        <button className="delete-btn" onClick={() => handleDeleteLeave(leave.id)} title="Delete">
                          <Trash size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      <style>{`
        .dashboard {
          min-height: 100vh;
          padding: 2rem;
          max-width: 1400px;
          margin: 0 auto;
        }

        .top-bar {
          margin-bottom: 2rem;
          text-align: center;
        }

        .top-bar h1 {
          font-weight: 700;
          font-size: 2.5rem;
          background: linear-gradient(135deg, var(--text-main), var(--primary));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          letter-spacing: -1px;
        }

        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
        }

        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0,0,0,0.7);
          backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 100;
          padding: 1rem;
        }

        .record-card {
          background: var(--bg-card);
          padding: 2rem;
          border-radius: var(--radius-lg);
          border: 1px solid var(--glass-border);
          width: 100%;
          max-width: 550px;
          max-height: 85vh;
          overflow-y: auto;
        }

        .modal-header {
           display: flex;
           justify-content: space-between;
           align-items: center;
           margin-bottom: 1.5rem;
        }

        .balance-section {
          margin-bottom: 1.5rem;
        }

        .balance-section h4 {
          margin-bottom: 1rem;
          color: var(--text-main);
        }

        .balance-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 0.75rem;
          margin-bottom: 1rem;
        }

        .balance-item {
          display: flex;
          flex-direction: column;
          gap: 0.3rem;
        }

        .balance-item label {
          font-size: 0.8rem;
          color: var(--text-muted);
          font-weight: 500;
        }

        .balance-item input {
          padding: 0.6rem;
          background: var(--bg-dark);
          border: 1px solid var(--glass-border);
          border-radius: var(--radius-sm);
          color: var(--text-main);
          font-size: 1rem;
          width: 100%;
        }

        .balance-item input:focus {
          outline: none;
          border-color: var(--primary);
        }

        .save-balance-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background: var(--success);
          color: white;
          padding: 0.6rem 1.2rem;
          border-radius: var(--radius-md);
          font-weight: 600;
          font-size: 0.85rem;
          transition: var(--transition-fast);
        }

        .save-balance-btn:hover {
          opacity: 0.9;
          transform: translateY(-1px);
        }

        .divider {
          border: none;
          border-top: 1px solid var(--glass-border);
          margin: 1.5rem 0;
        }

        .record-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .record-item {
          background: var(--bg-dark);
          padding: 1rem;
          border-radius: var(--radius-md);
          border: 1px solid var(--glass-border);
        }

        .record-info {
           display: flex;
           align-items: center;
           gap: 0.5rem;
           margin-bottom: 0.5rem;
        }

        .record-dates {
          margin-bottom: 0.5rem;
        }

        .type-badge {
          font-size: 0.75rem;
          padding: 0.2rem 0.6rem;
          border-radius: 12px;
          background: var(--bg-card-hover);
          color: var(--text-main);
          font-weight: 600;
        }
        
        .type-badge.annual { background: var(--primary-glow); color: #a5b4fc; }
        .type-badge.medical { background: var(--accent-glow); color: #f9a8d4; }
        .type-badge.emergency { background: rgba(239, 68, 68, 0.2); color: #fca5a5; }
        .type-badge.unpaid { background: rgba(107, 114, 128, 0.2); color: #9ca3af; }
        .type-badge.replace-leave { background: rgba(16, 185, 129, 0.2); color: #6ee7b7; }

        .days-badge {
          font-size: 0.75rem;
          padding: 0.2rem 0.6rem;
          border-radius: 12px;
          background: var(--primary);
          color: white;
          font-weight: 600;
        }

        .dates {
          font-size: 0.9rem;
          color: var(--text-muted);
        }

        .reason {
           font-size: 0.9rem;
           font-style: italic;
           color: var(--text-muted);
           margin-bottom: 0.5rem;
        }

        .record-actions {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .action-btns {
          display: flex;
          gap: 0.5rem;
        }

        .edit-btn, .delete-btn {
          padding: 0.4rem;
          border-radius: var(--radius-sm);
          transition: var(--transition-fast);
        }

        .edit-btn {
          color: var(--primary);
        }

        .edit-btn:hover {
          background: var(--primary-glow);
        }

        .delete-btn {
          color: #ef4444;
        }

        .delete-btn:hover {
          background: rgba(239, 68, 68, 0.2);
        }

        .status {
          font-size: 0.75rem;
          color: var(--success);
          font-weight: 600;
        }
        
        .no-records {
           text-align: center;
           color: var(--text-muted);
           padding: 2rem;
        }

        h4 {
          color: var(--text-main);
          margin-bottom: 0.75rem;
        }
      `}</style>
    </div>
  );
};

export default Dashboard;
