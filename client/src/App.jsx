import React, { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import Timeline from './components/Timeline.jsx';
import EventForm from './components/EventForm.jsx';
import Header from './components/Header.jsx';
import LoginModal from './components/LoginModal.jsx';
import PapalLineage from './pages/PapalLineage.jsx';
import ApostolicChurch from './pages/ApostolicChurch.jsx';
import { useAuth } from './context/AuthContext.jsx';
import './App.css';

const CATEGORY_COLORS = {
  Politics: '#0C2340',
  War: '#1a3a6a',
  Science: '#C9A844',
  Culture: '#2a5298',
  Economics: '#a8872d',
  General: '#4a6fa5'
};

export default function App() {
  const { isAdmin, authHeaders } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingEvent, setEditingEvent] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [filterCategory, setFilterCategory] = useState('All');

  useEffect(() => {
    fetchEvents();
  }, []);

  async function fetchEvents() {
    try {
      const res = await fetch('/api/events');
      if (!res.ok) throw new Error('Failed to fetch events');
      const data = await res.json();
      setEvents(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleSave(eventData) {
    try {
      if (editingEvent) {
        const res = await fetch(`/api/events/${editingEvent.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', ...authHeaders() },
          body: JSON.stringify(eventData)
        });
        const updated = await res.json();
        setEvents(prev => prev.map(e => e.id === updated.id ? updated : e).sort((a, b) => a.year - b.year));
      } else {
        const res = await fetch('/api/events', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...authHeaders() },
          body: JSON.stringify(eventData)
        });
        const created = await res.json();
        setEvents(prev => [...prev, created].sort((a, b) => a.year - b.year));
      }
      setShowForm(false);
      setEditingEvent(null);
    } catch (err) {
      alert('Failed to save event: ' + err.message);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this event?')) return;
    try {
      await fetch(`/api/events/${id}`, {
        method: 'DELETE',
        headers: authHeaders()
      });
      setEvents(prev => prev.filter(e => e.id !== id));
    } catch (err) {
      alert('Failed to delete event: ' + err.message);
    }
  }

  function handleEdit(event) {
    setEditingEvent(event);
    setShowForm(true);
  }

  function handleAddNew() {
    setEditingEvent(null);
    setShowForm(true);
  }

  function handleCancel() {
    setShowForm(false);
    setEditingEvent(null);
  }

  const categories = ['All', ...new Set(events.map(e => e.category))];
  const filteredEvents = filterCategory === 'All'
    ? events
    : events.filter(e => e.category === filterCategory);

  return (
    <div className="app">
      <Header onAddNew={handleAddNew} onLoginClick={() => setShowLogin(true)} />

      {showLogin && <LoginModal onClose={() => setShowLogin(false)} />}

      <Routes>
        <Route path="/" element={
          <>
            <div className="filter-bar">
              {categories.map(cat => (
                <button
                  key={cat}
                  className={`filter-btn ${filterCategory === cat ? 'active' : ''}`}
                  onClick={() => setFilterCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            {isAdmin && showForm && (
              <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && handleCancel()}>
                <EventForm
                  event={editingEvent}
                  onSave={handleSave}
                  onCancel={handleCancel}
                  categoryColors={CATEGORY_COLORS}
                />
              </div>
            )}

            <main className="main-content">
              {loading && <div className="status-msg">Loading timeline...</div>}
              {error && <div className="status-msg error">Error: {error}<br />Make sure the server is running on port 3001.</div>}
              {!loading && !error && (
                <Timeline
                  events={filteredEvents}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  categoryColors={CATEGORY_COLORS}
                  isAdmin={isAdmin}
                />
              )}
            </main>
          </>
        } />
        <Route path="/papal-lineage" element={<PapalLineage />} />
        <Route path="/apostolic-church" element={<ApostolicChurch />} />
      </Routes>
    </div>
  );
}
