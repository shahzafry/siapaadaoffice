import { useState, useEffect } from 'react';
import type { LeaveRecord, User, LeaveType } from '../types';
import { X } from 'phosphor-react';

interface Props {
  onClose: () => void;
  onSubmit: (leave: LeaveRecord) => void;
  currentUser: User;
  editRecord?: LeaveRecord | null; // For edit mode
}

const LeaveForm = ({ onClose, onSubmit, currentUser, editRecord }: Props) => {
  const [formData, setFormData] = useState({
    startDate: '',
    endDate: '',
    type: 'Annual' as LeaveType,
    reason: '',
    days: 1
  });

  // Pre-fill form when editing
  useEffect(() => {
    if (editRecord) {
      setFormData({
        startDate: editRecord.startDate,
        endDate: editRecord.endDate,
        type: editRecord.type,
        reason: editRecord.reason,
        days: editRecord.days || 1
      });
    }
  }, [editRecord]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.startDate || !formData.endDate) return;

    const newLeave: LeaveRecord = {
      id: editRecord?.id || crypto.randomUUID(),
      userId: currentUser.id,
      userName: currentUser.name,
      avatarColor: currentUser.avatarColor,
      status: 'Pending',
      ...formData
    };

    onSubmit(newLeave);
  };

  return (
    <div className="leave-form-card">
      <div className="form-header">
        <h3>{editRecord ? 'Edit Leave' : 'Apply for Leave'}</h3>
        <button onClick={onClose}><X size={20} color="var(--text-muted)" /></button>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Leave Type</label>
          <div className="type-options">
            {(['Annual', 'Medical', 'Emergency', 'Unpaid', 'Replace Leave'] as LeaveType[]).map(type => (
              <button
                key={type}
                type="button"
                className={`type-btn ${formData.type === type ? 'active' : ''}`}
                onClick={() => setFormData({ ...formData, type })}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label>Number of Days</label>
          <input
            type="number"
            required
            min={0.5}
            step={0.5}
            value={formData.days}
            onChange={e => setFormData({ ...formData, days: parseFloat(e.target.value) || 0.5 })}
          />
        </div>

        <div className="row">
          <div className="form-group">
            <label>Start Date</label>
            <input
              type="date"
              required
              value={formData.startDate}
              onChange={e => setFormData({ ...formData, startDate: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>End Date</label>
            <input
              type="date"
              required
              value={formData.endDate}
              onChange={e => setFormData({ ...formData, endDate: e.target.value })}
            />
          </div>
        </div>

        <div className="form-group">
          <label>Reason (Optional)</label>
          <textarea
            rows={3}
            value={formData.reason}
            onChange={e => setFormData({ ...formData, reason: e.target.value })}
            placeholder="Going to Bali..."
          />
        </div>

        <div className="form-actions">
          <button type="button" className="btn-cancel" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn-submit">{editRecord ? 'Save Changes' : 'Submit Application'}</button>
        </div>
      </form>

      <style>{`
        .leave-form-card {
          background: var(--bg-card);
          padding: 2rem;
          border-radius: var(--radius-lg);
          border: 1px solid var(--glass-border);
          box-shadow: var(--glass-shadow);
          width: 100%;
          max-width: 500px;
          animation: slideUp 0.3s ease;
        }

        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .form-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
        }
        
        .form-header h3 {
           font-size: 1.5rem;
           color: var(--text-main);
        }

        .form-group {
          margin-bottom: 1.5rem;
        }

        label {
          display: block;
          margin-bottom: 0.5rem;
          color: var(--text-muted);
          font-size: 0.9rem;
        }

        input, textarea {
          width: 100%;
          padding: 0.8rem;
          background: var(--bg-dark);
          border: 1px solid var(--glass-border);
          border-radius: var(--radius-sm);
          color: var(--text-main);
          font-family: inherit;
        }

        input[type="number"] {
          -moz-appearance: textfield;
        }

        input:focus, textarea:focus {
          outline: none;
          border-color: var(--primary);
        }

        .row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
        }

        .type-options {
          display: flex;
          gap: 0.5rem;
          flex-wrap: wrap;
        }

        .type-btn {
          padding: 0.5rem 1rem;
          border: 1px solid var(--glass-border);
          border-radius: 20px;
          color: var(--text-muted);
          font-size: 0.85rem;
          transition: var(--transition-fast);
        }

        .type-btn.active {
          background: var(--primary);
          color: white;
          border-color: var(--primary);
        }

        .type-btn:hover:not(.active) {
          border-color: var(--text-muted);
        }

        .form-actions {
          display: flex;
          justify-content: flex-end;
          gap: 1rem;
          margin-top: 2rem;
        }

        .btn-cancel {
          padding: 0.8rem 1.5rem;
          color: var(--text-muted);
        }

        .btn-submit {
          background: var(--primary);
          color: white;
          padding: 0.8rem 2rem;
          border-radius: var(--radius-md);
          font-weight: 600;
          box-shadow: 0 4px 12px var(--primary-glow);
        }
        
        .btn-submit:hover {
           background: #5b5ee0;
        }
      `}</style>
    </div>
  );
};

export default LeaveForm;
