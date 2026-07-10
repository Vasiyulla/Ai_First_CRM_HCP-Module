import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchHcps } from '../../../store/slices/hcpsSlice';

export default function HcpSelect({ value, onChange }) {
  const dispatch = useDispatch();
  const { items: hcps, loading } = useSelector((state) => state.hcps);

  useEffect(() => {
    if (hcps.length === 0) {
      dispatch(fetchHcps());
    }
  }, [dispatch, hcps.length]);

  const selectedHcp = hcps.find((h) => String(h.id) === String(value));

  return (
    <>
      <select
        className="form-input"
        value={value || ''}
        onChange={(e) => onChange?.(e.target.value ? Number(e.target.value) : '')}
        disabled={loading}
        style={{
          background: selectedHcp ? 'var(--color-success-bg)' : 'var(--color-bg-tertiary)',
          borderColor: selectedHcp ? 'var(--color-success-border)' : 'var(--color-border)',
          borderStyle: selectedHcp ? 'solid' : 'dashed',
          transition: 'all var(--transition-base)',
        }}
      >
        <option value="">{loading ? 'Loading HCPs...' : 'Search or select HCP...'}</option>
        {hcps.map((hcp) => (
          <option key={hcp.id} value={hcp.id}>
            {hcp.name} {hcp.specialty ? `(${hcp.specialty})` : ''}
          </option>
        ))}
      </select>

      <div style={{ marginTop: 'var(--space-1)', fontSize: 'var(--font-size-xs)', color: 'var(--color-text-tertiary)' }}>
        {selectedHcp ? (
          <span>✅ Auto-linked</span>
        ) : (
          <span>🤖 AI can auto-fill this</span>
        )}
      </div>
    </>
  );
}
