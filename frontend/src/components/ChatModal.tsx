import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles, MessageSquare } from 'lucide-react';
import { ChatMessage } from '../types';
import { askAIDocumentQuestion } from '../services/api';

interface ChatModalProps {
  documentText: string;
}

export const ChatModal: React.FC<ChatModalProps> = ({ documentText }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      sender: 'ai',
      text: 'Hello! I am your AI Document Assistant. Ask me any question about your document content, clauses, figures, or details.'
    }
  ]);
  const [inputQuestion, setInputQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  const suggestedPrompts = [
    "💡 Summarize key takeaways",
    "💰 Extract total amounts & dates",
    "📌 What are the action items?",
    "🔍 Explain main purpose"
  ];

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (questionText?: string) => {
    const q = (questionText || inputQuestion).trim();
    if (!q || loading) return;

    const userMsg: ChatMessage = { sender: 'user', text: q };
    setMessages((prev) => [...prev, userMsg]);
    setInputQuestion('');
    setLoading(true);

    try {
      const answer = await askAIDocumentQuestion(documentText, q);
      setMessages((prev) => [...prev, { sender: 'ai', text: answer }]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        { sender: 'ai', text: err.message || 'Failed to process question.' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '520px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
        <Sparkles size={20} color="var(--primary)" />
        <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Ask Questions / Chat with Document</h3>
      </div>

      {/* Suggested Prompt Pills */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
        {suggestedPrompts.map((prompt, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(prompt)}
            style={{
              background: '#f1f5f9',
              border: '1px solid var(--border-color)',
              borderRadius: '20px',
              padding: '0.35rem 0.85rem',
              fontSize: '0.82rem',
              fontWeight: 600,
              color: 'var(--text-body)',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Messages Scroll Area */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          paddingRight: '0.5rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
          marginBottom: '1rem'
        }}
      >
        {messages.map((msg, idx) => {
          const isUser = msg.sender === 'user';
          return (
            <div
              key={idx}
              style={{
                display: 'flex',
                justifyContent: isUser ? 'flex-end' : 'flex-start',
                width: '100%'
              }}
            >
              <div
                style={{
                  maxWidth: isUser ? '75%' : '85%',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: isUser ? 'flex-end' : 'flex-start'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
                  {isUser ? <User size={12} /> : <Bot size={12} />}
                  <span>{isUser ? 'You' : 'DocChange AI'}</span>
                </div>
                <div
                  style={{
                    background: isUser ? 'linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)' : '#f8fafc',
                    color: isUser ? 'white' : 'var(--text-main)',
                    border: isUser ? 'none' : '1px solid var(--border-color)',
                    padding: '0.85rem 1.15rem',
                    borderRadius: isUser ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                    fontSize: '0.92rem',
                    lineHeight: '1.6',
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                    boxShadow: isUser ? '0 4px 12px rgba(79, 70, 229, 0.25)' : 'none'
                  }}
                >
                  {msg.text}
                </div>
              </div>
            </div>
          );
        })}

        {loading && (
          <div style={{ display: 'flex', justifyContent: 'flex-start', width: '100%' }}>
            <div style={{ background: '#f8fafc', border: '1px solid var(--border-color)', padding: '0.75rem 1.25rem', borderRadius: '18px 18px 18px 4px', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              <div className="spinner" style={{ width: '16px', height: '16px', borderTopColor: 'var(--primary)' }} />
              AI is analyzing document text...
            </div>
          </div>
        )}
        <div ref={chatBottomRef} />
      </div>

      {/* Input Box */}
      <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
        <input
          type="text"
          className="chat-input"
          value={inputQuestion}
          onChange={(e) => setInputQuestion(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="e.g. What is the total invoice amount? Summarize payment terms..."
          style={{ flex: 1, padding: '0.85rem 1.15rem', fontSize: '0.92rem' }}
        />
        <button
          className="btn-primary"
          onClick={() => handleSend()}
          disabled={loading || !inputQuestion.trim()}
          style={{ padding: '0.85rem 1.25rem' }}
        >
          <Send size={18} />
        </button>
      </div>
    </div>
  );
};
