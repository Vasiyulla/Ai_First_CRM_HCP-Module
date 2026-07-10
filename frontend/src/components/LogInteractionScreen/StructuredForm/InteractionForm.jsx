import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchHcps } from '../../../store/slices/hcpsSlice';
import HcpSelect from './HcpSelect';
import SamplesInput from './SamplesInput';
import Button from '../../common/Button';
import { useInteractions } from '../../../hooks/useInteractions';

const getLocalDatetimeString = (dateObj) => {
  if (!dateObj) return '';
  const tzoffset = dateObj.getTimezoneOffset() * 60000;
  return new Date(dateObj.getTime() - tzoffset).toISOString().slice(0, 16);
};

const createInitialFormData = () => ({
  hcp_id: '',
  interaction_date: getLocalDatetimeString(new Date()),
  topics: '',
  materials: '',
  samples_given: [],
  sentiment: 'neutral',
  outcomes: '',
  followup: '',
  channel: 'form',
  rep_id: 1,
});

export default function InteractionForm() {
  const { logInteraction, creating } = useInteractions();
  const dispatch = useDispatch();
  
  // Connect to Chat state
  const lastStructuredData = useSelector((state) => state.chatSession.lastStructuredData);
  const lastToolUsed = useSelector((state) => state.chatSession.lastToolUsed);

  const [formData, setFormData] = useState(createInitialFormData());

  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!lastStructuredData) return;
    
    // Always refresh HCP list so newly created AI-generated doctors appear in the dropdown
    dispatch(fetchHcps());

    const incomingTopics = Array.isArray(lastStructuredData.topics)
      ? lastStructuredData.topics.join(', ')
      : typeof lastStructuredData.topics === 'string'
        ? lastStructuredData.topics
        : '';

    const incomingSamples = Array.isArray(lastStructuredData.samples_given)
      ? lastStructuredData.samples_given
      : [];

    const incomingDate = lastStructuredData.interaction_date || lastStructuredData.created_at;

    setFormData((prev) => ({
      ...prev,
      hcp_id: lastStructuredData.hcp_id ?? prev.hcp_id,
      interaction_date: incomingDate ? getLocalDatetimeString(new Date(incomingDate)) : prev.interaction_date,
      topics: incomingTopics || prev.topics,
      samples_given: incomingSamples.length > 0 ? incomingSamples : prev.samples_given,
      sentiment: lastStructuredData.sentiment ? lastStructuredData.sentiment.toLowerCase() : prev.sentiment,
      outcomes: lastStructuredData.summary || lastStructuredData.raw_notes || prev.outcomes,
      followup: lastStructuredData.followup || prev.followup,
      channel: lastStructuredData.channel || prev.channel,
      rep_id: lastStructuredData.rep_id || prev.rep_id,
    }));
  }, [lastStructuredData, lastToolUsed]);

  const applyChatDraft = () => {
    if (!lastStructuredData) return;

    const draftDate = lastStructuredData.interaction_date || lastStructuredData.created_at;
    setFormData((prev) => ({
      ...prev,
      hcp_id: lastStructuredData.hcp_id ?? prev.hcp_id,
      interaction_date: draftDate ? getLocalDatetimeString(new Date(draftDate)) : prev.interaction_date,
      topics: Array.isArray(lastStructuredData.topics)
        ? lastStructuredData.topics.join(', ')
        : typeof lastStructuredData.topics === 'string'
          ? lastStructuredData.topics
          : prev.topics,
      samples_given: Array.isArray(lastStructuredData.samples_given) ? lastStructuredData.samples_given : prev.samples_given,
      sentiment: lastStructuredData.sentiment ? lastStructuredData.sentiment.toLowerCase() : prev.sentiment,
      outcomes: lastStructuredData.summary || lastStructuredData.raw_notes || prev.outcomes,
      followup: lastStructuredData.followup || prev.followup,
      channel: lastStructuredData.channel || prev.channel,
      rep_id: lastStructuredData.rep_id || prev.rep_id,
    }));
  };

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.hcp_id) return;

    const payload = {
      hcp_id: formData.hcp_id,
      interaction_type: 'visit',
      interaction_date: formData.interaction_date ? new Date(formData.interaction_date).toISOString() : null,
      raw_notes: formData.outcomes, // Map outcomes to our raw_notes backend field
      topics: formData.topics ? formData.topics.split(',').map((t) => t.trim()).filter(Boolean) : [],
      samples_given: formData.samples_given,
      channel: formData.channel,
      rep_id: formData.rep_id,
    };

    const result = await logInteraction(payload);
    if (result.meta?.requestStatus === 'fulfilled') {
      setSubmitted(true);
      setTimeout(() => {
        setFormData(createInitialFormData());
        setSubmitted(false);
      }, 2000);
    }
  };

  if (submitted) {
    return (
      <div className="glass-card animate-slide-up" style={{ textAlign: 'center', padding: 'var(--space-10)' }}>
        <div style={{ fontSize: '48px', marginBottom: 'var(--space-4)' }}>✅</div>
        <h3 style={{ fontSize: 'var(--font-size-xl)', marginBottom: 'var(--space-2)' }}>
          Interaction Logged Successfully!
        </h3>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)' }}>
          The interaction has been recorded and will appear in the timeline.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="glass-card animate-slide-up">
      <div className="glass-card__header">
        <h2 className="glass-card__title">📋 Log New Interaction</h2>
        <span className="glass-card__badge">Structured Form</span>
      </div>

      {lastStructuredData && (
        <div
          style={{
            marginBottom: 'var(--space-4)',
            padding: 'var(--space-4)',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--color-border)',
            background: 'var(--color-bg-secondary)',
            display: 'flex',
            justifyContent: 'space-between',
            gap: 'var(--space-3)',
            alignItems: 'center',
          }}
        >
          <div>
            <div style={{ fontWeight: 'var(--font-weight-semibold)', marginBottom: 'var(--space-1)' }}>
              Latest chat draft ready
            </div>
            <div style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)' }}>
              Data from {lastToolUsed || 'chat'} can be applied here and then edited before saving.
            </div>
          </div>
          <Button type="button" variant="secondary" size="sm" onClick={applyChatDraft}>
            Apply Draft
          </Button>
        </div>
      )}

      <div className="form-group" style={{ marginBottom: 'var(--space-4)' }}>
        <h3 style={{ fontSize: 'var(--font-size-sm)', fontWeight: 'var(--font-weight-bold)', marginBottom: 'var(--space-3)' }}>
          Interaction Details
        </h3>
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)', marginBottom: 'var(--space-3)' }}>
          <div>
            <label className="form-label">HCP Name</label>
            <HcpSelect value={formData.hcp_id} onChange={(val) => handleChange('hcp_id', val)} />
          </div>
          <div>
            <label className="form-label">Interaction Type</label>
            <select className="form-input" defaultValue="Meeting">
              <option value="Meeting">Meeting</option>
              <option value="Call">Call</option>
              <option value="Email">Email</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
          <div>
            <label className="form-label">Date</label>
            <input
              type="date"
              className="form-input"
              value={formData.interaction_date ? formData.interaction_date.split('T')[0] : ''}
              onChange={(e) => {
                const time = formData.interaction_date ? formData.interaction_date.split('T')[1] : '12:00';
                handleChange('interaction_date', `${e.target.value}T${time}`);
              }}
            />
          </div>
          <div>
            <label className="form-label">Time</label>
            <input
              type="time"
              className="form-input"
              value={formData.interaction_date ? formData.interaction_date.split('T')[1] : ''}
              onChange={(e) => {
                const date = formData.interaction_date ? formData.interaction_date.split('T')[0] : new Date().toISOString().split('T')[0];
                handleChange('interaction_date', `${date}T${e.target.value}`);
              }}
            />
          </div>
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Attendees</label>
        <input type="text" className="form-input" placeholder="Enter names or search..." />
      </div>

      {/* Topics */}
      <div className="form-group">
        <label className="form-label">Topics Discussed</label>
        <textarea
          className="form-textarea"
          placeholder="Product X efficiency..."
          value={formData.topics}
          onChange={(e) => handleChange('topics', e.target.value)}
          rows={3}
        />
        <div style={{ marginTop: 'var(--space-2)' }}>
          <button type="button" className="btn btn--ghost btn--sm" style={{ color: 'var(--color-info)' }}>
            🎙️ Summarize from Voice Note (Requires Consent)
          </button>
        </div>
      </div>

      {/* Materials & Samples */}
      <div className="form-group" style={{ borderTop: '1px solid var(--color-border)', paddingTop: 'var(--space-4)' }}>
        <h3 style={{ fontSize: 'var(--font-size-sm)', fontWeight: 'var(--font-weight-bold)', marginBottom: 'var(--space-3)' }}>
          Materials Shared / Samples Distributed
        </h3>
        
        <label className="form-label">Materials Shared</label>
        <div style={{ display: 'flex', gap: 'var(--space-2)', marginBottom: 'var(--space-3)' }}>
          <input
            type="text"
            className="form-input"
            placeholder="Brochures."
            value={formData.materials}
            onChange={(e) => handleChange('materials', e.target.value)}
          />
          <button type="button" className="btn btn--secondary btn--sm" style={{ whiteSpace: 'nowrap' }}>
            🔍 Search/Add
          </button>
        </div>

        <label className="form-label">Samples Distributed</label>
        <SamplesInput value={formData.samples_given} onChange={(val) => handleChange('samples_given', val)} />
      </div>

      {/* Sentiment */}
      <div className="form-group" style={{ borderTop: '1px solid var(--color-border)', paddingTop: 'var(--space-4)' }}>
        <label className="form-label">Observed/Inferred HCP Sentiment</label>
        <div style={{ display: 'flex', gap: 'var(--space-4)', marginTop: 'var(--space-2)' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', cursor: 'pointer' }}>
            <input 
              type="radio" 
              name="sentiment" 
              checked={formData.sentiment === 'positive'} 
              onChange={() => handleChange('sentiment', 'positive')} 
            />
            😃 Positive
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', cursor: 'pointer' }}>
            <input 
              type="radio" 
              name="sentiment" 
              checked={formData.sentiment === 'neutral'} 
              onChange={() => handleChange('sentiment', 'neutral')} 
            />
            😐 Neutral
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', cursor: 'pointer' }}>
            <input 
              type="radio" 
              name="sentiment" 
              checked={formData.sentiment === 'negative'} 
              onChange={() => handleChange('sentiment', 'negative')} 
            />
            😠 Negative
          </label>
        </div>
      </div>

      {/* Outcomes */}
      <div className="form-group">
        <label className="form-label">Outcomes</label>
        <textarea
          className="form-textarea"
          placeholder="Key outcomes or agreements..."
          value={formData.outcomes}
          onChange={(e) => handleChange('outcomes', e.target.value)}
          rows={3}
          required
        />
      </div>

      {/* Follow Up */}
      <div className="form-group">
        <label className="form-label">Follow-up Actions</label>
        <input
          type="text"
          className="form-input"
          placeholder="Schedule a meeting..."
          value={formData.followup}
          onChange={(e) => handleChange('followup', e.target.value)}
        />
      </div>

      {/* Submit */}
      <div style={{ display: 'flex', gap: 'var(--space-3)', marginTop: 'var(--space-6)' }}>
        <Button type="submit" variant="primary" size="lg" fullWidth loading={creating} disabled={!formData.hcp_id || !formData.outcomes}>
          🚀 Log Interaction
        </Button>
      </div>
    </form>
  );
}
