import React, { useState } from 'react';

export function Tabs({ children, defaultValue }) {
  const [activeTab, setActiveTab] = useState(defaultValue);

  // Lọc và clone các TabsContent để chỉ render tab đang được chọn
  const content = React.Children.map(children, child => {
    if (child.type.displayName === 'TabsContent' && child.props.value === activeTab) {
      return React.cloneElement(child, { active: true });
    }
    return null;
  });

  return (
    <div>
      {React.Children.map(children, child => {
        // TabsList hoặc TabsTrigger vẫn được render
        if (
          child.type.displayName === 'TabsList' ||
          child.type.displayName === 'TabsTrigger'
        ) {
          return React.cloneElement(child, { activeTab, setActiveTab });
        }
        return null;
      })}
      {content}
    </div>
  );
}

export function TabsList({ children }) {
  return (
    <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
      {children}
    </div>
  );
}
TabsList.displayName = 'TabsList';

export function TabsTrigger({ value, children, activeTab, setActiveTab }) {
  const isActive = activeTab === value;
  return (
    <button
      onClick={() => setActiveTab(value)}
      style={{
        padding: '0.5rem 1rem',
        border: 'none',
        borderBottom: isActive ? '2px solid blue' : '2px solid transparent',
        background: 'none',
        cursor: 'pointer',
        fontWeight: isActive ? 'bold' : 'normal',
      }}
    >
      {children}
    </button>
  );
}
TabsTrigger.displayName = 'TabsTrigger';

export function TabsContent({ value, children, active }) {
  if (!active) return null;

  return (
    <div style={{ padding: '1rem', borderTop: '1px solid #ccc' }}>
      {children}
    </div>
  );
}
TabsContent.displayName = 'TabsContent';
