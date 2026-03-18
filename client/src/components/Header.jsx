import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import './Header.css';

export default function Header({ onAddNew, onLoginClick }) {
  const { isAdmin, logout } = useAuth();

  return (
    <header className="header">
      <div className="header-hero">
        <div className="header-saint">
          <img
            src="/saint-peter.jpg"
            alt="Saint Peter"
            className="saint-image"
            onError={(e) => {
              e.target.style.display = 'none';
              e.target.nextSibling.style.display = 'flex';
            }}
          />
          <div className="saint-placeholder" style={{ display: 'none' }}>
            <span>✝</span>
          </div>
        </div>
        <div className="header-center">
          <div className="header-crest">✦</div>
          <h1 className="header-title">Historical Timeline</h1>
          <p className="header-motto">"To bring truth and beauty into the world"</p>
        </div>
        <div className="header-saint header-saint-right" aria-hidden="true">
          <div className="saint-placeholder saint-placeholder-right">
            <span>✦</span>
          </div>
        </div>
      </div>

      <nav className="header-nav">
        <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          Historical Timeline
        </NavLink>
        <NavLink to="/papal-lineage" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          Papal Lineage
        </NavLink>
        <NavLink to="/apostolic-church" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          The One Apostolic Catholic Church
        </NavLink>
      </nav>

      <div className="header-bar">
        <p className="header-subtitle">Explore, edit, and add moments that shaped the world</p>
        <div className="header-actions">
          {isAdmin ? (
            <>
              <span className="admin-badge">✓ Admin</span>
              <button className="add-btn" onClick={onAddNew}>+ Add Event</button>
              <button className="logout-btn" onClick={logout}>Sign Out</button>
            </>
          ) : (
            <button className="login-btn" onClick={onLoginClick}>Admin Sign In</button>
          )}
        </div>
      </div>
    </header>
  );
}
