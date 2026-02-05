import { useState } from 'react';
import type { AvailabilityRecord, User, VenueType } from '../types';
import { X } from 'phosphor-react';

interface Props {
    onClose: () => void;
    onSubmit: (availability: AvailabilityRecord) => void;
    currentUser: User;
    editRecord?: AvailabilityRecord | null;
}

const AvailabilityForm = ({ onClose, onSubmit, currentUser, editRecord }: Props) => {
    const [formData, setFormData] = useState({
        date: editRecord?.date || '',
        startTime: editRecord?.startTime || '09:00',
        endTime: editRecord?.endTime || '17:00',
        venue: (editRecord?.venue || 'Hall') as VenueType,
        reason: editRecord?.reason || ''
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.date || !formData.startTime || !formData.endTime) return;

        const newRecord: AvailabilityRecord = {
            id: editRecord?.id || crypto.randomUUID(),
            userId: currentUser.id,
            userName: currentUser.name,
            avatarColor: currentUser.avatarColor,
            ...formData
        };

        onSubmit(newRecord);
    };

    return (
        <div className="leave-form-card">
            <div className="form-header">
                <h3>{editRecord ? 'Edit Availability' : 'Apply Availability'}</h3>
                <button onClick={onClose}><X size={20} color="var(--text-muted)" /></button>
            </div>

            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label>Venue / Location</label>
                    <div className="type-options">
                        {(['Hall', 'HQ Meeting Room', 'Lounge', 'Site Visit'] as VenueType[]).map(venue => (
                            <button
                                key={venue}
                                type="button"
                                className={`type-btn ${formData.venue === venue ? 'active' : ''}`}
                                onClick={() => setFormData({ ...formData, venue })}
                            >
                                {venue}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="form-group">
                    <label>Date</label>
                    <input
                        type="date"
                        required
                        value={formData.date}
                        onChange={e => setFormData({ ...formData, date: e.target.value })}
                    />
                </div>

                <div className="row">
                    <div className="form-group">
                        <label>Start Time</label>
                        <input
                            type="time"
                            required
                            value={formData.startTime}
                            onChange={e => setFormData({ ...formData, startTime: e.target.value })}
                        />
                    </div>
                    <div className="form-group">
                        <label>End Time</label>
                        <input
                            type="time"
                            required
                            value={formData.endTime}
                            onChange={e => setFormData({ ...formData, endTime: e.target.value })}
                        />
                    </div>
                </div>

                <div className="form-group">
                    <label>Reason / Notes (Optional)</label>
                    <textarea
                        rows={3}
                        value={formData.reason}
                        onChange={e => setFormData({ ...formData, reason: e.target.value })}
                        placeholder="Meeting with client..."
                    />
                </div>

                <div className="form-actions">
                    <button type="button" className="btn-cancel" onClick={onClose}>Cancel</button>
                    <button type="submit" className="btn-submit">{editRecord ? 'Save Changes' : 'Submit'}</button>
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
          background: var(--accent);
          color: white;
          border-color: var(--accent);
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
          background: var(--accent);
          color: white;
          padding: 0.8rem 2rem;
          border-radius: var(--radius-md);
          font-weight: 600;
          box-shadow: 0 4px 12px var(--accent-glow);
        }
        
        .btn-submit:hover {
           opacity: 0.9;
        }
      `}</style>
        </div>
    );
};

export default AvailabilityForm;
