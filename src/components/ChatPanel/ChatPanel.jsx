import { useState, useRef, useEffect } from 'react';
import { Send, MessageSquare, Zap } from 'lucide-react';
import useAppStore from '../../store/appStore';
import { useChat } from '../../hooks/useChat';
import './ChatPanel.css';

export default function ChatPanel() {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);
  const { chatMessages, isChatLoading, projectLoaded, lastProviderUsed } = useAppStore();
  const { sendMessage } = useChat();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  function handleSubmit(e) {
    e.preventDefault();
    if (!input.trim() || isChatLoading) return;
    sendMessage(input.trim());
    setInput('');
  }

  if (!projectLoaded) return null;

  return (
    <div className="chat-panel">
      <div className="chat-header">
        <MessageSquare size={14} />
        <span>Ask about codebase</span>
        {lastProviderUsed && (
          <span className="provider-badge">
            <Zap size={10} /> {lastProviderUsed}
          </span>
        )}
      </div>

      <div className="chat-messages">
        {chatMessages.length === 0 && (
          <div className="chat-hint">
            Try: "What does api.js do?" or "If I change the auth module, what breaks?"
          </div>
        )}
        {chatMessages.map((msg, i) => (
          <div key={i} className={`chat-message ${msg.role}`}>
            <div className="message-content">{msg.content}</div>
            {msg.providerUsed && (
              <span className="msg-provider">via {msg.providerUsed}</span>
            )}
          </div>
        ))}
        {isChatLoading && (
          <div className="chat-message assistant loading">
            <span className="typing-indicator">thinking...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <form className="chat-input-form" onSubmit={handleSubmit}>
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Ask anything about your codebase..."
          disabled={isChatLoading}
          className="chat-input"
        />
        <button type="submit" disabled={isChatLoading || !input.trim()} className="chat-send">
          <Send size={14} />
        </button>
      </form>
    </div>
  );
}
