import React, { useState } from 'react';
import { 
  Sparkles, 
  FileText, 
  Table as TableIcon, 
  Key, 
  BarChart3, 
  Eye, 
  MessageSquare,
  Globe,
  Download,
  GitCompare,
  ShieldAlert,
  HelpCircle,
  Volume2,
  VolumeX,
  Tag,
  FileSpreadsheet,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Radio,
  ScanSearch,
  DollarSign
} from 'lucide-react';
import { AIProcessResponse, DocumentDiffResponse } from '../types';
import { ChatModal } from './ChatModal';
import { translateText, exportAIReport } from '../services/api';

interface AIHubProps {
  data?: AIProcessResponse | null;
  diffData?: DocumentDiffResponse | null;
}

export const AIHub: React.FC<AIHubProps> = ({ data, diffData }) => {
  const [activeTab, setActiveTab] = useState<'summary' | 'tables' | 'keyinfo' | 'insights' | 'text' | 'chat' | 'translate' | 'risk' | 'quiz' | 'audio' | 'podcast' | 'aicontent' | 'expenses'>('summary');
  
  const [targetLang, setTargetLang] = useState('Kannada');
  const [translatedText, setTranslatedText] = useState('');
  const [translating, setTranslating] = useState(false);
  const [exporting, setExporting] = useState(false);

  // Audio Speech state
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [isPlayingPodcast, setIsPlayingPodcast] = useState(false);

  // Quiz state
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  const [showAnswers, setShowAnswers] = useState<Record<number, boolean>>({});

  const playCorrectSound = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime);
      osc.frequency.setValueAtTime(880.00, ctx.currentTime + 0.1);

      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    } catch (e) {}
  };

  const handleSelectOption = (qId: number, option: string, correctAnswer: string) => {
    setSelectedAnswers(prev => ({ ...prev, [qId]: option }));
    setShowAnswers(prev => ({ ...prev, [qId]: true }));
    if (option === correctAnswer) playCorrectSound();
  };

  const handleResetQuiz = () => {
    setSelectedAnswers({});
    setShowAnswers({});
  };

  const handleTranslate = async (overrideLang?: string) => {
    if (!data?.extracted_text) return;
    const langToUse = overrideLang || targetLang;
    setTranslating(true);
    try {
      const res = await translateText(data.extracted_text, langToUse);
      setTranslatedText(res);
    } catch (err: any) {
      setTranslatedText(`[Translation Error]: ${err.message || 'Failed to complete document translation.'}`);
    } finally {
      setTranslating(false);
    }
  };

  const handleExportReport = async () => {
    if (!data) return;
    setExporting(true);
    try {
      const blob = await exportAIReport(data);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `AI_Executive_Report_${data.filename}.pdf`;
      a.click();
    } catch (err: any) {
      alert(`Report export failed: ${err.message}`);
    } finally {
      setExporting(false);
    }
  };

  const handleExportJSON = () => {
    if (!data) return;
    const jsonStr = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${data.filename}_ai_extracted_data.json`;
    a.click();
  };

  const handleToggleAudio = () => {
    if (!data?.short_summary) return;
    if (isPlayingAudio) {
      window.speechSynthesis.cancel();
      setIsPlayingAudio(false);
    } else {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(data.short_summary);
      utterance.onend = () => setIsPlayingAudio(false);
      utterance.onerror = () => setIsPlayingAudio(false);
      window.speechSynthesis.speak(utterance);
      setIsPlayingAudio(true);
    }
  };

  const handleTogglePodcast = () => {
    if (!data?.podcast_dialogue || data.podcast_dialogue.length === 0) return;
    if (isPlayingPodcast) {
      window.speechSynthesis.cancel();
      setIsPlayingPodcast(false);
    } else {
      window.speechSynthesis.cancel();
      setIsPlayingPodcast(true);

      let currentIdx = 0;
      const speakNextTurn = () => {
        if (currentIdx >= data.podcast_dialogue!.length) {
          setIsPlayingPodcast(false);
          return;
        }

        const turn = data.podcast_dialogue![currentIdx];
        const utt = new SpeechSynthesisUtterance(turn.text);
        if (turn.speaker.includes('Alex')) {
          utt.pitch = 1.0;
          utt.rate = 1.0;
        } else {
          utt.pitch = 1.2;
          utt.rate = 1.05;
        }

        utt.onend = () => {
          currentIdx++;
          speakNextTurn();
        };
        utt.onerror = () => setIsPlayingPodcast(false);
        window.speechSynthesis.speak(utt);
      };

      speakNextTurn();
    }
  };

  const calculateQuizMetrics = () => {
    if (!data?.quiz_questions) return { score: 0, answered: 0, total: 0 };
    let correct = 0;
    let answered = 0;
    data.quiz_questions.forEach(q => {
      if (selectedAnswers[q.id]) {
        answered++;
        if (selectedAnswers[q.id] === q.answer) correct++;
      }
    });
    return { score: correct, answered, total: data.quiz_questions.length };
  };

  if (diffData) {
    return (
      <div style={{ marginTop: '2.5rem' }}>
        <h2 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <GitCompare size={24} color="var(--primary)" /> Document Comparison Results
        </h2>

        <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
            <div style={{
              width: '80px',
              height: '80px',
              borderRadius: '50%',
              background: 'var(--primary-light)',
              color: 'var(--primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.5rem',
              fontWeight: 800
            }}>
              {diffData.similarity_score}%
            </div>
            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.25rem' }}>
                Content Similarity Index
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                {diffData.summary}
              </p>
            </div>
          </div>

          <h4 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--primary)' }}>
            Key Differences
          </h4>
          <ul style={{ paddingLeft: '1.25rem', lineHeight: '1.6', marginBottom: '1.5rem' }}>
            {diffData.key_differences.map((diff, i) => <li key={i}>{diff}</li>)}
          </ul>

          <h4 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--accent-emerald)' }}>
            Detected Additions & Revisions
          </h4>
          <ul style={{ paddingLeft: '1.25rem', lineHeight: '1.6' }}>
            {diffData.additions.map((add, i) => <li key={i}>{add}</li>)}
          </ul>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const quizMetrics = calculateQuizMetrics();

  return (
    <div style={{ marginTop: '2.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '0.25rem' }}>
            {data.filename}
          </h2>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <span className="meta-badge">
              <Sparkles size={14} /> Type: {data.document_type}
            </span>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              Word Count: {data.insights.word_count} | Reading Time: ~{data.insights.estimated_reading_time_minutes} min
            </span>
          </div>

          {/* Topic Tags Cloud */}
          {data.topic_tags && data.topic_tags.length > 0 && (
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <Tag size={14} color="var(--primary)" />
              {data.topic_tags.map((tag, idx) => (
                <span key={idx} style={{
                  background: '#f1f5f9',
                  color: 'var(--text-body)',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  padding: '0.2rem 0.6rem',
                  borderRadius: '12px',
                  border: '1px solid var(--border-color)'
                }}>
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button
            className="btn-primary"
            onClick={handleExportJSON}
            style={{ padding: '0.6rem 1rem', fontSize: '0.85rem', background: 'var(--accent-cyan)' }}
          >
            <FileSpreadsheet size={16} />
            <span>Export JSON</span>
          </button>
          <button
            className="btn-primary"
            onClick={handleExportReport}
            disabled={exporting}
            style={{ padding: '0.6rem 1.15rem', fontSize: '0.85rem' }}
          >
            <Download size={16} />
            <span>{exporting ? 'Generating Report...' : 'Export AI PDF Report'}</span>
          </button>
        </div>
      </div>

      <div className="ai-dashboard">
        <div className="ai-sidebar">
          <button
            className={`ai-menu-item ${activeTab === 'summary' ? 'active' : ''}`}
            onClick={() => setActiveTab('summary')}
          >
            <FileText size={18} /> Summaries
          </button>
          <button
            className={`ai-menu-item ${activeTab === 'podcast' ? 'active' : ''}`}
            onClick={() => setActiveTab('podcast')}
          >
            <Radio size={18} color="var(--primary)" /> 2-Host AI Podcast
          </button>
          <button
            className={`ai-menu-item ${activeTab === 'aicontent' ? 'active' : ''}`}
            onClick={() => setActiveTab('aicontent')}
          >
            <ScanSearch size={18} color="var(--accent-cyan)" /> AI Content Detector
          </button>
          <button
            className={`ai-menu-item ${activeTab === 'expenses' ? 'active' : ''}`}
            onClick={() => setActiveTab('expenses')}
          >
            <DollarSign size={18} color="var(--accent-emerald)" /> Expense Analytics
          </button>
          <button
            className={`ai-menu-item ${activeTab === 'quiz' ? 'active' : ''}`}
            onClick={() => setActiveTab('quiz')}
          >
            <HelpCircle size={18} /> Document Quiz ({data.quiz_questions?.length || 0})
          </button>
          <button
            className={`ai-menu-item ${activeTab === 'translate' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('translate');
              if (!translatedText) handleTranslate();
            }}
          >
            <Globe size={18} /> Multi-Lang Translation
          </button>
          <button
            className={`ai-menu-item ${activeTab === 'risk' ? 'active' : ''}`}
            onClick={() => setActiveTab('risk')}
          >
            <ShieldAlert size={18} /> Risk & Sentiment Meter
          </button>
          <button
            className={`ai-menu-item ${activeTab === 'audio' ? 'active' : ''}`}
            onClick={() => setActiveTab('audio')}
          >
            <Volume2 size={18} /> Audio Voice Summary
          </button>
          <button
            className={`ai-menu-item ${activeTab === 'tables' ? 'active' : ''}`}
            onClick={() => setActiveTab('tables')}
          >
            <TableIcon size={18} /> Extracted Tables ({data.extracted_tables.length})
          </button>
          <button
            className={`ai-menu-item ${activeTab === 'keyinfo' ? 'active' : ''}`}
            onClick={() => setActiveTab('keyinfo')}
          >
            <Key size={18} /> Key Info & Entities
          </button>
          <button
            className={`ai-menu-item ${activeTab === 'insights' ? 'active' : ''}`}
            onClick={() => setActiveTab('insights')}
          >
            <BarChart3 size={18} /> Strategic Insights
          </button>
          <button
            className={`ai-menu-item ${activeTab === 'text' ? 'active' : ''}`}
            onClick={() => setActiveTab('text')}
          >
            <Eye size={18} /> Full Text & OCR
          </button>
          <button
            className={`ai-menu-item ${activeTab === 'chat' ? 'active' : ''}`}
            onClick={() => setActiveTab('chat')}
          >
            <MessageSquare size={18} /> Chat & Ask Questions
          </button>
        </div>

        <div className="glass-panel ai-content-panel">
          {activeTab === 'summary' && (
            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem', color: 'var(--accent-cyan)' }}>
                Short Summary (TL;DR)
              </h3>
              <div style={{ background: '#f8fafc', padding: '1.25rem', borderRadius: '12px', marginBottom: '2rem', lineHeight: '1.6', border: '1px solid var(--border-color)' }}>
                {data.short_summary.split('\n').map((line, i) => (
                  <p key={i} style={{ marginBottom: '0.5rem' }}>{line}</p>
                ))}
              </div>

              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem', color: 'var(--primary)' }}>
                Detailed Section-by-Section Summary
              </h3>
              <div style={{ background: '#f8fafc', padding: '1.25rem', borderRadius: '12px', lineHeight: '1.7', whiteSpace: 'pre-wrap', border: '1px solid var(--border-color)' }}>
                {data.detailed_summary}
              </div>
            </div>
          )}

          {activeTab === 'aicontent' && data.ai_content_score && (
            <div>
              <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '0.35rem' }}>
                🔍 AI-Content & Plagiarism Detector
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                Structural analysis measuring perplexity, burstiness, and probability of AI generation.
              </p>

              <div style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border-color)', marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <div>
                    <span style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-main)' }}>
                      AI Probability Score: {data.ai_content_score.score}%
                    </span>
                    <div style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--accent-emerald)', marginTop: '0.15rem' }}>
                      Verdict: {data.ai_content_score.verdict}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <span className="meta-badge" style={{ background: '#d1fae5', color: '#065f46', fontSize: '0.85rem' }}>
                      Human: {data.ai_content_score.human_prob}%
                    </span>
                    <span className="meta-badge" style={{ background: '#fee2e2', color: '#991b1b', fontSize: '0.85rem' }}>
                      AI Generated: {data.ai_content_score.ai_prob}%
                    </span>
                  </div>
                </div>

                <div style={{ width: '100%', height: '12px', background: '#e2e8f0', borderRadius: '8px', overflow: 'hidden', marginBottom: '1.25rem' }}>
                  <div style={{
                    width: `${data.ai_content_score.human_prob}%`,
                    height: '100%',
                    background: 'linear-gradient(90deg, #10b981, #059669)',
                    float: 'left'
                  }} />
                  <div style={{
                    width: `${data.ai_content_score.ai_prob}%`,
                    height: '100%',
                    background: 'linear-gradient(90deg, #f87171, #ef4444)',
                    float: 'left'
                  }} />
                </div>

                <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--primary)' }}>
                  Analysis Breakdown & Metrics:
                </h4>
                <ul style={{ paddingLeft: '1.25rem', lineHeight: '1.6' }}>
                  {data.ai_content_score.breakdown.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {activeTab === 'expenses' && data.expense_analytics && (
            <div>
              <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--accent-emerald)', marginBottom: '0.35rem' }}>
                📊 Multi-Invoice Expense Analytics Dashboard
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                Auto-extracted financial spending totals, tax breakdown, and vendor allocation.
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
                <div style={{ background: 'white', border: '1px solid var(--border-color)', padding: '1.25rem', borderRadius: '14px', boxShadow: '0 2px 6px rgba(0,0,0,0.02)' }}>
                  <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.25rem' }}>TOTAL SPENT</div>
                  <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--accent-emerald)' }}>
                    {data.expense_analytics.currency}{data.expense_analytics.total_spent.toFixed(2)}
                  </div>
                </div>

                <div style={{ background: 'white', border: '1px solid var(--border-color)', padding: '1.25rem', borderRadius: '14px', boxShadow: '0 2px 6px rgba(0,0,0,0.02)' }}>
                  <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.25rem' }}>TOTAL TAXES & FEES</div>
                  <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--primary)' }}>
                    {data.expense_analytics.currency}{data.expense_analytics.tax_total.toFixed(2)}
                  </div>
                </div>
              </div>

              <div style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
                <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem', color: 'var(--primary)' }}>
                  Vendor Breakdown & Allocation
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {data.expense_analytics.vendor_breakdown.map((vb, idx) => (
                    <div key={idx}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                        <span>{vb.vendor}</span>
                        <span>{data.expense_analytics?.currency}{vb.amount.toFixed(2)} ({vb.percent}%)</span>
                      </div>
                      <div style={{ width: '100%', height: '8px', background: '#e2e8f0', borderRadius: '6px', overflow: 'hidden' }}>
                        <div style={{ width: `${vb.percent}%`, height: '100%', background: 'var(--primary)' }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'podcast' && data.podcast_dialogue && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                  <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '0.25rem' }}>
                    🎙️ 2-Host AI Audio Podcast Episode
                  </h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                    Listen to Hosts Alex & Sam debate key insights and findings from your uploaded document.
                  </p>
                </div>
                <button
                  className="btn-primary"
                  onClick={handleTogglePodcast}
                  style={{ padding: '0.75rem 1.5rem' }}
                >
                  {isPlayingPodcast ? <VolumeX size={18} /> : <Volume2 size={18} />}
                  <span>{isPlayingPodcast ? 'Pause Podcast' : 'Play Audio Podcast'}</span>
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {data.podcast_dialogue.map((turn, i) => {
                  const isAlex = turn.speaker.includes('Alex');
                  return (
                    <div
                      key={i}
                      style={{
                        background: isAlex ? 'white' : '#f8fafc',
                        border: '1px solid var(--border-color)',
                        borderRadius: '16px',
                        padding: '1.15rem 1.35rem',
                        borderLeft: isAlex ? '4px solid var(--primary)' : '4px solid var(--accent-cyan)',
                        boxShadow: '0 2px 6px rgba(0,0,0,0.02)'
                      }}
                    >
                      <div style={{ fontWeight: 800, fontSize: '0.92rem', marginBottom: '0.35rem', color: isAlex ? 'var(--primary)' : 'var(--accent-cyan)' }}>
                        {turn.speaker}
                      </div>
                      <div style={{ fontSize: '0.95rem', lineHeight: '1.6', color: 'var(--text-main)' }}>
                        "{turn.text}"
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'quiz' && data.quiz_questions && (
            <div>
              <div style={{ background: '#f8fafc', padding: '1.25rem', borderRadius: '16px', border: '1px solid var(--border-color)', marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.75rem' }}>
                  <div>
                    <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '0.2rem' }}>
                      Auto-Generated Interactive Quiz Bank ({quizMetrics.total} Questions)
                    </h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                      Questions generated directly from your uploaded PDF text. Select options for instant sound & visual feedback!
                    </p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <span className="meta-badge" style={{ background: 'var(--primary-light)', color: 'var(--primary)', fontSize: '0.95rem', fontWeight: 700 }}>
                      Score: {quizMetrics.score} / {quizMetrics.total}
                    </span>
                    <button
                      onClick={handleResetQuiz}
                      style={{ background: 'white', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '0.45rem 0.85rem', cursor: 'pointer', fontSize: '0.82rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.35rem' }}
                    >
                      <RotateCcw size={14} /> Reset Quiz
                    </button>
                  </div>
                </div>

                <div style={{ width: '100%', height: '8px', background: '#e2e8f0', borderRadius: '6px', overflow: 'hidden' }}>
                  <div style={{
                    width: `${quizMetrics.total > 0 ? (quizMetrics.answered / quizMetrics.total) * 100 : 0}%`,
                    height: '100%',
                    background: 'var(--primary)',
                    transition: 'width 0.3s ease'
                  }} />
                </div>
              </div>

              <div style={{ maxHeight: '600px', overflowY: 'auto', paddingRight: '0.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {data.quiz_questions.map((q) => {
                  const userAns = selectedAnswers[q.id];
                  const revealed = showAnswers[q.id];
                  const isCorrectAnswer = userAns === q.answer;

                  return (
                    <div key={q.id} style={{ background: 'white', padding: '1.25rem', borderRadius: '14px', border: '1px solid var(--border-color)', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.85rem' }}>
                        <div style={{ fontWeight: 700, fontSize: '1.02rem', color: 'var(--text-main)', display: 'flex', gap: '0.5rem' }}>
                          <span className="meta-badge" style={{ background: 'var(--primary-light)', color: 'var(--primary)' }}>
                            #{q.id}
                          </span>
                          <span>{q.question}</span>
                        </div>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '0.65rem', marginBottom: '0.85rem' }}>
                        {q.options.map((opt, optIdx) => {
                          const isSelected = userAns === opt;
                          const isCorrectOpt = q.answer === opt;

                          let btnStyle = {
                            background: '#f8fafc',
                            borderColor: 'var(--border-color)',
                            color: 'var(--text-main)'
                          };

                          if (isSelected) {
                            btnStyle = {
                              background: 'var(--primary-light)',
                              borderColor: 'var(--primary)',
                              color: 'var(--primary)'
                            };
                          }

                          if (revealed) {
                            if (isCorrectOpt) {
                              btnStyle = {
                                background: '#d1fae5',
                                borderColor: '#059669',
                                color: '#065f46'
                              };
                            } else if (isSelected) {
                              btnStyle = {
                                background: '#fef2f2',
                                borderColor: '#ef4444',
                                color: '#991b1b'
                              };
                            }
                          }

                          return (
                            <button
                              key={optIdx}
                              onClick={() => handleSelectOption(q.id, opt, q.answer)}
                              style={{
                                padding: '0.8rem 1rem',
                                borderRadius: '10px',
                                border: '1.5px solid',
                                ...btnStyle,
                                textAlign: 'left',
                                cursor: 'pointer',
                                fontWeight: isSelected ? 700 : 500,
                                fontSize: '0.9rem',
                                transition: 'all 0.15s ease'
                              }}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>

                      {userAns && (
                        <div style={{
                          padding: '0.75rem 1rem',
                          borderRadius: '10px',
                          marginBottom: '0.75rem',
                          background: isCorrectAnswer ? '#ecfdf5' : '#fef2f2',
                          border: isCorrectAnswer ? '1px solid #a7f3d0' : '1px solid #fca5a5',
                          color: isCorrectAnswer ? '#065f46' : '#991b1b',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                          fontWeight: 600,
                          fontSize: '0.9rem'
                        }}>
                          {isCorrectAnswer ? (
                            <>
                              <CheckCircle2 size={18} color="#059669" />
                              <span>🎉 Correct Answer! Great job!</span>
                            </>
                          ) : (
                            <>
                              <XCircle size={18} color="#ef4444" />
                              <span>❌ Incorrect. Correct answer: <strong>{q.answer}</strong></span>
                            </>
                          )}
                        </div>
                      )}

                      <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.5', background: '#f8fafc', padding: '0.6rem 0.85rem', borderRadius: '8px' }}>
                        💡 <strong>Document Citation:</strong> {q.explanation}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'translate' && (
            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '1rem', color: 'var(--primary)' }}>
                Multi-Language Document Translation Engine
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
                Translate the complete extracted document text into Indian languages (Kannada, Hindi, Telugu, Tamil) and Global languages.
              </p>

              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
                <select
                  className="chat-input"
                  value={targetLang}
                  onChange={(e) => {
                    setTargetLang(e.target.value);
                    handleTranslate(e.target.value);
                  }}
                  style={{ maxWidth: '260px' }}
                >
                  <option value="Kannada">Kannada (ಕನ್ನಡ)</option>
                  <option value="Hindi">Hindi (हिंदी)</option>
                  <option value="Telugu">Telugu (తెలుగు)</option>
                  <option value="Tamil">Tamil (தமிழ்)</option>
                  <option value="Spanish">Spanish (Español)</option>
                  <option value="French">French (Français)</option>
                  <option value="German">German (Deutsch)</option>
                  <option value="Japanese">Japanese (日本語)</option>
                  <option value="Chinese">Chinese (中文)</option>
                  <option value="Arabic">Arabic (العربية)</option>
                </select>
                <button
                  className="btn-primary"
                  onClick={() => handleTranslate()}
                  disabled={translating}
                  style={{ padding: '0.7rem 1.4rem', fontSize: '0.92rem' }}
                >
                  <Globe size={18} />
                  <span>{translating ? 'Translating Document...' : `Translate to ${targetLang}`}</span>
                </button>
              </div>

              {translating ? (
                <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                  <div className="spinner" style={{ margin: '0 auto 0.75rem auto', borderTopColor: 'var(--primary)' }} />
                  Translating document into {targetLang}...
                </div>
              ) : translatedText ? (
                <textarea
                  readOnly
                  style={{
                    width: '100%',
                    height: '380px',
                    background: '#f8fafc',
                    border: '1px solid var(--border-color)',
                    borderRadius: '12px',
                    padding: '1.15rem',
                    color: 'var(--text-main)',
                    fontSize: '1rem',
                    lineHeight: '1.7',
                    resize: 'none'
                  }}
                  value={translatedText}
                />
              ) : (
                <div style={{ textAlign: 'center', padding: '2.5rem', background: '#f8fafc', borderRadius: '12px', border: '1px solid var(--border-color)', color: 'var(--text-muted)' }}>
                  Select a target language above and click <strong>Translate</strong> to render translation.
                </div>
              )}
            </div>
          )}

          {activeTab === 'risk' && data.risk_analysis && (
            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.5rem', color: 'var(--primary)' }}>
                Document Risk Level & Sentiment Analysis
              </h3>
              
              <div style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: '14px', border: '1px solid var(--border-color)', marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <span style={{ fontWeight: 700, fontSize: '1rem' }}>
                    Risk Index: {data.risk_analysis.risk_score}/100 ({data.risk_analysis.risk_label})
                  </span>
                  <span className="meta-badge" style={{
                    background: data.risk_analysis.risk_score > 60 ? '#fef2f2' : '#f0fdf4',
                    color: data.risk_analysis.risk_score > 60 ? '#ef4444' : '#059669'
                  }}>
                    {data.risk_analysis.sentiment}
                  </span>
                </div>

                <div style={{ width: '100%', height: '10px', background: '#e2e8f0', borderRadius: '6px', overflow: 'hidden', marginBottom: '1rem' }}>
                  <div style={{
                    width: `${data.risk_analysis.risk_score}%`,
                    height: '100%',
                    background: data.risk_analysis.risk_score > 60 
                      ? 'linear-gradient(90deg, #f59e0b, #ef4444)' 
                      : 'linear-gradient(90deg, #10b981, #059669)',
                    transition: 'width 0.5s ease'
                  }} />
                </div>

                <h4 style={{ fontWeight: 700, marginBottom: '0.5rem', fontSize: '0.95rem' }}>Observed Risk Factors & Clauses:</h4>
                <ul style={{ paddingLeft: '1.25rem', lineHeight: '1.6' }}>
                  {data.risk_analysis.flags.map((flag, idx) => (
                    <li key={idx} style={{ marginBottom: '0.35rem' }}>{flag}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {activeTab === 'audio' && (
            <div style={{ textAlign: 'center', padding: '2rem 1rem' }}>
              <div style={{
                width: '80px',
                height: '80px',
                borderRadius: '50%',
                background: 'var(--primary-light)',
                color: 'var(--primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1.5rem auto'
              }}>
                {isPlayingAudio ? <VolumeX size={36} /> : <Volume2 size={36} />}
              </div>
              <h3 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '0.5rem' }}>
                AI Voice Summary Readout
              </h3>
              <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', maxWidth: '500px', margin: '0 auto 1.5rem auto' }}>
                Listen to the AI audio summary of your document read aloud in natural speech.
              </p>
              <button
                className="btn-primary"
                onClick={handleToggleAudio}
                style={{ padding: '0.85rem 2.25rem' }}
              >
                {isPlayingAudio ? (
                  <>
                    <VolumeX size={20} /> Pause Audio
                  </>
                ) : (
                  <>
                    <Volume2 size={20} /> Play Voice Summary
                  </>
                )}
              </button>
            </div>
          )}

          {activeTab === 'tables' && (
            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem' }}>
                Parsed Tables ({data.extracted_tables.length})
              </h3>
              {data.extracted_tables.length === 0 ? (
                <p style={{ color: 'var(--text-muted)' }}>No explicit grid tables detected in document.</p>
              ) : (
                data.extracted_tables.map((t, idx) => (
                  <div key={idx} style={{ marginBottom: '2rem' }}>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '0.5rem', color: 'var(--accent-cyan)' }}>
                      Page {t.page} - Table #{t.table_index}
                    </div>
                    <div className="custom-table-wrapper">
                      <table className="custom-table">
                        <thead>
                          <tr>
                            {t.headers.map((h, hIdx) => (
                              <th key={hIdx}>{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {t.rows.map((row, rIdx) => (
                            <tr key={rIdx}>
                              {row.map((cell, cIdx) => (
                                <td key={cIdx}>{cell}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'keyinfo' && (
            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.5rem' }}>
                Extracted Key Information
              </h3>
              <div style={{ display: 'grid', gap: '1.25rem' }}>
                <div style={{ background: '#f8fafc', padding: '1.25rem', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                  <div style={{ fontWeight: 700, color: 'var(--accent-cyan)', marginBottom: '0.35rem' }}>Document Purpose</div>
                  <div>{data.key_information.document_purpose}</div>
                </div>

                <div style={{ background: '#f8fafc', padding: '1.25rem', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                  <div style={{ fontWeight: 700, color: 'var(--primary)', marginBottom: '0.5rem' }}>Entities & Names</div>
                  <ul style={{ paddingLeft: '1.25rem', lineHeight: '1.6' }}>
                    {data.key_information.entities.map((item, i) => <li key={i}>{item}</li>)}
                  </ul>
                </div>

                <div style={{ background: '#f8fafc', padding: '1.25rem', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                  <div style={{ fontWeight: 700, color: 'var(--accent-purple)', marginBottom: '0.5rem' }}>Key Metrics & Figures</div>
                  <ul style={{ paddingLeft: '1.25rem', lineHeight: '1.6' }}>
                    {data.key_information.key_metrics.map((item, i) => <li key={i}>{item}</li>)}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'insights' && (
            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.25rem' }}>
                Document Analytics & Strategic Insights
              </h3>
              <div style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: '12px', lineHeight: '1.7', whiteSpace: 'pre-wrap', border: '1px solid var(--border-color)' }}>
                {data.insights.insights}
              </div>
            </div>
          )}

          {activeTab === 'text' && (
            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem' }}>
                Extracted Text & OCR Content
              </h3>
              <textarea
                readOnly
                style={{
                  width: '100%',
                  height: '350px',
                  background: '#f8fafc',
                  border: '1px solid var(--border-color)',
                  borderRadius: '10px',
                  padding: '1rem',
                  color: 'var(--text-main)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.85rem',
                  resize: 'none'
                }}
                value={data.extracted_text}
              />
            </div>
          )}

          {activeTab === 'chat' && (
            <ChatModal documentText={data.extracted_text} />
          )}
        </div>
      </div>
    </div>
  );
};
