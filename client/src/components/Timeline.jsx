import React, { useState } from 'react';
import './Timeline.css';

export default function Timeline({ events, onEdit, onDelete, categoryColors, isAdmin }) {
  const [expandedId, setExpandedId] = useState(null);

  if (events.length === 0) {
    return (
      <div className="timeline-empty">
        <p>No events to display.</p>
        <p>Add a new event or change the filter.</p>
      </div>
    );
  }

  return (
    <div className="timeline-wrapper">
      <div className="timeline-container">
        <div className="timeline-line" />
        {events.map((event, idx) => {
          const isLeft = idx % 2 === 0;
          const isExpanded = expandedId === event.id;
          const color = categoryColors[event.category] || categoryColors.General;

          return (
            <div
              key={event.id}
              className={`timeline-item ${isLeft ? 'left' : 'right'}`}
            >
              <div className="timeline-dot" />
              <div
                className={`timeline-card ${isExpanded ? 'expanded' : ''}`}
                onClick={() => setExpandedId(isExpanded ? null : event.id)}
              >
                <div className="card-year">
                  {event.year < 0 ? `${Math.abs(event.year)} BC` : `${event.year} AD`}
                </div>
                <h3 className="card-title">{event.title}</h3>
                <span className="card-category">
                  {event.category}
                </span>
                {isExpanded && (
                  <div className="card-description">
                    <p>{event.description}</p>
                    {isAdmin && (
                      <div className="card-actions">
                        <button
                          className="action-btn edit"
                          onClick={(e) => { e.stopPropagation(); onEdit(event); }}
                        >
                          Edit
                        </button>
                        <button
                          className="action-btn delete"
                          onClick={(e) => { e.stopPropagation(); onDelete(event.id); }}
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                )}
                <div className="expand-hint">{isExpanded ? '▲ Collapse' : '▼ Expand'}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
