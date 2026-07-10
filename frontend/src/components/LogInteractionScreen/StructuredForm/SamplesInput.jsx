import React, { useState } from 'react';

export default function SamplesInput({ value = [], onChange }) {
  const [inputValue, setInputValue] = useState('');

  const handleAdd = () => {
    const trimmed = inputValue.trim();
    if (trimmed && !value.includes(trimmed)) {
      onChange([...value, trimmed]);
      setInputValue('');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAdd();
    }
  };

  const handleRemove = (sample) => {
    onChange(value.filter((s) => s !== sample));
  };

  return (
    <div className="form-group">
      <label className="form-label">Samples / Materials Given</label>
      <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
        <input
          type="text"
          className="form-input"
          placeholder="e.g., Atorvastatin 10mg x20"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          style={{ flex: 1 }}
        />
        <button
          type="button"
          className="btn btn--secondary btn--sm"
          onClick={handleAdd}
          disabled={!inputValue.trim()}
        >
          + Add
        </button>
      </div>
      {value.length > 0 && (
        <div className="tags-container" style={{ marginTop: 'var(--space-2)' }}>
          {value.map((sample, idx) => (
            <span key={idx} className="tag tag--removable">
              💊 {sample}
              <button className="tag__remove" onClick={() => handleRemove(sample)}>×</button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
