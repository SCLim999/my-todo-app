import React from 'react';

const priorityClass = { High: 'badge-high', Medium: 'badge-medium', Low: 'badge-low' };

function isOverdue(dateStr) {
  if (!dateStr) return false;
  return new Date(dateStr) < new Date() && true;
}

function formatDate(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-MY', { day: '2-digit', month: 'short', year: 'numeric' });
}

export default function TodoItem({ todo, onToggle, onEdit, onDelete }) {
  const overdue = todo.status !== 'Done' && isOverdue(todo.dueDate);

  const notePreview = todo.notes ? todo.notes.slice(0, 120) + (todo.notes.length > 120 ? '…' : '') : '';

  return (
    <div className={`todo-item ${todo.status === 'Done' ? 'done' : ''}`}>
      {/* Checkbox */}
      <button
        className={`todo-check ${todo.status === 'Done' ? 'checked' : ''}`}
        onClick={onToggle}
        title={todo.status === 'Done' ? 'Mark pending' : 'Mark done'}
      >
        {todo.status === 'Done' ? '✓' : ''}
      </button>

      {/* Body */}
      <div className="todo-body">
        <div className="todo-title">{todo.title}</div>
        <div className="todo-meta">
          <span className={`badge ${priorityClass[todo.priority] || 'badge-medium'}`}>
            {todo.priority}
          </span>
          {todo.category && (
            <span className="badge badge-cat">{todo.category}</span>
          )}
          {todo.dueDate && (
            <span className={`todo-due ${overdue ? 'overdue' : ''}`}>
              {overdue ? '⚠ ' : '📅 '}{formatDate(todo.dueDate)}
            </span>
          )}
          {todo.notes && (
            <span className="notes-tooltip-wrap">
              💬
              <span className="notes-tooltip">{notePreview}</span>
            </span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="todo-actions">
        <button className="btn-action edit" onClick={onEdit} title="Edit">✏️</button>
        <button className="btn-action delete" onClick={onDelete} title="Delete">🗑️</button>
      </div>
    </div>
  );
}
