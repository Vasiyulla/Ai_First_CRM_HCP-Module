import React, { useRef, useEffect } from 'react';
import ChatBubble from './ChatBubble';
import ChatInputBar from './ChatInputBar';
import { useAgentChat } from '../../../hooks/useAgentChat';
import Button from '../../common/Button';

export default function ChatWindow() {
  const { messages, sending, send, resetChat } = useAgentChat();
  const messagesContainerRef = useRef(null);

  const quickPrompts = [
    'Show me Dr. Sharma\'s profile',
    'Log a new interaction for Dr. Patel',
    'Schedule a follow-up for Dr. Gupta',
    'Edit the latest interaction for Dr. Mehta',
  ];

  useEffect(() => {
    if (messagesContainerRef.current) {
      // Direct assignment prevents the whole browser window from jumping down
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
    }
  }, [messages, sending]);

  return (
    <div className="chat-window animate-slide-up">
      {/* Chat Header */}
      <div className="chat-window__header">
        <div className="chat-window__header-left">
          <span className="chat-window__status-dot" />
          <span className="chat-window__title">🤖 AI Assistant</span>
          <span className="chat-window__model-badge">llama-3.3-70b-versatile</span>
        </div>
        {messages.length > 0 && (
          <Button variant="ghost" size="sm" onClick={resetChat}>
            🗑️ Clear
          </Button>
        )}
      </div>

      {/* Messages */}
      <div className="chat-window__messages" ref={messagesContainerRef}>
        {messages.length === 0 && (
          <div className="chat-bubble chat-bubble--assistant animate-slide-up" style={{
            background: '#e0f2fe',
            color: 'var(--color-text-primary)',
            padding: 'var(--space-4)',
            borderRadius: 'var(--radius-lg)',
            borderTopLeftRadius: '0',
            maxWidth: '100%',
            marginBottom: 'var(--space-4)',
            border: 'none'
          }}>
            Log interaction details here (e.g., "Met Dr. Smith, discussed Prodo-X efficacy, positive sentiment, shared brochure") or ask for help.
          </div>
        )}

        {messages.map((msg, idx) => (
          <ChatBubble key={idx} message={msg} onActionClick={send} />
        ))}

        {sending && (
          <div className="typing-indicator">
            <div className="typing-indicator__dot" />
            <div className="typing-indicator__dot" />
            <div className="typing-indicator__dot" />
          </div>
        )}
      </div>

      {/* Input */}
      <ChatInputBar onSend={send} disabled={sending} />
    </div>
  );
}
