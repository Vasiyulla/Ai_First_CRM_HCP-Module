import React from 'react';

export default function ChatBubble({ message, onActionClick }) {
  const isUser = message.role === 'user';
  const time = message.timestamp
    ? new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : '';
  const actions = message.structuredData?.next_actions || [];

  return (
    <div className={`chat-bubble chat-bubble--${isUser ? 'user' : 'assistant'}`}>
      <div style={{ whiteSpace: 'pre-wrap' }}>{message.content}</div>
      {!isUser && actions.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '12px' }}>
          {actions.map((action) => (
            <button
              key={`${action.label}-${action.prompt}`}
              type="button"
              className="btn btn--secondary btn--sm"
              onClick={() => onActionClick?.(action.prompt)}
              style={{ borderRadius: '999px' }}
            >
              {action.label}
            </button>
          ))}
        </div>
      )}
      <div className="chat-bubble__meta">
        {time && <span>{time}</span>}
        {message.toolUsed && (
          <span className="chat-bubble__tool-badge">
            🔧 {message.toolUsed.replace(/_/g, ' ')}
          </span>
        )}
      </div>
    </div>
  );
}
