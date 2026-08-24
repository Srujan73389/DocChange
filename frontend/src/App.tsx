import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { ConversionGrid } from './components/ConversionGrid';
import { FileUploader } from './components/FileUploader';
import { AIHub } from './components/AIHub';
import { AuthModal } from './components/AuthModal';
import { HistoryModal } from './components/HistoryModal';
import { Footer } from './components/Footer';
import { ToolType, AIProcessResponse, DocumentDiffResponse } from './types';
import { convertDocument, processAIDocument, compareDocuments, getDocumentHistory, saveDocumentHistory, clearDocumentHistory, HistoryItemData } from './services/api';
import { Download, Sparkles, AlertCircle, CheckCircle2 } from 'lucide-react';

export const App: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<'to-pdf' | 'from-pdf' | 'pdf-tools' | 'ai-hub'>('to-pdf');
  const [selectedTool, setSelectedTool] = useState<ToolType>('jpg-to-pdf');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [htmlContent, setHtmlContent] = useState('<h1>Invoice Statement</h1><p>Customer: John Doe</p><p>Total: $450.00</p>');
  const [webUrl, setWebUrl] = useState<string>('https://wikipedia.org');

  const [watermarkText, setWatermarkText] = useState('CONFIDENTIAL');
  const [passwordText, setPasswordText] = useState('123456');
  const [rotateAngle, setRotateAngle] = useState<number>(90);
  const [pagesToRemove, setPagesToRemove] = useState<string>('1');
  const [insertAtPage, setInsertAtPage] = useState<number>(1);
  const [signatureText, setSignatureText] = useState<string>('Signed by John Doe');
  const [signaturePosition, setSignaturePosition] = useState<string>('bottom_right');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [downloadFilename, setDownloadFilename] = useState<string>('converted_file.pdf');

  const [aiResult, setAiResult] = useState<AIProcessResponse | null>(null);
  const [diffResult, setDiffResult] = useState<DocumentDiffResponse | null>(null);

  // User Accounts & History State
  const [currentUser, setCurrentUser] = useState<{ name: string; email: string; avatar: string } | null>({
    name: 'John Developer',
    email: 'john.dev@google.com',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=John'
  });
  const [historyItems, setHistoryItems] = useState<HistoryItemData[]>([]);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  useEffect(() => {
    getDocumentHistory().then(data => setHistoryItems(data));
  }, []);

  const recordHistory = (filename: string, tool: string, size: string, downloadName: string) => {
    const newItem: HistoryItemData = {
      id: String(Date.now()),
      filename,
      tool,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      size,
      download_filename: downloadName
    };
    saveDocumentHistory(newItem).then(() => {
      setHistoryItems(prev => [newItem, ...prev]);
    });
  };

  const handleClearHistory = () => {
    clearDocumentHistory().then(() => setHistoryItems([]));
  };

  const handleCategorySwitch = (cat: 'to-pdf' | 'from-pdf' | 'pdf-tools' | 'ai-hub') => {
    setActiveCategory(cat);
    setErrorMsg(null);
    setDownloadUrl(null);
    setAiResult(null);
    setDiffResult(null);
    setSelectedFiles([]);
    if (cat === 'to-pdf') setSelectedTool('jpg-to-pdf');
    if (cat === 'from-pdf') setSelectedTool('pdf-to-jpg');
    if (cat === 'pdf-tools') setSelectedTool('pdf-signature');
    if (cat === 'ai-hub') setSelectedTool('ai-suite');
  };

  const handleSelectTool = (tool: ToolType) => {
    setSelectedTool(tool);
    setDownloadUrl(null);
    setErrorMsg(null);
    setAiResult(null);
    setDiffResult(null);
    setSelectedFiles([]);
  };

  const handleExecute = async () => {
    setErrorMsg(null);
    setDownloadUrl(null);

    if (activeCategory !== 'ai-hub' && selectedTool !== 'html-to-pdf' && selectedTool !== 'url-to-pdf' && selectedFiles.length === 0) {
      setErrorMsg('Please select at least one document or image file to proceed.');
      return;
    }

    if (selectedTool === 'pdf-add-pages' && selectedFiles.length < 2) {
      setErrorMsg('Please select target PDF (1st file) and insertion PDF (2nd file).');
      return;
    }

    if (selectedTool === 'ai-compare') {
      if (selectedFiles.length < 2) {
        setErrorMsg('Please select 2 documents to run AI side-by-side comparison.');
        return;
      }
      setLoading(true);
      try {
        const diff = await compareDocuments(selectedFiles[0], selectedFiles[1]);
        setDiffResult(diff);
        setAiResult(null);
        recordHistory(
          `${selectedFiles[0].name} vs ${selectedFiles[1].name}`,
          'AI Compare',
          `${(selectedFiles[0].size / 1024).toFixed(1)} KB`,
          'comparison_results'
        );
      } catch (err: any) {
        setErrorMsg(err.message || 'Document comparison failed.');
      } finally {
        setLoading(false);
      }
      return;
    }

    if (activeCategory === 'ai-hub') {
      if (selectedFiles.length === 0) {
        setErrorMsg('Please upload a document to run AI analysis.');
        return;
      }
      setLoading(true);
      try {
        const result = await processAIDocument(selectedFiles[0]);
        setAiResult(result);
        setDiffResult(null);
        recordHistory(
          selectedFiles[0].name,
          `AI Suite (${result.document_type})`,
          `${(selectedFiles[0].size / 1024).toFixed(1)} KB`,
          `AI_Report_${selectedFiles[0].name}`
        );
      } catch (err: any) {
        setErrorMsg(err.message || 'AI document processing failed.');
      } finally {
        setLoading(false);
      }
      return;
    }

    // Conversion & PDF Tool Execution
    setLoading(true);
    try {
      const blob = await convertDocument(
        selectedTool, 
        selectedFiles, 
        htmlContent,
        { watermarkText, password: passwordText, rotateAngle, pagesToRemove, insertAtPage, signatureText, signaturePosition, webUrl }
      );
      const url = window.URL.createObjectURL(blob);
      setDownloadUrl(url);

      let filename = 'converted_document.pdf';
      if (selectedTool === 'pdf-to-jpg' || selectedTool === 'pdf-split') filename = 'extracted_files.zip';
      if (selectedTool === 'pdf-to-word') filename = 'converted_document.docx';
      if (selectedTool === 'pdf-to-excel') filename = 'converted_sheets.xlsx';
      if (selectedTool === 'pdf-to-ppt') filename = 'converted_slides.pptx';
      if (selectedTool === 'pdf-remove-pages') filename = 'pdf_pages_removed.pdf';
      if (selectedTool === 'pdf-add-pages') filename = 'pdf_pages_added.pdf';
      if (selectedTool === 'pdf-signature') filename = 'pdf_digitally_signed.pdf';
      if (selectedTool === 'pdf-redact') filename = 'pdf_pii_redacted.pdf';
      if (selectedTool === 'image-scanner') filename = 'scanned_camscanner.pdf';
      if (selectedTool === 'url-to-pdf') filename = 'webpage_archive.pdf';
      if (selectedTool === 'batch-zip-converter') filename = 'batch_converted_folder.pdf';

      setDownloadFilename(filename);

      const srcName = selectedFiles.length > 0 ? selectedFiles[0].name : selectedTool === 'url-to-pdf' ? webUrl : 'HTML Document';
      const srcSize = selectedFiles.length > 0 ? `${(selectedFiles[0].size / 1024).toFixed(1)} KB` : 'Web';
      recordHistory(srcName, selectedTool, srcSize, filename);
    } catch (err: any) {
      setErrorMsg(err.message || 'File processing failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      <Navbar
        activeCategory={activeCategory}
        setActiveCategory={handleCategorySwitch}
        currentUser={currentUser}
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenHistory={() => setIsHistoryOpen(true)}
        historyCount={historyItems.length}
      />

      <div style={{ textAlign: 'center' }}>
        <div className="hero-badge">
          <Sparkles size={14} /> Comprehensive Document & AI Processing Engine
        </div>
        <h1 className="hero-title">
          {activeCategory === 'to-pdf' && 'Convert Any Document To PDF'}
          {activeCategory === 'from-pdf' && 'Convert PDF To Editable Formats'}
          {activeCategory === 'pdf-tools' && 'Enterprise PDF Utilities & Page Tools'}
          {activeCategory === 'ai-hub' && 'AI Document Intelligence, Translation & Comparison'}
        </h1>
        <p className="hero-subtitle">
          {activeCategory === 'to-pdf' && 'High precision conversion engine supporting Images, Word, Excel, PowerPoint, Web URLs, Batch ZIPs, and HTML.'}
          {activeCategory === 'from-pdf' && 'Extract editable Word docs, Excel spreadsheets, PowerPoint decks, high-DPI JPG images, or ISO PDF/A.'}
          {activeCategory === 'pdf-tools' && 'Digital Signature Stamp, AI PII Redaction, Remove pages, Insert pages, Merge, Split, Compress, Rotate, or Encrypt.'}
          {activeCategory === 'ai-hub' && 'Automated OCR, 2-Host Podcast, AI Content Detector, Expense Analytics, 30 Quiz Bank, Translation, and Diff Engine.'}
        </p>
      </div>

      <ConversionGrid
        category={activeCategory}
        selectedTool={selectedTool}
        onSelectTool={handleSelectTool}
      />

      <FileUploader
        tool={selectedTool}
        selectedFiles={selectedFiles}
        setSelectedFiles={setSelectedFiles}
        htmlContent={htmlContent}
        setHtmlContent={setHtmlContent}
        watermarkText={watermarkText}
        setWatermarkText={setWatermarkText}
        passwordText={passwordText}
        setPasswordText={setPasswordText}
        rotateAngle={rotateAngle}
        setRotateAngle={setRotateAngle}
        pagesToRemove={pagesToRemove}
        setPagesToRemove={setPagesToRemove}
        insertAtPage={insertAtPage}
        setInsertAtPage={setInsertAtPage}
        signatureText={signatureText}
        setSignatureText={setSignatureText}
        signaturePosition={signaturePosition}
        setSignaturePosition={setSignaturePosition}
        webUrl={webUrl}
        setWebUrl={setWebUrl}
      />

      {errorMsg && (
        <div className="glass-panel" style={{ padding: '1rem 1.25rem', marginBottom: '1.75rem', borderColor: '#fca5a5', background: '#fef2f2', color: '#991b1b', display: 'flex', alignItems: 'center', gap: '0.75rem', borderRadius: '14px' }}>
          <AlertCircle size={20} />
          <span style={{ fontWeight: 600 }}>{errorMsg}</span>
        </div>
      )}

      <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
        <button
          className="btn-primary"
          onClick={handleExecute}
          disabled={loading}
        >
          {loading ? (
            <>
              <div className="spinner" />
              <span>Processing Request...</span>
            </>
          ) : (
            <>
              <Sparkles size={20} />
              <span>
                {activeCategory === 'ai-hub'
                  ? selectedTool === 'ai-compare'
                    ? 'Compare Documents with AI'
                    : 'Analyze Document with AI'
                  : 'Start Processing'}
              </span>
            </>
          )}
        </button>
      </div>

      {downloadUrl && (
        <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center', borderColor: '#6ee7b7', background: '#ecfdf5', marginBottom: '2.5rem', borderRadius: '20px' }}>
          <CheckCircle2 size={36} color="#059669" style={{ margin: '0 auto 0.5rem auto' }} />
          <h3 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: '0.35rem', color: '#065f46' }}>
            Processing Completed Successfully!
          </h3>
          <p style={{ color: '#047857', marginBottom: '1.5rem', fontSize: '0.95rem' }}>
            Your output file <strong>{downloadFilename}</strong> is ready for download.
          </p>
          <a
            href={downloadUrl}
            download={downloadFilename}
            className="btn-primary"
            style={{ background: 'linear-gradient(135deg, #059669 0%, #047857 100%)', textDecoration: 'none' }}
          >
            <Download size={20} />
            <span>Download {downloadFilename}</span>
          </a>
        </div>
      )}

      {activeCategory === 'ai-hub' && (aiResult || diffResult) && (
        <AIHub data={aiResult} diffData={diffResult} />
      )}

      {/* Auth & History Modals */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onLoginSuccess={(user) => setCurrentUser(user)}
      />

      <HistoryModal
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        history={historyItems}
        onClearHistory={handleClearHistory}
      />

      <Footer
        onSelectCategory={handleCategorySwitch}
        onSelectTool={(tool, cat) => {
          handleCategorySwitch(cat);
          handleSelectTool(tool);
        }}
        onOpenAuth={() => setIsAuthOpen(true)}
      />
    </div>
  );
};
