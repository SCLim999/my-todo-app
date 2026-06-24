import React, { useState, useEffect, useCallback } from 'react';
import {
  initGoogleAuth, signIn, signOut, isSignedIn, getCurrentUser,
  fetchTodos, addTodo, updateTodo, deleteTodo, toggleTodoStatus, initSheet
} from './services/googleSheetsService';
import TodoList from './components/TodoList';
import AddTodoModal from './components/AddTodoModal';
import LoginScreen from './components/LoginScreen';
import './App.css';

export default function App() {
  const [user, setUser] = useState(null);
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingTodo, setEditingTodo] = useState(null);
  const [filter, setFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState(null);
  const [lightMode, setLightMode] = useState(false);

  const toggleTheme = () => {
    setLightMode(prev => {
      document.documentElement.classList.toggle('light', !prev);
      return !prev;
    });
  };

  // ── Init Google Auth ──────────────────────────────────────
  useEffect(() => {
    const tryInit = async () => {
      try {
        await initGoogleAuth();
        setAuthReady(true);
      } catch (e) {
        console.error('Auth init error:', e);
      } finally {
        setLoading(false);
      }
    };

    const waitForLibs = () => {
      if (window.gapi && window.google?.accounts?.oauth2) {
        tryInit();
      } else {
        setTimeout(waitForLibs, 100);
      }
    };
    waitForLibs();
  }, []);

  // ── Load Todos after login ────────────────────────────────
  const loadTodos = useCallback(async () => {
    setSyncing(true);
    try {
      await initSheet();
      const data = await fetchTodos();
      setTodos(data);
    } catch (e) {
      showToast('Failed to load todos. Check your Spreadsheet ID.', 'error');
    } finally {
      setSyncing(false);
    }
  }, []);

  useEffect(() => {
    if (user) loadTodos();
  }, [user, loadTodos]);

  // ── Toast helper ──────────────────────────────────────────
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // ── Auth handlers ─────────────────────────────────────────
  const handleSignIn = async () => {
    try {
      setLoading(true);
      const user = await signIn();
      setUser(user);
    } catch (e) {
      console.error('Sign-in error:', e);
      showToast('Sign-in failed. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    setUser(null);
    setTodos([]);
  };

  // ── CRUD handlers ─────────────────────────────────────────
  const handleAdd = async (todoData) => {
    setSyncing(true);
    try {
      const newTodo = await addTodo(todoData);
      await loadTodos(); // Reload to get correct row indices
      setShowAddModal(false);
      showToast('Task added!');
    } catch (e) {
      showToast('Failed to add task.', 'error');
    } finally {
      setSyncing(false);
    }
  };

  const handleUpdate = async (todoData) => {
    setSyncing(true);
    try {
      await updateTodo(todoData);
      await loadTodos();
      setEditingTodo(null);
      showToast('Task updated!');
    } catch (e) {
      showToast('Failed to update task.', 'error');
    } finally {
      setSyncing(false);
    }
  };

  const handleDelete = async (todo) => {
    setSyncing(true);
    try {
      await deleteTodo(todo);
      await loadTodos();
      showToast('Task deleted.');
    } catch (e) {
      showToast('Failed to delete task.', 'error');
    } finally {
      setSyncing(false);
    }
  };

  const handleToggle = async (todo) => {
    setSyncing(true);
    try {
      await toggleTodoStatus(todo);
      setTodos(prev => prev.map(t =>
        t.id === todo.id ? { ...t, status: t.status === 'Done' ? 'Pending' : 'Done' } : t
      ));
    } catch (e) {
      showToast('Failed to update status.', 'error');
    } finally {
      setSyncing(false);
    }
  };

  // ── Filter / Search ───────────────────────────────────────
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  const filteredTodos = todos.filter(todo => {
    const due = todo.dueDate ? new Date(todo.dueDate) : null;
    if (due) due.setHours(0, 0, 0, 0);
    const matchFilter =
      filter === 'All' ||
      (filter === 'Pending' && todo.status === 'Pending') ||
      (filter === 'Done' && todo.status === 'Done') ||
      (filter === 'High' && todo.priority === 'High') ||
      (filter === 'Overdue' && due && due < today && todo.status !== 'Done') ||
      (filter === 'Tomorrow' && due && due.getTime() === tomorrow.getTime());
    const matchSearch = todo.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      todo.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchFilter && matchSearch;
  });

  const stats = {
    total: todos.length,
    done: todos.filter(t => t.status === 'Done').length,
    high: todos.filter(t => t.priority === 'High' && t.status === 'Pending').length,
    overdue: todos.filter(t => {
      if (!t.dueDate || t.status === 'Done') return false;
      const due = new Date(t.dueDate); due.setHours(0,0,0,0);
      return due < today;
    }).length
  };

  // ── Render ────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="app-loading">
        <div className="spinner" />
        <p>Loading...</p>
      </div>
    );
  }

  if (!user) {
    return <LoginScreen onSignIn={handleSignIn} />;
  }

  return (
    <div className="app">
      {/* Header */}
      <header className="app-header">
        <div className="header-left">
          <div className="app-logo">✓</div>
          <div>
            <h1>My Todo</h1>
            <p className="header-sub">Connected to Google Sheets</p>
          </div>
        </div>
        <div className="header-right">
          {syncing && <span className="sync-badge">⟳ Syncing...</span>}
          <button className="btn-icon" onClick={toggleTheme} title="Toggle theme">
            {lightMode ? '🌙' : '☀️'}
          </button>
          <button className="btn-icon" onClick={loadTodos} title="Refresh">↻</button>
          <div className="user-badge">
            <img src={user.imageUrl} alt={user.name} className="user-avatar" />
            <span>{user.name}</span>
          </div>
          <button className="btn-ghost" onClick={handleSignOut}>Sign out</button>
        </div>
      </header>

      {/* Stats Bar */}
      <div className="stats-bar">
        <div className="stat-card">
          <span className="stat-num">{stats.total}</span>
          <span className="stat-label">Total</span>
        </div>
        <div className="stat-card">
          <span className="stat-num stat-done">{stats.done}</span>
          <span className="stat-label">Completed</span>
        </div>
        <div className="stat-card">
          <span className="stat-num stat-high">{stats.high}</span>
          <span className="stat-label">High Priority</span>
        </div>
        <div className="stat-card">
          <span className="stat-num stat-overdue">{stats.overdue}</span>
          <span className="stat-label">Overdue</span>
        </div>
        <div className="stat-progress">
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: stats.total ? `${(stats.done / stats.total) * 100}%` : '0%' }}
            />
          </div>
          <span>{stats.total ? Math.round((stats.done / stats.total) * 100) : 0}% done</span>
        </div>
      </div>

      {/* Toolbar */}
      <div className="toolbar">
        <div className="search-box">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search tasks..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="filter-tabs">
          {['All', 'Pending', 'Done', 'High', 'Overdue', 'Tomorrow'].map(f => (
            <button
              key={f}
              className={`filter-tab ${filter === f ? 'active' : ''}`}
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>
        <button className="btn-primary" onClick={() => setShowAddModal(true)}>
          + Add Task
        </button>
      </div>

      {/* Todo List */}
      <main className="main-content">
        <TodoList
          todos={filteredTodos}
          onToggle={handleToggle}
          onEdit={setEditingTodo}
          onDelete={handleDelete}
        />
      </main>

      {/* Modals */}
      {(showAddModal || editingTodo) && (
        <AddTodoModal
          todo={editingTodo}
          onSave={editingTodo ? handleUpdate : handleAdd}
          onClose={() => { setShowAddModal(false); setEditingTodo(null); }}
        />
      )}

      {/* Toast */}
      {toast && (
        <div className={`toast toast-${toast.type}`}>
          {toast.message}
        </div>
      )}
    </div>
  );
}
