import React, { useState } from 'react';

export default function ChatInputBar({ onSend, disabled }) {
  const [input, setInput] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim() && !disabled) {
      onSend(input.trim());
      setInput('');
    }
  };

  return (
    <div>

      <form className="chat-input-bar" onSubmit={handleSubmit}>
        <input
          type="text"
          className="chat-input-bar__input"
          placeholder="Describe your interaction or ask a question..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={disabled}
        />
        <button
          type="submit"
          className="chat-input-bar__send"
          disabled={disabled || !input.trim()}
          title="Send message"
        >
          ➤
        </button>
      </form>
    </div>
  );
}
