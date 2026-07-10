import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchInteractions } from '../../store/slices/interactionsSlice';

export default function InteractionHistory() {
  const dispatch = useDispatch();
  const { items: interactions, loading } = useSelector((state) => state.interactions);
  const selectedHcp = useSelector((state) => state.hcps.selectedHcp);

  useEffect(() => {
    dispatch(fetchInteractions(selectedHcp?.id ? { hcp_id: selectedHcp.id } : {}));
  }, [dispatch, selectedHcp?.id]);

  const displayedInteractions = selectedHcp
    ? interactions.filter((i) => i.hcp_id === selectedHcp.id)
    : interactions;

  const typeIcons = {
    visit: '🏥',
    call: '📞',
    email: '📧',
  };

  return (
    <div className="glass-card animate-slide-up" style={{ animationDelay: '0.1s' }}>
      <div className="glass-card__header">
        <h3 className="glass-card__title">Recent Interactions</h3>
        <span style={{
          fontSize: 'var(--font-size-xs)',
          color: 'var(--color-text-tertiary)',
          padding: '2px 8px',
          background: 'var(--color-bg-glass)',
          borderRadius: 'var(--radius-full)',
        }}>
          {displayedInteractions.length}
        </span>
      </div>

      {loading ? (
        <div className="loader"><div className="loader__spinner" /></div>
      ) : displayedInteractions.length === 0 ? (
        <div className="empty-state" style={{ padding: 'var(--space-4)' }}>
          <div className="empty-state__icon">📝</div>
          <div className="empty-state__description">
            {selectedHcp ? `No interactions logged for ${selectedHcp.name} yet.` : 'No interactions logged yet.'}
          </div>
        </div>
      ) : (
        <ul className="interaction-history__list stagger-children">
          {displayedInteractions.slice(0, 5).map((interaction) => (
            <li key={interaction.id} className="interaction-history__item">
              <div className="interaction-history__item-header">
                <span className={`interaction-history__item-type interaction-history__item-type--${interaction.interaction_type}`}>
                  {typeIcons[interaction.interaction_type] || '📋'} {interaction.interaction_type}
                </span>
                <span className="interaction-history__item-date">
                  {interaction.created_at
                    ? new Date(interaction.created_at).toLocaleDateString()
                    : ''}
                </span>
              </div>
              <div className="interaction-history__item-summary">
                {interaction.summary || interaction.raw_notes || 'No notes'}
              </div>
              <div style={{ marginTop: 'var(--space-2)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                <span className={`sentiment-badge sentiment-badge--${interaction.sentiment || 'neutral'}`}>
                  {interaction.sentiment || 'neutral'}
                </span>
                {interaction.hcp_name && (
                  <span style={{ fontSize: '11px', color: 'var(--color-text-tertiary)' }}>
                    {interaction.hcp_name}
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
