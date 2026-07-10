import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchHcpProfile } from '../../store/slices/hcpsSlice';

export default function HcpProfileCard() {
  const dispatch = useDispatch();
  const { selectedHcp, selectedProfile } = useSelector((state) => state.hcps);

  useEffect(() => {
    if (selectedHcp?.id) {
      dispatch(fetchHcpProfile(selectedHcp.id));
    }
  }, [dispatch, selectedHcp?.id]);

  if (!selectedHcp) {
    return (
      <div className="glass-card profile-card">
        <div className="empty-state" style={{ padding: 'var(--space-6)' }}>
          <div className="empty-state__icon">👤</div>
          <div className="empty-state__title">No HCP Selected</div>
          <div className="empty-state__description">
            Select an HCP from the form or mention one in the chat to view their profile.
          </div>
        </div>
      </div>
    );
  }

  const initials = selectedHcp.name
    .split(' ')
    .filter(w => w.length > 1)
    .map(w => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const tierColors = {
    high: 'var(--color-success)',
    medium: 'var(--color-warning)',
    low: 'var(--color-text-tertiary)',
  };

  return (
    <div className="glass-card profile-card animate-slide-up">
      <div className="glass-card__header">
        <h3 className="glass-card__title">HCP Profile</h3>
        <span className="sentiment-badge sentiment-badge--positive" style={{
          background: `${tierColors[selectedHcp.prescribing_tier || 'medium']}20`,
          color: tierColors[selectedHcp.prescribing_tier || 'medium'],
        }}>
          {selectedHcp.prescribing_tier || 'medium'} tier
        </span>
      </div>

      <div className="profile-card__avatar">{initials}</div>
      <div className="profile-card__name">{selectedHcp.name}</div>
      <div className="profile-card__specialty">{selectedHcp.specialty}</div>
      {selectedHcp.hospital && (
        <div className="profile-card__hospital">🏥 {selectedHcp.hospital}</div>
      )}

      <div className="profile-card__stats">
        <div className="profile-card__stat">
          <div className="profile-card__stat-value">
            {selectedProfile?.interaction_count || 0}
          </div>
          <div className="profile-card__stat-label">Interactions</div>
        </div>
        <div className="profile-card__stat">
          <div className="profile-card__stat-value" style={{ fontSize: 'var(--font-size-sm)' }}>
            {selectedProfile?.last_interaction_date
              ? new Date(selectedProfile.last_interaction_date).toLocaleDateString()
              : '—'}
          </div>
          <div className="profile-card__stat-label">Last Contact</div>
        </div>
      </div>

      {/* Contact Info */}
      {(selectedHcp.phone || selectedHcp.email) && (
        <div style={{
          marginTop: 'var(--space-4)',
          padding: 'var(--space-3)',
          background: 'var(--color-bg-glass)',
          borderRadius: 'var(--radius-md)',
          fontSize: 'var(--font-size-xs)',
          color: 'var(--color-text-secondary)',
        }}>
          {selectedHcp.phone && <div>📞 {selectedHcp.phone}</div>}
          {selectedHcp.email && <div style={{ marginTop: '4px' }}>📧 {selectedHcp.email}</div>}
        </div>
      )}
    </div>
  );
}
