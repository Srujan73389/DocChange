import React, { useState } from 'react';
import { 
  Rocket, 
  Github, 
  Linkedin, 
  Twitter, 
  Instagram, 
  CheckCircle2, 
  MessageSquare, 
  Heart, 
  Mail, 
  Phone, 
  MapPin, 
  ExternalLink,
  X,
  Send,
  Sparkles,
  Shield,
  FileText,
  Briefcase,
  Info,
  Layers,
  Zap,
  Globe
} from 'lucide-react';
import { ToolType } from '../types';

interface FooterProps {
  onOpenAuth?: () => void;
  onOpenHistory?: () => void;
  onSelectCategory?: (category: 'to-pdf' | 'from-pdf' | 'pdf-tools' | 'ai-hub') => void;
  onSelectTool?: (tool: ToolType, category: 'to-pdf' | 'from-pdf' | 'pdf-tools' | 'ai-hub') => void;
}

export const Footer: React.FC<FooterProps> = ({ onSelectCategory, onSelectTool, onOpenAuth }) => {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<Array<{ sender: 'ai' | 'user'; text: string }>>([
    { sender: 'ai', text: 'Hello! I am DocChange AI Assistant. How can I help you with your documents today?' }
  ]);
  const [inputMsg, setInputMsg] = useState('');
  
  // Newsletter subscription state
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  // Modals state
  const [activeInfoModal, setActiveInfoModal] = useState<'contact' | 'about' | 'careers' | 'privacy' | 'terms' | 'acceptable' | null>(null);
  const [contactSubmitted, setContactSubmitted] = useState(false);

  const handleNavigateTool = (tool: ToolType, category: 'to-pdf' | 'from-pdf' | 'pdf-tools' | 'ai-hub') => {
    if (onSelectTool) {
      onSelectTool(tool, category);
    } else if (onSelectCategory) {
      onSelectCategory(category);
    }
    window.scrollTo({ top: 220, behavior: 'smooth' });
  };

  const handleNavigateCategory = (category: 'to-pdf' | 'from-pdf' | 'pdf-tools' | 'ai-hub') => {
    if (onSelectCategory) {
      onSelectCategory(category);
    }
    window.scrollTo({ top: 220, behavior: 'smooth' });
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMsg.trim()) return;

    const userText = inputMsg;
    setChatMessages(prev => [...prev, { sender: 'user', text: userText }]);
    setInputMsg('');

    setTimeout(() => {
      let reply = "DocChange can process PDFs, Word docs, Excel files, Images, URLs, and AI analysis!";
      const lower = userText.toLowerCase();
      if (lower.includes('convert') || lower.includes('pdf')) reply = "You can convert JPG, PNG, Word, Excel, PPT, or URLs to PDF using the 'TO PDF' category above.";
      else if (lower.includes('ai') || lower.includes('summary') || lower.includes('podcast')) reply = "Our AI Hub features automated summarization, 2-Host Podcasts, Quiz Bank generation, and Expense Analytics!";
      else if (lower.includes('sign') || lower.includes('redact')) reply = "Use our PDF Utilities tab to apply Digital Signature Stamps or AI PII Redaction!";

      setChatMessages(prev => [...prev, { sender: 'ai', text: reply }]);
    }, 500);
  };

  const handleSubscribeNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (newsletterEmail.trim()) {
      setNewsletterSubscribed(true);
      setTimeout(() => {
        setNewsletterEmail('');
      }, 4000);
    }
  };

  return (
    <>
      <footer className="sleek-card-footer">
        {/* Top Glow Highlight */}
        <div className="footer-top-glow" />

        <div className="footer-card-inner">
          {/* Main 5-Column Grid */}
          <div className="footer-grid">
            {/* Column 1: Brand & Subscriptions */}
            <div className="footer-brand-col">
              <div className="footer-logo">
                <div className="logo-icon-bg">
                  <Rocket size={22} color="#ffffff" />
                </div>
                <span className="logo-text">DocChange</span>
                <span className="logo-badge">v3.0</span>
              </div>

              <p className="brand-tagline">
                Next-generation document intelligence, conversion suite & AI analytics platform.
              </p>

              {/* Newsletter Subscription Box */}
              <div className="newsletter-box">
                <h5 className="newsletter-title">Subscribe for Product Updates</h5>
                {newsletterSubscribed ? (
                  <div className="newsletter-success">
                    <CheckCircle2 size={16} color="#34d399" />
                    <span>Subscribed successfully! Thank you.</span>
                  </div>
                ) : (
                  <form className="newsletter-form" onSubmit={handleSubscribeNewsletter}>
                    <input 
                      type="email" 
                      placeholder="Enter your email..." 
                      value={newsletterEmail}
                      onChange={(e) => setNewsletterEmail(e.target.value)}
                      required
                    />
                    <button type="submit" title="Subscribe">
                      <Send size={14} />
                    </button>
                  </form>
                )}
              </div>

              {/* Clean Contact Info List */}
              <div className="clean-contact-list">
                <div className="contact-row">
                  <MapPin size={15} className="contact-icon" />
                  <span>Bangalore, Karnataka, India</span>
                </div>
                <div className="contact-row">
                  <Mail size={15} className="contact-icon" />
                  <a href="mailto:gms73389@gmail.com" className="no-wrap-text" style={{ color: '#cbd5e1', textDecoration: 'none' }}>
                    Email: <strong>gms73389@gmail.com</strong>
                  </a>
                </div>
              </div>

              {/* Official Social Links (Clickable) */}
              <div className="social-links-row">
                <a 
                  href="https://github.com/Srujan73389" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="social-btn github"
                  title="GitHub / Srujan73389"
                >
                  <Github size={18} />
                </a>
                <a 
                  href="https://www.linkedin.com/in/srujan-g-m-6b69a2312" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="social-btn linkedin"
                  title="LinkedIn / Srujan G M"
                >
                  <Linkedin size={18} />
                </a>
                <a 
                  href="https://x.com/Srujan_gm17" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="social-btn twitter"
                  title="Twitter X / Srujan_gm17"
                >
                  <Twitter size={18} />
                </a>
                <a 
                  href="https://www.instagram.com/srujan_gm_sruju" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="social-btn instagram"
                  title="Instagram / srujan_gm_sruju"
                >
                  <Instagram size={18} />
                </a>
              </div>
            </div>

            {/* Column 2: Product */}
            <div className="footer-nav-col">
              <h4 className="footer-heading"><Layers size={15} /> Product</h4>
              <ul className="footer-links">
                <li><button onClick={() => handleNavigateCategory('to-pdf')}>Convert To PDF</button></li>
                <li><button onClick={() => handleNavigateCategory('from-pdf')}>Convert From PDF</button></li>
                <li><button onClick={() => handleNavigateCategory('pdf-tools')}>PDF Utilities</button></li>
                <li><button onClick={() => handleNavigateCategory('ai-hub')}>AI Intelligence</button></li>
                <li><button onClick={() => handleNavigateTool('url-to-pdf', 'to-pdf')}>PWA Desktop App</button></li>
                <li>
                  <button className="highlight" onClick={() => setActiveInfoModal('contact')}>
                    Contact Us <ExternalLink size={13} />
                  </button>
                </li>
              </ul>
            </div>

            {/* Column 3: Company */}
            <div className="footer-nav-col">
              <h4 className="footer-heading"><Globe size={15} /> Company</h4>
              <ul className="footer-links">
                <li><button onClick={() => setActiveInfoModal('about')}>About DocChange</button></li>
                <li><button onClick={() => setActiveInfoModal('privacy')}>Privacy Policy</button></li>
                <li><button onClick={() => setActiveInfoModal('terms')}>Terms & Conditions</button></li>
                <li><button onClick={() => setActiveInfoModal('acceptable')}>Acceptable Use Guidelines</button></li>
                <li><a href="https://github.com/Srujan73389" target="_blank" rel="noopener noreferrer">Open Source <ExternalLink size={11} /></a></li>
              </ul>
            </div>

            {/* Column 4: Support */}
            <div className="footer-nav-col">
              <h4 className="footer-heading"><Zap size={15} /> Support</h4>
              <ul className="footer-links">
                <li>
                  <button onClick={() => setIsChatOpen(true)}>
                    <MessageSquare size={14} style={{ display: 'inline', marginRight: 4 }} /> AI Live Assistant
                  </button>
                </li>
                <li><a href="mailto:gms73389@gmail.com"><Mail size={14} style={{ display: 'inline', marginRight: 4 }} /> Email Support</a></li>
                <li><button onClick={() => onOpenAuth?.()}>Account Sign Up</button></li>
                <li><button onClick={() => onOpenAuth?.()}>User Login</button></li>
              </ul>
            </div>

            {/* Column 5: Use Cases */}
            <div className="footer-nav-col">
              <h4 className="footer-heading"><Sparkles size={15} /> Use Cases</h4>
              <ul className="footer-links">
                <li><button onClick={() => handleNavigateTool('jpg-to-pdf', 'to-pdf')}>PDF Conversion & Merge</button></li>
                <li><button onClick={() => handleNavigateTool('ai-suite', 'ai-hub')}>AI Document Intelligence</button></li>
                <li><button onClick={() => handleNavigateTool('image-scanner', 'to-pdf')}>Mobile CamScanner Filter</button></li>
                <li><button onClick={() => handleNavigateTool('pdf-signature', 'pdf-tools')}>Digital Signature Stamp</button></li>
                <li><button onClick={() => handleNavigateTool('pdf-redact', 'pdf-tools')}>AI PII Redaction Engine</button></li>
                <li><button onClick={() => handleNavigateTool('ai-suite', 'ai-hub')}>Expense & Invoice Analytics</button></li>
                <li><button onClick={() => handleNavigateTool('ai-suite', 'ai-hub')}>2-Host AI Podcast</button></li>
              </ul>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="footer-bottom-bar">
            <p className="copyright-text">
              Copyright © {new Date().getFullYear()} <strong>DocChange Labs, Inc.</strong> Built by <a href="https://github.com/Srujan73389" target="_blank" rel="noopener noreferrer" style={{ color: '#818cf8', fontWeight: 700 }}>Srujan G M</a>.
            </p>
            <p className="tagline-text">
              Made with <Heart size={14} color="#ec4899" fill="#ec4899" style={{ display: 'inline', margin: '0 3px', verticalAlign: 'middle' }} /> for Document Intelligence around the world
            </p>
          </div>
        </div>
      </footer>

      {/* Floating AI Assistant Chat Button (Bottom Right) */}
      <button 
        className="floating-chat-trigger"
        onClick={() => setIsChatOpen(!isChatOpen)}
        title="Open AI Assistant"
      >
        <Sparkles size={24} color="#ffffff" />
        <span className="chat-badge-pulse" />
      </button>

      {/* Floating Chat Modal Box */}
      {isChatOpen && (
        <div className="floating-chat-box">
          <div className="chat-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <div className="logo-icon-bg" style={{ width: 32, height: 32, borderRadius: 8 }}>
                <Sparkles size={18} color="#ffffff" />
              </div>
              <div>
                <h4 style={{ margin: 0, fontSize: '0.95rem', color: '#ffffff', fontWeight: 700 }}>DocChange AI Assistant</h4>
                <span style={{ fontSize: '0.75rem', color: '#34d399', fontWeight: 600 }}>🟢 Online & Ready</span>
              </div>
            </div>
            <button className="chat-close-btn" onClick={() => setIsChatOpen(false)}>
              <X size={18} />
            </button>
          </div>

          <div className="chat-body">
            {chatMessages.map((msg, idx) => (
              <div key={idx} className={`chat-bubble ${msg.sender}`}>
                {msg.text}
              </div>
            ))}
          </div>

          <form className="chat-footer-input" onSubmit={handleSendChat}>
            <input
              type="text"
              placeholder="Ask AI about PDF tools or document features..."
              value={inputMsg}
              onChange={(e) => setInputMsg(e.target.value)}
            />
            <button type="submit">
              <Send size={16} />
            </button>
          </form>
        </div>
      )}

      {/* Interactive Info Modals */}
      {activeInfoModal && (
        <div className="modal-overlay" onClick={() => setActiveInfoModal(null)}>
          <div className="modal-card" style={{ maxWidth: 540 }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                {activeInfoModal === 'contact' && <Mail size={22} color="#6366f1" />}
                {activeInfoModal === 'about' && <Info size={22} color="#6366f1" />}
                {activeInfoModal === 'careers' && <Briefcase size={22} color="#ec4899" />}
                {activeInfoModal === 'privacy' && <Shield size={22} color="#10b981" />}
                {activeInfoModal === 'terms' && <FileText size={22} color="#8b5cf6" />}
                {activeInfoModal === 'acceptable' && <Shield size={22} color="#0284c7" />}

                <h3 style={{ margin: 0, fontSize: '1.35rem', fontWeight: 800 }}>
                  {activeInfoModal === 'contact' && 'Contact DocChange Support'}
                  {activeInfoModal === 'about' && 'About DocChange Intelligence'}
                  {activeInfoModal === 'careers' && 'Careers at DocChange Labs'}
                  {activeInfoModal === 'privacy' && 'Privacy & Data Security Policy'}
                  {activeInfoModal === 'terms' && 'Terms & Conditions'}
                  {activeInfoModal === 'acceptable' && 'Acceptable Use Guidelines'}
                </h3>
              </div>

              <button className="chat-close-btn" onClick={() => setActiveInfoModal(null)}>
                <X size={20} />
              </button>
            </div>

            {/* Modal Body Contents */}
            {activeInfoModal === 'contact' && (
              contactSubmitted ? (
                <div style={{ textAlign: 'center', padding: '2rem 1rem' }}>
                  <CheckCircle2 size={48} color="#10b981" style={{ margin: '0 auto 1rem auto' }} />
                  <h4 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.5rem' }}>Message Sent Successfully!</h4>
                  <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>Our team will reach out to you within 24 hours.</p>
                  <button className="btn-primary" style={{ marginTop: '1.5rem', width: '100%' }} onClick={() => { setContactSubmitted(false); setActiveInfoModal(null); }}>
                    Close Window
                  </button>
                </div>
              ) : (
                <form onSubmit={(e) => { e.preventDefault(); setContactSubmitted(true); }}>
                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>Your Name</label>
                    <input type="text" required className="modal-input" placeholder="e.g. Srujan G M" />
                  </div>
                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>Email Address</label>
                    <input type="email" required className="modal-input" placeholder="srujan@example.com" />
                  </div>
                  <div style={{ marginBottom: '1.25rem' }}>
                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>Message or Inquiry</label>
                    <textarea required rows={4} className="modal-input" placeholder="How can our team help you with DocChange?" style={{ resize: 'vertical' }} />
                  </div>
                  <button type="submit" className="btn-primary" style={{ width: '100%' }}>
                    <Send size={18} /> Send Message to Support
                  </button>
                </form>
              )
            )}

            {activeInfoModal === 'about' && (
              <div style={{ fontSize: '0.95rem', color: '#cbd5e1', lineHeight: 1.6 }}>
                <p style={{ marginBottom: '0.85rem' }}>
                  <strong>DocChange</strong> is an enterprise-grade document intelligence platform designed by <strong>Srujan G M</strong>.
                </p>
                <p style={{ marginBottom: '0.85rem' }}>
                  Our platform combines high-precision document conversion (PDF, Word, Excel, PowerPoint, Web URLs, Mobile CamScanner) with advanced AI services (2-Host Audio Podcast generation, AI Content Detector, Multi-Invoice Expense Analytics, and PII Redaction).
                </p>
                <div style={{ background: '#1e293b', padding: '1rem', borderRadius: 12, marginTop: '1rem', border: '1px solid #334155' }}>
                  <strong>⚡ Technology Stack:</strong> React + Vite + TypeScript Frontend, Python FastAPI Backend, PyMuPDF Engine.
                </div>
              </div>
            )}

            {activeInfoModal === 'careers' && (
              <div style={{ fontSize: '0.95rem', color: '#cbd5e1', lineHeight: 1.6 }}>
                <p style={{ marginBottom: '0.85rem' }}>
                  🚀 We are actively hiring AI Engineers, Full-Stack Developers, and UI/UX Designers to expand <strong>DocChange v4.0</strong>!
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '1rem' }}>
                  <div style={{ background: '#1e293b', border: '1px solid #334155', padding: '0.85rem', borderRadius: 10 }}>
                    <strong>Full-Stack AI Engineer (Python / React)</strong>
                    <p style={{ fontSize: '0.82rem', color: '#94a3b8', margin: '0.2rem 0 0 0' }}>Remote • Full Time</p>
                  </div>
                  <div style={{ background: '#1e293b', border: '1px solid #334155', padding: '0.85rem', borderRadius: 10 }}>
                    <strong>PDF Engine & PyMuPDF Specialist</strong>
                    <p style={{ fontSize: '0.82rem', color: '#94a3b8', margin: '0.2rem 0 0 0' }}>Remote • Full Time</p>
                  </div>
                </div>
              </div>
            )}

            {activeInfoModal === 'privacy' && (
              <div style={{ fontSize: '0.92rem', color: '#cbd5e1', lineHeight: 1.6 }}>
                <p style={{ marginBottom: '0.75rem' }}>
                  <strong>🔒 100% Privacy Guarantee:</strong> Your files and documents are processed in isolated memory sessions and are <strong>never sold, shared, or retained</strong> on permanent public storage.
                </p>
                <ul style={{ paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <li>End-to-End SSL Transport Encryption</li>
                  <li>Automatic File Session Purge after processing</li>
                  <li>AI PII Auto-Redaction for sensitive credentials</li>
                </ul>
              </div>
            )}

            {activeInfoModal === 'terms' && (
              <div style={{ fontSize: '0.92rem', color: '#cbd5e1', lineHeight: 1.6 }}>
                <p style={{ marginBottom: '0.75rem' }}>
                  By using <strong>DocChange</strong>, you agree to convert and process files lawfully.
                </p>
                <p>
                  All document tools are provided with high-precision output verification. You retain 100% ownership and copyright over all uploaded and converted files.
                </p>
              </div>
            )}

            {activeInfoModal === 'acceptable' && (
              <div style={{ fontSize: '0.92rem', color: '#cbd5e1', lineHeight: 1.6 }}>
                <p style={{ marginBottom: '0.75rem' }}>
                  DocChange maintains strict security policies against malicious software uploads, unauthorized access attempts, or automated bot scraping.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
