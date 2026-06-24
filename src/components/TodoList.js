import React, { useState, useEffect } from 'react';
import TodoItem from './TodoItem';

const PAGE_SIZE = 5;

export default function TodoList({ todos, onToggle, onEdit, onDelete }) {
  const [page, setPage] = useState(1);

  // Reset to page 1 when filter changes
  useEffect(() => { setPage(1); }, [todos.length]);

  if (todos.length === 0) {
    return (
      <div className="todo-empty">
        <div className="todo-empty-icon">📭</div>
        <h3>No tasks here</h3>
        <p>Add a task or change your filter.</p>
      </div>
    );
  }

  const priorityOrder = { High: 0, Medium: 1, Low: 2 };
  const sorted = [...todos].sort((a, b) => {
    if (a.status !== b.status) return a.status === 'Pending' ? -1 : 1;
    const pA = priorityOrder[a.priority] ?? 1;
    const pB = priorityOrder[b.priority] ?? 1;
    if (pA !== pB) return pA - pB;
    if (a.dueDate && b.dueDate) return new Date(a.dueDate) - new Date(b.dueDate);
    return 0;
  });

  const totalPages = Math.ceil(sorted.length / PAGE_SIZE);
  const paginated = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div>
      <div className="todo-list">
        {paginated.map(todo => (
          <TodoItem
            key={todo.id}
            todo={todo}
            onToggle={() => onToggle(todo)}
            onEdit={() => onEdit(todo)}
            onDelete={() => onDelete(todo)}
          />
        ))}
      </div>

      {totalPages > 1 && (
        <div className="pagination">
          <button
            className="page-btn"
            onClick={() => setPage(p => p - 1)}
            disabled={page === 1}
          >‹</button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
            <button
              key={p}
              className={`page-btn ${p === page ? 'active' : ''}`}
              onClick={() => setPage(p)}
            >{p}</button>
          ))}

          <button
            className="page-btn"
            onClick={() => setPage(p => p + 1)}
            disabled={page === totalPages}
          >›</button>

          <span className="page-info">
            {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, sorted.length)} of {sorted.length}
          </span>
        </div>
      )}
    </div>
  );
}
