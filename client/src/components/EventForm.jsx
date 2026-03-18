import React, { useState, useEffect } from 'react';
import './EventForm.css';

const CATEGORIES = ['Politics', 'War', 'Science', 'Culture', 'Economics', 'General'];

export default function EventForm({ event, onSave, onCancel, categoryColors }) {
  const [form, setForm] = useState({
    year: '',
    title: '',
    description: '',
    category: 'General'
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (event) {
      setForm({
        year: event.year,
        title: event.title,
        description: event.description,
        category: event.category
      });
    }
  }, [event]);

  function validate() {
    const errs = {};
    if (!form.title.trim()) errs.title = 'Title is required';
    if (form.year === '' || isNaN(parseInt(form.year))) errs.year = 'Valid year is required';
    if (!form.description.trim()) errs.description = 'Description is required';
    return errs;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    onSave({ ...form, year: parseInt(form.year) });
  }

  function handleChange(field, value) {
    setForm(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: null }));
  }

  const selectedColor = categoryColors[form.category] || categoryColors.General;

  return (
    <div className="event-form-container">
      <div className="form-header" style={{ borderBottom: `2px solid ${selectedColor}` }}>
        <h2>{event ? 'Edit Event' : 'Add New Event'}</h2>
        <button className="close-btn" onClick={onCancel}>✕</button>
      </div>

      <form onSubmit={handleSubmit} className="event-form">
        <div className="form-row">
          <div className="form-group" style={{ flex: 1 }}>
            <label>Year</label>
            <input
              type="number"
              placeholder="e.g. 1969 or -44 for BCE"
              value={form.year}
              onChange={e => handleChange('year', e.target.value)}
              className={errors.year ? 'input-error' : ''}
            />
            {errors.year && <span className="error-msg">{errors.year}</span>}
            <span className="field-hint">Use negative numbers for BCE dates</span>
          </div>

          <div className="form-group" style={{ flex: 1 }}>
            <label>Category</label>
            <select
              value={form.category}
              onChange={e => handleChange('category', e.target.value)}
              style={{ borderColor: selectedColor }}
            >
              {CATEGORIES.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-group">
          <label>Event Title</label>
          <input
            type="text"
            placeholder="e.g. First Moon Landing"
            value={form.title}
            onChange={e => handleChange('title', e.target.value)}
            className={errors.title ? 'input-error' : ''}
          />
          {errors.title && <span className="error-msg">{errors.title}</span>}
        </div>

        <div className="form-group">
          <label>Description</label>
          <textarea
            placeholder="Describe what happened and its significance..."
            value={form.description}
            onChange={e => handleChange('description', e.target.value)}
            className={errors.description ? 'input-error' : ''}
            rows={4}
          />
          {errors.description && <span className="error-msg">{errors.description}</span>}
        </div>

        <div className="form-actions">
          <button type="button" className="btn-cancel" onClick={onCancel}>Cancel</button>
          <button type="submit" className="btn-save" style={{ background: selectedColor }}>
            {event ? 'Save Changes' : 'Add to Timeline'}
          </button>
        </div>
      </form>
    </div>
  );
}
