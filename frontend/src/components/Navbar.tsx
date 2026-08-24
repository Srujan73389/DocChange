import React from 'react';
import { Rocket, FileText, ArrowRightLeft, Cpu, Clock, LogIn, Sparkles } from 'lucide-react';

interface NavbarProps {
  activeCategory: 'to-pdf' | 'from-pdf' | 'pdf-tools' | 'ai-hub';
  setActiveCategory: (cat: 'to-pdf' | 'from-pdf' | 'pdf-tools' | 'ai-hub') => void;
  currentUser: { name: string; email: string; avatar: string } | null;
  onOpenAuth: () => void;
  onOpenHistory: () => void;
  historyCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeCategory,
  setActiveCategory,
  currentUser,
  onOpenAuth,
  onOpenHistory,
  historyCount
}) => {
  return (
    <nav className="navbar glass-panel">
      <div className="brand-logo">
        <div className="brand-icon">
          <Rocket size={20} color="#ffffff" />
        </div>
        <span>DocChange <span style={{ fontSize: '0.72rem', background: 'var(--primary-light)', color: 'var(--primary)', padding: '0.15rem 0.45rem', borderRadius: '6px', verticalAlign: 'middle', marginLeft: '0.25rem' }}>v3.0</span></span>
      </div>

      <div className="nav-tabs">
        <button
          className={`nav-tab ${activeCategory === 'to-pdf' ? 'active' : ''}`}
          onClick={() => setActiveCategory('to-pdf')}
        >
          <FileText size={15} />
          <span>TO PDF</span>
        </button>

        <button
          className={`nav-tab ${activeCategory === 'from-pdf' ? 'active' : ''}`}
          onClick={() => setActiveCategory('from-pdf')}
        >
          <ArrowRightLeft size={15} />
          <span>FROM PDF</span>
        </button>

        <button
          className={`nav-tab ${activeCategory === 'pdf-tools' ? 'active' : ''}`}
          onClick={() => setActiveCategory('pdf-tools')}
        >
          <Cpu size={15} />
          <span>PDF Utilities</span>
        </button>

        <button
          className={`nav-tab ${activeCategory === 'ai-hub' ? 'active' : ''}`}
          onClick={() => setActiveCategory('ai-hub')}
        >
          <Sparkles size={15} color="var(--primary)" />
          <span style={{ fontWeight: 700 }}>AI Suite</span>
        </button>
      </div>

      <div style={{ display: 'flex', gap: '0.45rem', alignItems: 'center', flexShrink: 0 }}>
        <button
          className="nav-tab"
          onClick={onOpenHistory}
          style={{ background: '#f8fafc', border: '1px solid var(--border-color)', whiteSpace: 'nowrap', padding: '0.4rem 0.65rem' }}
        >
          <Clock size={14} color="var(--primary)" />
          <span>History</span>
          {historyCount > 0 && (
            <span style={{
              background: 'var(--primary)',
              color: 'white',
              fontSize: '0.65rem',
              fontWeight: 800,
              borderRadius: '50%',
              width: '16px',
              height: '16px',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginLeft: '0.25rem'
            }}>
              {historyCount}
            </span>
          )}
        </button>

        {currentUser ? (
          <button
            onClick={onOpenAuth}
            style={{
              border: '1px solid var(--border-color)',
              background: 'white',
              borderRadius: '20px',
              padding: '0.3rem 0.65rem 0.3rem 0.3rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              cursor: 'pointer',
              fontWeight: 700,
              fontSize: '0.82rem',
              whiteSpace: 'nowrap'
            }}
          >
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'var(--primary-light)' }}
            />
            <span>{currentUser.name}</span>
          </button>
        ) : (
          <button
            className="btn-primary"
            onClick={onOpenAuth}
            style={{ padding: '0.4rem 0.75rem', fontSize: '0.82rem', whiteSpace: 'nowrap' }}
          >
            <LogIn size={14} />
            <span>Sign In</span>
          </button>
        )}
      </div>
    </nav>
  );
};
