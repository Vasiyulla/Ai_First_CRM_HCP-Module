import React from 'react';
import { NavLink } from 'react-router-dom';

export default function Navbar() {
  return (
    <nav style={{
      display: 'flex',
      alignItems: 'center',
      flexWrap: 'wrap',
      padding: 'var(--space-3) var(--space-4)',
      background: 'var(--color-bg-elevated)',
      borderBottom: '1px solid var(--color-border)',
      gap: 'var(--space-4)',
      justifyContent: 'space-between'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
        <div style={{
          width: '32px',
          height: '32px',
          background: 'linear-gradient(135deg, var(--color-primary), var(--color-primary-hover))',
          borderRadius: 'var(--radius-sm)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--color-bg)',
          fontWeight: 'var(--font-weight-bold)',
          fontSize: '18px'
        }}>
          🧬
        </div>
        <h1 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 'var(--font-weight-bold)', margin: 0 }}>AI-First CRM</h1>
      </div>

      <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap', flex: 1, justifyContent: 'center' }}>
        <NavLink 
          to="/" 
          style={({ isActive }) => ({
            textDecoration: 'none',
            color: isActive ? 'var(--color-primary)' : 'var(--color-text-secondary)',
            fontWeight: isActive ? 'var(--font-weight-semibold)' : 'var(--font-weight-medium)',
            padding: 'var(--space-2) var(--space-3)',
            borderRadius: 'var(--radius-sm)',
            background: isActive ? 'var(--color-bg-highlight)' : 'transparent',
            transition: 'all 0.2s ease'
          })}
        >
          Log Interaction
        </NavLink>
        <NavLink 
          to="/history" 
          style={({ isActive }) => ({
            textDecoration: 'none',
            color: isActive ? 'var(--color-primary)' : 'var(--color-text-secondary)',
            fontWeight: isActive ? 'var(--font-weight-semibold)' : 'var(--font-weight-medium)',
            padding: 'var(--space-2) var(--space-3)',
            borderRadius: 'var(--radius-sm)',
            background: isActive ? 'var(--color-bg-highlight)' : 'transparent',
            transition: 'all 0.2s ease'
          })}
        >
          History
        </NavLink>
      </div>
      
      <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: 'var(--space-2)',
          padding: 'var(--space-1) var(--space-3)',
          background: 'rgba(34, 197, 94, 0.1)',
          color: 'var(--color-success)',
          borderRadius: '9999px',
          fontSize: 'var(--font-size-sm)',
          fontWeight: 'var(--font-weight-medium)'
        }}>
          <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--color-success)' }} />
          System Online
        </div>
      </div>
    </nav>
  );
}
