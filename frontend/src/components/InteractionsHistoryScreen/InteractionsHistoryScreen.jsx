import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchInteractions } from '../../store/slices/interactionsSlice';
import { fetchFollowups, completeFollowup } from '../../store/slices/followupsSlice';

export default function InteractionsHistoryScreen() {
  const dispatch = useDispatch();
  const [activeTab, setActiveTab] = useState('interactions');
  
  const interactionsState = useSelector((state) => state.interactions);
  const followupsState = useSelector((state) => state.followups);

  useEffect(() => {
    dispatch(fetchInteractions());
    dispatch(fetchFollowups());

    // Poll every 5 seconds for real-time updates (useful for side-by-side windows)
    const intervalId = setInterval(() => {
      dispatch(fetchInteractions());
      dispatch(fetchFollowups());
    }, 5000);

    return () => clearInterval(intervalId);
  }, [dispatch]);

  const getSentimentEmoji = (sentiment) => {
    switch (sentiment?.toLowerCase()) {
      case 'positive': return '😃';
      case 'negative': return '😠';
      default: return '😐';
    }
  };

  const getSentimentColor = (sentiment) => {
    switch (sentiment?.toLowerCase()) {
      case 'positive': return 'var(--color-success)';
      case 'negative': return 'var(--color-error)';
      default: return 'var(--color-warning)';
    }
  };

  const handleCompleteFollowup = (id) => {
    dispatch(completeFollowup(id));
  };

  const renderTabs = () => (
    <div style={{
      display: 'flex',
      gap: 'var(--space-2)',
      marginBottom: 'var(--space-6)',
      borderBottom: '1px solid var(--color-border)',
      paddingBottom: 'var(--space-4)'
    }}>
      <button
        onClick={() => setActiveTab('interactions')}
        style={{
          background: activeTab === 'interactions' ? 'var(--color-bg-elevated)' : 'transparent',
          color: activeTab === 'interactions' ? 'var(--color-primary)' : 'var(--color-text-secondary)',
          border: activeTab === 'interactions' ? '1px solid var(--color-border)' : '1px solid transparent',
          padding: 'var(--space-2) var(--space-4)',
          borderRadius: 'var(--radius-md)',
          fontWeight: 'var(--font-weight-semibold)',
          cursor: 'pointer',
          boxShadow: activeTab === 'interactions' ? 'var(--shadow-sm)' : 'none',
          transition: 'all 0.2s ease'
        }}
      >
        📝 Past Interactions
      </button>
      <button
        onClick={() => setActiveTab('followups')}
        style={{
          background: activeTab === 'followups' ? 'var(--color-bg-elevated)' : 'transparent',
          color: activeTab === 'followups' ? 'var(--color-primary)' : 'var(--color-text-secondary)',
          border: activeTab === 'followups' ? '1px solid var(--color-border)' : '1px solid transparent',
          padding: 'var(--space-2) var(--space-4)',
          borderRadius: 'var(--radius-md)',
          fontWeight: 'var(--font-weight-semibold)',
          cursor: 'pointer',
          boxShadow: activeTab === 'followups' ? 'var(--shadow-sm)' : 'none',
          transition: 'all 0.2s ease'
        }}
      >
        📅 Scheduled Follow-ups
      </button>
    </div>
  );

  const renderInteractions = () => {
    const { items, loading, error } = interactionsState;

    if (loading) return <p>Loading interactions...</p>;
    if (error) return <p style={{ color: 'var(--color-error)' }}>{error}</p>;
    if (items.length === 0) return (
      <div style={{ padding: 'var(--space-8)', textAlign: 'center', background: 'var(--color-bg-elevated)', borderRadius: 'var(--radius-lg)' }}>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-lg)' }}>No interactions logged yet.</p>
      </div>
    );

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
        {items.map((interaction) => (
          <div 
            key={interaction.id}
            style={{
              background: 'var(--color-bg-elevated)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-lg)',
              padding: 'var(--space-5)',
              boxShadow: 'var(--shadow-sm)',
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--space-4)',
              transition: 'transform 0.2s, box-shadow 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = 'var(--shadow-md)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'none';
              e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <h3 style={{ fontSize: 'var(--font-size-xl)', fontWeight: 'var(--font-weight-bold)', margin: '0 0 var(--space-1) 0' }}>
                  {interaction.hcp_name || `HCP #${interaction.hcp_id}`}
                </h3>
                <span style={{ color: 'var(--color-text-tertiary)', fontSize: 'var(--font-size-sm)' }}>
                  {new Date(interaction.interaction_date).toLocaleString()}
                </span>
              </div>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-2)',
                padding: 'var(--space-1) var(--space-3)',
                borderRadius: '9999px',
                background: `color-mix(in srgb, ${getSentimentColor(interaction.sentiment)} 10%, transparent)`,
                color: getSentimentColor(interaction.sentiment),
                fontWeight: 'var(--font-weight-semibold)',
                fontSize: 'var(--font-size-sm)'
              }}>
                <span>{getSentimentEmoji(interaction.sentiment)}</span>
                <span style={{ textTransform: 'capitalize' }}>{interaction.sentiment || 'Neutral'}</span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: 'var(--space-4)' }}>
              <div>
                <h4 style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', marginBottom: 'var(--space-2)' }}>Topics</h4>
                {interaction.topics && interaction.topics.length > 0 ? (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
                    {interaction.topics.map((t, i) => (
                      <span key={i} style={{ padding: 'var(--space-1) var(--space-3)', background: 'var(--color-bg-highlight)', borderRadius: 'var(--radius-md)', fontSize: 'var(--font-size-sm)' }}>
                        {t}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span style={{ color: 'var(--color-text-tertiary)' }}>None recorded</span>
                )}
              </div>

              <div>
                <h4 style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', marginBottom: 'var(--space-2)' }}>Samples Given</h4>
                {interaction.samples_given && interaction.samples_given.length > 0 ? (
                  <ul style={{ margin: 0, paddingLeft: 'var(--space-4)', fontSize: 'var(--font-size-sm)' }}>
                    {interaction.samples_given.map((s, i) => <li key={i}>{s}</li>)}
                  </ul>
                ) : (
                  <span style={{ color: 'var(--color-text-tertiary)' }}>None</span>
                )}
              </div>
            </div>

            {interaction.summary && (
              <div style={{ 
                background: 'var(--color-bg)', 
                padding: 'var(--space-4)', 
                borderRadius: 'var(--radius-md)',
                borderLeft: '4px solid var(--color-primary)'
              }}>
                <h4 style={{ fontSize: 'var(--font-size-xs)', textTransform: 'uppercase', color: 'var(--color-text-tertiary)', letterSpacing: '0.05em', marginBottom: 'var(--space-2)' }}>
                  Interaction Summary
                </h4>
                <p style={{ margin: 0, fontSize: 'var(--font-size-sm)', lineHeight: '1.5' }}>
                  {interaction.summary}
                </p>
              </div>
            )}
          </div>
        ))}
      </div>
    );
  };

  const renderFollowups = () => {
    const { items, loading, error } = followupsState;

    if (loading) return <p>Loading follow-ups...</p>;
    if (error) return <p style={{ color: 'var(--color-error)' }}>{error}</p>;
    if (items.length === 0) return (
      <div style={{ padding: 'var(--space-8)', textAlign: 'center', background: 'var(--color-bg-elevated)', borderRadius: 'var(--radius-lg)' }}>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-lg)' }}>No follow-ups scheduled.</p>
      </div>
    );

    return (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 300px), 1fr))', gap: 'var(--space-4)' }}>
        {items.map((followup) => (
          <div 
            key={followup.id}
            style={{
              background: 'var(--color-bg-elevated)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-lg)',
              padding: 'var(--space-5)',
              boxShadow: 'var(--shadow-sm)',
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--space-3)',
              position: 'relative',
              overflow: 'hidden',
              transition: 'transform 0.2s, box-shadow 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = 'var(--shadow-md)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'none';
              e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
            }}
          >
            {/* Status indicator bar */}
            <div style={{
              position: 'absolute',
              top: 0, left: 0, bottom: 0, width: '4px',
              background: followup.status === 'completed' ? 'var(--color-success)' : 'var(--color-warning)'
            }} />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{
                fontSize: 'var(--font-size-xs)',
                fontWeight: 'var(--font-weight-bold)',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                color: followup.status === 'completed' ? 'var(--color-success)' : 'var(--color-warning)',
                background: followup.status === 'completed' ? 'var(--color-success-bg)' : 'var(--color-warning-bg)',
                padding: 'var(--space-1) var(--space-2)',
                borderRadius: 'var(--radius-sm)'
              }}>
                {followup.status}
              </div>
              <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-tertiary)' }}>
                Due: {new Date(followup.due_date).toLocaleDateString()}
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginTop: 'var(--space-2)' }}>
              <span style={{ fontSize: '1.2rem' }}>👨‍⚕️</span>
              <span style={{ fontSize: 'var(--font-size-md)', fontWeight: 'var(--font-weight-semibold)', color: 'var(--color-primary)' }}>
                {followup.hcp_name || `Unknown HCP (ID: ${followup.interaction_id})`}
              </span>
            </div>

            <div>
              <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 'var(--font-weight-bold)', margin: 'var(--space-1) 0 var(--space-1) 0', lineHeight: '1.3' }}>
                {followup.action}
              </h3>
            </div>

            {followup.notes && (
              <p style={{ margin: 0, fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', lineHeight: '1.4' }}>
                {followup.notes}
              </p>
            )}

            <div style={{ marginTop: 'auto', paddingTop: 'var(--space-4)', display: 'flex', justifyContent: 'flex-end' }}>
              {followup.status !== 'completed' && (
                <button 
                  onClick={() => handleCompleteFollowup(followup.id)}
                  style={{
                    background: 'var(--color-primary)',
                    color: 'var(--color-bg)',
                    border: 'none',
                    padding: 'var(--space-2) var(--space-4)',
                    borderRadius: 'var(--radius-md)',
                    fontWeight: 'var(--font-weight-medium)',
                    cursor: 'pointer',
                    transition: 'background 0.2s'
                  }}
                  onMouseEnter={(e) => e.target.style.background = 'var(--color-primary-hover)'}
                  onMouseLeave={(e) => e.target.style.background = 'var(--color-primary)'}
                >
                  Mark Completed
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div style={{ 
      padding: 'var(--space-6)', 
      maxWidth: '1200px', 
      margin: '0 auto',
      height: 'calc(100vh - 100px)',
      overflowY: 'auto',
      paddingBottom: 'var(--space-10)'
    }}>
      <h2 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 'var(--font-weight-bold)', marginBottom: 'var(--space-6)' }}>
        Auditing Dashboard
      </h2>

      {renderTabs()}

      {activeTab === 'interactions' && renderInteractions()}
      {activeTab === 'followups' && renderFollowups()}
    </div>
  );
}
