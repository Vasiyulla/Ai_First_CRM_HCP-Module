import React from 'react';

export default function Loader({ inline = false, text = '' }) {
  return (
    <div className={`loader ${inline ? 'loader--inline' : ''}`}>
      <div className="loader__spinner" />
      {text && <span style={{ marginLeft: '0.75rem', color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)' }}>{text}</span>}
    </div>
  );
}
