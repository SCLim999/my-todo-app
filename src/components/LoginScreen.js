import React from 'react';

export default function LoginScreen({ onSignIn }) {
  return (
    <div className="login-screen">
      <div className="login-card">
        <span className="login-icon">✓</span>
        <h1>My Todo</h1>
        <p>Sign in with Google to sync your tasks with Google Sheets</p>
        <ul className="login-features">
          <li>All tasks stored in your Google Sheets</li>
          <li>Sync across devices instantly</li>
          <li>Set priority, due date &amp; category</li>
          <li>Works offline — syncs when back online</li>
        </ul>
        <button className="btn-google" onClick={onSignIn}>
          <span className="google-logo">G</span>
          Continue with Google
        </button>
      </div>
    </div>
  );
}
