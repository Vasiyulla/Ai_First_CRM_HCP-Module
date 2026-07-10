import React from 'react';
import InteractionForm from './StructuredForm/InteractionForm';
import ChatWindow from './ChatInterface/ChatWindow';

export default function LogInteractionScreen() {
  return (
    <div className="app-container">


      {/* Main Layout — Form + Chat */}
      <div className="main-layout">
        {/* Column 1: Structured Form */}
        <div>
          <InteractionForm />
        </div>

        {/* Column 2: AI Chat */}
        <div>
          <ChatWindow />
        </div>
      </div>
    </div>
  );
}
