import React, { useState, useEffect } from 'react';

const DEFAULT_FORM = {
  title: '',
  priority: 'Medium',
  dueDate: '',
  category: 'General',
  notes: '',
  status: 'Pending'
};

const CATEGORIES = ['General', 'Work', 'Personal', 'Teaching', 'Procurement', 'Urgent', 'Study', 'Adhoc'];

export default function AddTodoModal({ todo, onSave, onClose }) {
  const [form, setForm] = useState(DEFAULT_FORM);
  const isEdit = !!todo;

  useEffect(() => {
    if (todo) {
      setForm({
        title:    todo.title    || '',
        priority: todo.priority || 'Medium',
        dueDate:  todo.dueDate  || '',
        category: todo.category || 'General',
        notes:    todo.notes    || '',
        status:   todo.status   || 'Pending'
      });
    }
  }, [todo]);

  const set = (field) => (e) => {
    const value = e.target.value;
    setForm(prev => ({
      ...prev,
      [field]: value,
      ...(field === 'category' && value === 'Adhoc' ? { priority: 'High' } : {})
    }));
  };

  const handleSubmit = () => {
    if (!form.title.trim()) return;
    onSave(isEdit ? { ...todo, ...form } : form);
  };

  // Close on overlay click
  const handleOverlay = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  // Close on Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div className="modal-overlay" onClick={handleOverlay}>
      <div className="modal">
        <div className="modal-header">
          <h2>{isEdit ? 'Edit Task' : 'Add New Task'}</h2>
          <button className="btn-close" onClick={onClose}>×</button>
        </div>

        <div className="form-group">
          <label>Task Title *</label>
          <input
            type="text"
            placeholder="What needs to be done?"
            value={form.title}
            onChange={set('title')}
            autoFocus
            onKeyDown={e => e.key === 'Enter' && handleSubmit()}
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Priority</label>
            <select value={form.priority} onChange={set('priority')}>
              <option>High</option>
              <option>Medium</option>
              <option>Low</option>
            </select>
          </div>
          <div className="form-group">
            <label>Category</label>
            <select value={form.category} onChange={set('category')}>
              {CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Due Date</label>
            <input
              type="date"
              value={form.dueDate}
              onChange={set('dueDate')}
            />
          </div>
          {isEdit && (
            <div className="form-group">
              <label>Status</label>
              <select value={form.status} onChange={set('status')}>
                <option>Pending</option>
                <option>Done</option>
              </select>
            </div>
          )}
        </div>

        <div className="form-group">
          <label>Notes</label>
          <textarea
            placeholder="Optional details..."
            value={form.notes}
            onChange={set('notes')}
          />
        </div>

        <div className="modal-footer">
          <button className="btn-cancel" onClick={onClose}>Cancel</button>
          <button
            className="btn-save"
            onClick={handleSubmit}
            disabled={!form.title.trim()}
          >
            {isEdit ? 'Save Changes' : 'Add Task'}
          </button>
        </div>
      </div>
    </div>
  );
}
