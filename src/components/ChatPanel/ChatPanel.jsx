import { useState, useRef, useEffect } from 'react';
import { Send, MessageSquare, Zap, X } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import useAppStore from '../../store/appStore';
import { useChat } from '../../hooks/useChat';
import './ChatPanel.css';

export default function ChatPanel() {
  const [input, setInput] = useState('');
  const [position, setPosition] = useState({ x: 20, y: 80 });
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef({ startX: 0, startY: 0, initialX: 0, initialY: 0 });
  
  const messagesEndRef = useRef(null);
  const { 
    chatMessages, isChatLoading, projectLoaded, lastProviderUsed, 
    setChatOpen, selectedNodeId, canvasSubMode, setCanvasSubMode 
  } = useAppStore();
  const { sendMessage } = useChat();

  useEffect(() => {
    function handleMouseMove(e) {
      if (!isDragging) return;
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      setPosition({
        x: dragRef.current.initialX + dx,
        y: dragRef.current.initialY + dy
      });
    }
    
    function handleMouseUp() {
      setIsDragging(false);
    }

    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }
    
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging]);

  const handleMouseDown = (e) => {
    setIsDragging(true);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      initialX: position.x,
      initialY: position.y
    };
  };

  const [mode, setMode] = useState('file'); // 'file' or 'canvas'

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  function handleSubmit(e) {
    e.preventDefault();
    if (!input.trim() || isChatLoading) return;
    sendMessage(input.trim(), mode);
    setInput('');
  }

  if (!projectLoaded) return null;

  return (
    <div 
      className="chat-panel floating-chat"
      style={{ left: position.x, top: position.y }}
    >
      <div className="chat-header" onMouseDown={handleMouseDown} style={{ cursor: isDragging ? 'grabbing' : 'grab' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <MessageSquare size={14} />
          <span>Ask about codebase</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {lastProviderUsed && (
            <span className="provider-badge">
              <Zap size={10} /> {lastProviderUsed}
            </span>
          )}
          <button className="chat-close-btn" onClick={(e) => { e.stopPropagation(); setChatOpen(false); }}>
            <X size={14} />
          </button>
        </div>
      </div>

      <div className="chat-messages">
        {chatMessages.length === 0 && (
          <div className="chat-hint">
            {mode === 'file' 
              ? 'Try: "What does api.js do?" or "If I change the auth module, what breaks?"'
              : 'Try: "What are the outliers on this canvas?" or "Which domains are highly grouped here?"'
            }
          </div>
        )}
        {chatMessages.map((msg, i) => (
          <div key={i} className={`chat-message ${msg.role}`}>
            <div className="message-content">
              {msg.role === 'user' ? (
                msg.content
              ) : (
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    code({node, inline, className, children, ...props}) {
                      const match = /language-(\w+)/.exec(className || '')
                      return !inline && match ? (
                        <SyntaxHighlighter
                          style={vscDarkPlus}
                          language={match[1]}
                          PreTag="div"
                          customStyle={{ margin: '8px 0', borderRadius: '6px', fontSize: '11px' }}
                          {...props}
                        >
                          {String(children).replace(/\n$/, '')}
                        </SyntaxHighlighter>
                      ) : (
                        <code className="inline-code" {...props}>
                          {children}
                        </code>
                      )
                    }
                  }}
                >
                  {msg.content}
                </ReactMarkdown>
              )}
            </div>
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

      <div className="chat-context-controls">
        {selectedNodeId && (
          <div className="active-node-tag">
            <Zap size={10} /> Focus: {selectedNodeId.split('/').pop()}
          </div>
        )}
        
        <div className="chat-mode-toggle">
          <button 
            className={`mode-btn ${mode === 'file' ? 'active' : ''}`}
            onClick={() => setMode('file')}
          >
            File
          </button>
          <button 
            className={`mode-btn ${mode === 'canvas' ? 'active' : ''}`}
            onClick={() => setMode('canvas')}
          >
            Canvas
          </button>
        </div>
      </div>

      {mode === 'canvas' && (
        <div className="canvas-submode-toggle">
          <button 
            className={`sub-mode-btn ${canvasSubMode === 'active' ? 'active' : ''}`}
            onClick={() => setCanvasSubMode('active')}
          >
            Selection Focus
          </button>
          <button 
            className={`sub-mode-btn ${canvasSubMode === 'full' ? 'active' : ''}`}
            onClick={() => setCanvasSubMode('full')}
          >
            Full Canvas
          </button>
        </div>
      )}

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
