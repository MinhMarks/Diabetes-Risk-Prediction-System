// components/ui/button.jsx
import React from 'react';

export function Button({ children, onClick, type = "button" }) {
  return (
    <button
      type={type}
      onClick={onClick}
      style={{
        padding: '0.5rem 1rem',
        borderRadius: '8px',
        backgroundColor: '#007bff',
        color: '#fff',
        border: 'none',
        boxShadow: '0 2px 6px rgba(0,0,0,0.1)',
        cursor: 'pointer',
        fontSize: '1rem',
        transition: 'background-color 0.3s ease',
      }}
      onMouseEnter={e => e.currentTarget.style.backgroundColor = '#0056b3'}
      onMouseLeave={e => e.currentTarget.style.backgroundColor = '#007bff'}
    >
      {children}
    </button>
  );
}
