import React from 'react';

export function Card({ children }) {
  return (
    <div style={{
      border: '1px solid #ccc',
      padding: '1rem',
      borderRadius: '8px',
      boxShadow: '0 2px 6px rgba(0,0,0,0.1)',
      backgroundColor: '#fff',
    }}>
      {children}
    </div>
  );
}
export function CardContent({ children }) {
  return (
    <div style={{
      padding: '1rem',
    }}>
      {children}
    </div>
  );
}