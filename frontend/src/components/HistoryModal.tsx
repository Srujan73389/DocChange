import React, { useState } from 'react';
import { X, Clock, File, Search, Trash2, HardDrive } from 'lucide-react';
import { HistoryItemData } from '../services/api';

interface HistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  history: HistoryItemData[];
  onClearHistory: () => void;
}

export const HistoryModal: React.FC<HistoryModalProps> = ({
  isOpen,
  onClose,
  history,
  onClearHistory
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedToolFilter, setSelectedToolFilter] = useState('all');

  if (!isOpen) return null;

  const filteredHistory = history.filter(item => {
    const matchesSearch = item.filename.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          item.tool.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = selectedToolFilter === 'all' || item.tool.includes(selectedToolFilter);
    return matchesSearch && matchesFilter;
  });

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(15, 23, 42, 0.65)',
      backdropFilter: 'blur(8px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '1rem'
    }}>
      <div className="glass-panel" style={{
        width: '100%',
        maxWidth: '750px',
        height: '620px',
        padding: '1.75rem',
        borderRadius: '24px',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
      }}>
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '1.25rem',
            right: '1.25rem',
            border: 'none',
            background: 'none',
            cursor: 'pointer',
            color: 'var(--text-muted)'
          }}
        >
          <X size={20} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
          <div style={{
            width: '42px',
            height: '42px',
            borderRadius: '12px',
            background: 'var(--primary-light)',
            color: 'var(--primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Clock size={22} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800 }}>
              Document Processing History ({history.length})
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              Cloud-synced registry of your recent conversions and AI analysis sessions
            </p>
          </div>
        </div>

        {/* Filter Controls */}
        <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '200px', position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="chat-input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search filename or tool..."
              style={{ paddingLeft: '2.4rem', width: '100%' }}
            />
          </div>

          <select
            className="chat-input"
            value={selectedToolFilter}
            onChange={(e) => setSelectedToolFilter(e.target.value)}
            style={{ maxWidth: '180px' }}
          >
            <option value="all">All Tools</option>
            <option value="pdf">PDF Tools</option>
            <option value="ai">AI Analysis</option>
            <option value="word">Word / Docs</option>
            <option value="excel">Excel Sheets</option>
          </select>

          {history.length > 0 && (
            <button
              onClick={onClearHistory}
              style={{
                border: 'none',
                background: '#fef2f2',
                color: '#ef4444',
                padding: '0.65rem 1rem',
                borderRadius: '10px',
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: '0.85rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem'
              }}
            >
              <Trash2 size={14} /> Clear History
            </button>
          )}
        </div>

        {/* History Item List */}
        <div style={{ flex: 1, overflowY: 'auto', paddingRight: '0.35rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {filteredHistory.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3.5rem 1rem', color: 'var(--text-muted)' }}>
              <HardDrive size={40} style={{ margin: '0 auto 0.75rem auto', opacity: 0.5 }} />
              <p style={{ fontWeight: 600 }}>No document history found</p>
              <p style={{ fontSize: '0.82rem', marginTop: '0.25rem' }}>Converted files and AI analyses will automatically appear here.</p>
            </div>
          ) : (
            filteredHistory.map((item) => (
              <div
                key={item.id}
                style={{
                  background: 'white',
                  border: '1px solid var(--border-color)',
                  borderRadius: '14px',
                  padding: '1rem 1.25rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '1rem',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.02)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                  <div style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '10px',
                    background: '#f1f5f9',
                    color: 'var(--primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <File size={18} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-main)' }}>
                      {item.filename}
                    </div>
                    <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center', fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                      <span className="meta-badge" style={{ fontSize: '0.72rem' }}>{item.tool}</span>
                      <span>{item.timestamp}</span>
                      <span>• {item.size}</span>
                    </div>
                  </div>
                </div>

                <span style={{ fontSize: '0.82rem', color: 'var(--accent-emerald)', fontWeight: 700 }}>
                  Processed ✓
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
