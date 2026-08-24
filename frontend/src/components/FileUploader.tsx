import React, { useRef, useState, useEffect } from 'react';
import { UploadCloud, File, Trash2, Code, Eye, Camera, Lock, Stamp, RotateCw, Trash, PlusCircle, ArrowUp, ArrowDown, Check, XCircle, PenTool, FolderArchive, Globe, EyeOff } from 'lucide-react';
import { ToolType } from '../types';
import { DocumentPreviewModal } from './DocumentPreviewModal';
import { WebcamModal } from './WebcamModal';
import { fetchPdfPagesInfo } from '../services/api';

interface FileUploaderProps {
  tool: ToolType;
  selectedFiles: File[];
  setSelectedFiles: (files: File[]) => void;
  htmlContent: string;
  setHtmlContent: (content: string) => void;
  watermarkText: string;
  setWatermarkText: (text: string) => void;
  passwordText: string;
  setPasswordText: (text: string) => void;
  rotateAngle: number;
  setRotateAngle: (angle: number) => void;
  pagesToRemove: string;
  setPagesToRemove: (pages: string) => void;
  insertAtPage: number;
  setInsertAtPage: (page: number) => void;
  signatureText?: string;
  setSignatureText?: (text: string) => void;
  signaturePosition?: string;
  setSignaturePosition?: (pos: string) => void;
  webUrl?: string;
  setWebUrl?: (url: string) => void;
}

export const FileUploader: React.FC<FileUploaderProps> = ({
  tool,
  selectedFiles,
  setSelectedFiles,
  htmlContent,
  setHtmlContent,
  watermarkText,
  setWatermarkText,
  passwordText,
  setPasswordText,
  rotateAngle,
  setRotateAngle,
  pagesToRemove,
  setPagesToRemove,
  insertAtPage,
  setInsertAtPage,
  signatureText = 'Signed by John Doe',
  setSignatureText,
  signaturePosition = 'bottom_right',
  setSignaturePosition,
  webUrl = 'https://wikipedia.org',
  setWebUrl
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [previewFile, setPreviewFile] = useState<File | null>(null);
  const [isWebcamOpen, setIsWebcamOpen] = useState(false);

  const [pdfPages, setPdfPages] = useState<Array<{ page: number; thumbnail: string }>>([]);
  const [selectedPagesToRemove, setSelectedPagesToRemove] = useState<number[]>([]);
  const [loadingPages, setLoadingPages] = useState(false);

  const isMultiFile = tool === 'jpg-to-pdf' || tool === 'png-to-pdf' || tool === 'image-scanner' || tool === 'pdf-merge' || tool === 'ai-compare' || tool === 'pdf-add-pages';
  const isHtml = tool === 'html-to-pdf';
  const isUrl = tool === 'url-to-pdf';
  const showCameraBtn = tool === 'jpg-to-pdf' || tool === 'png-to-pdf' || tool === 'image-scanner' || tool === 'ai-suite';

  useEffect(() => {
    if (tool === 'pdf-remove-pages' && selectedFiles.length > 0) {
      setLoadingPages(true);
      fetchPdfPagesInfo(selectedFiles[0])
        .then(info => {
          setPdfPages(info.pages);
          setSelectedPagesToRemove([]);
          setPagesToRemove('');
        })
        .catch(err => console.error('Pages info error:', err))
        .finally(() => setLoadingPages(false));
    } else {
      setPdfPages([]);
      setSelectedPagesToRemove([]);
    }
  }, [tool, selectedFiles]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const filesArray = Array.from(e.target.files);
      if (isMultiFile) {
        setSelectedFiles([...selectedFiles, ...filesArray]);
      } else {
        setSelectedFiles([filesArray[0]]);
      }
    }
  };

  const handleCameraCapture = (file: File) => {
    if (isMultiFile) {
      setSelectedFiles([...selectedFiles, file]);
    } else {
      setSelectedFiles([file]);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const filesArray = Array.from(e.dataTransfer.files);
      if (isMultiFile) {
        setSelectedFiles([...selectedFiles, ...filesArray]);
      } else {
        setSelectedFiles([filesArray[0]]);
      }
    }
  };

  const removeFile = (index: number) => {
    setSelectedFiles(selectedFiles.filter((_, i) => i !== index));
  };

  const clearAllFiles = () => {
    setSelectedFiles([]);
    setPdfPages([]);
    setSelectedPagesToRemove([]);
    setPagesToRemove('');
  };

  const moveFileOrder = (index: number, direction: 'up' | 'down') => {
    const newFiles = [...selectedFiles];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= newFiles.length) return;
    const temp = newFiles[index];
    newFiles[index] = newFiles[targetIdx];
    newFiles[targetIdx] = temp;
    setSelectedFiles(newFiles);
  };

  const togglePageToRemove = (pageNum: number) => {
    let updated: number[];
    if (selectedPagesToRemove.includes(pageNum)) {
      updated = selectedPagesToRemove.filter(p => p !== pageNum);
    } else {
      updated = [...selectedPagesToRemove, pageNum].sort((a, b) => a - b);
    }
    setSelectedPagesToRemove(updated);
    setPagesToRemove(updated.join(', '));
  };

  if (isUrl) {
    return (
      <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem', fontWeight: 700 }}>
          <Globe size={20} color="var(--primary)" />
          <span>Live Website URL Archiver</span>
        </div>
        <input
          type="url"
          className="chat-input"
          value={webUrl}
          onChange={(e) => setWebUrl && setWebUrl(e.target.value)}
          placeholder="https://example.com"
          style={{ width: '100%', padding: '0.85rem' }}
        />
        <div style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginTop: '0.5rem' }}>
          Enter any valid HTTP/HTTPS website URL to fetch and convert into PDF.
        </div>
      </div>
    );
  }

  if (isHtml) {
    return (
      <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem', fontWeight: 700 }}>
          <Code size={20} color="var(--primary)" />
          <span>HTML Source Code Input</span>
        </div>
        <textarea
          style={{
            width: '100%',
            height: '180px',
            background: '#f8fafc',
            border: '1px solid var(--border-color)',
            borderRadius: '10px',
            padding: '1rem',
            color: 'var(--text-main)',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.9rem',
            resize: 'vertical'
          }}
          value={htmlContent}
          onChange={(e) => setHtmlContent(e.target.value)}
          placeholder="<h1>Heading</h1><p>Enter raw HTML content here...</p>"
        />
      </div>
    );
  }

  return (
    <div style={{ marginBottom: '2rem' }}>
      <div
        className={`uploader-box ${isDragOver ? 'drag-over' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          multiple={isMultiFile}
          style={{ display: 'none' }}
        />
        
        <div className="upload-icon">
          <UploadCloud size={32} />
        </div>
        <div className="upload-title">
          {tool === 'batch-zip-converter'
            ? 'Drop .ZIP folder containing 50+ files to convert all at once'
            : tool === 'image-scanner'
            ? 'Drop camera photos to apply CamScanner B&W filter'
            : tool === 'pdf-redact'
            ? 'Drop PDF document to automatically redact PII (emails & phones)'
            : tool === 'pdf-signature'
            ? 'Drop PDF document to stamp Digital Signature'
            : tool === 'pdf-add-pages'
            ? 'Select Target PDF (1st file) and Insertion PDF (2nd file)' 
            : tool === 'pdf-merge'
            ? 'Drop multiple PDFs to combine & order them'
            : tool === 'ai-compare' 
            ? 'Drop 2 documents to compare side-by-side' 
            : isMultiFile 
            ? 'Drop files here or click to select multiple files' 
            : 'Drop file here or click to browse'}
        </div>
        <div className="upload-subtitle">
          Supports PDF, Word, Excel, PowerPoint, ZIP Archives, and Images up to 50MB
        </div>

        {showCameraBtn && (
          <div style={{ marginTop: '1.25rem' }} onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="nav-tab"
              style={{ display: 'inline-flex', background: 'white', border: '1px solid var(--border-color)', padding: '0.6rem 1.25rem' }}
              onClick={() => setIsWebcamOpen(true)}
            >
              <Camera size={16} color="var(--primary)" />
              <span>Take Photo with Camera</span>
            </button>
          </div>
        )}
      </div>

      {/* Signature Options */}
      {tool === 'pdf-signature' && (
        <div className="glass-panel" style={{ padding: '1.25rem', marginBottom: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ fontWeight: 700, color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <PenTool size={18} /> Digital Signature Stamp Settings
          </div>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: '220px' }}>
              <label style={{ fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.35rem', display: 'block' }}>Signature Name / Title</label>
              <input
                type="text"
                className="chat-input"
                value={signatureText}
                onChange={(e) => setSignatureText && setSignatureText(e.target.value)}
                placeholder="e.g. Signed by John Doe, MD"
                style={{ width: '100%' }}
              />
            </div>
            <div style={{ width: '180px' }}>
              <label style={{ fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.35rem', display: 'block' }}>Stamp Position</label>
              <select
                className="chat-input"
                value={signaturePosition}
                onChange={(e) => setSignaturePosition && setSignaturePosition(e.target.value)}
                style={{ width: '100%' }}
              >
                <option value="bottom_right">Bottom Right</option>
                <option value="bottom_left">Bottom Left</option>
                <option value="top_right">Top Right</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Reordering List for PDF Merge */}
      {tool === 'pdf-merge' && selectedFiles.length > 0 && (
        <div className="glass-panel" style={{ padding: '1.25rem', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <div style={{ fontWeight: 700, color: 'var(--primary)' }}>
              Reorder Merge Sequence (Top = First PDF, Bottom = Last PDF)
            </div>
            <button
              onClick={clearAllFiles}
              style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#ef4444', fontSize: '0.85rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.35rem' }}
            >
              <XCircle size={14} /> Clear Selection
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {selectedFiles.map((file, idx) => (
              <div key={idx} className="file-pill" style={{ justifyContent: 'space-between', width: '100%' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <span className="meta-badge" style={{ background: 'var(--primary-light)', color: 'var(--primary)' }}>
                    #{idx + 1}
                  </span>
                  <span>{file.name} ({(file.size / 1024).toFixed(1)} KB)</span>
                </div>
                <div style={{ display: 'flex', gap: '0.35rem', alignItems: 'center' }}>
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveFileOrder(idx, 'up')}
                    style={{ border: 'none', background: 'none', cursor: idx === 0 ? 'not-allowed' : 'pointer', opacity: idx === 0 ? 0.3 : 1 }}
                  >
                    <ArrowUp size={16} />
                  </button>
                  <button
                    type="button"
                    disabled={idx === selectedFiles.length - 1}
                    onClick={() => moveFileOrder(idx, 'down')}
                    style={{ border: 'none', background: 'none', cursor: idx === selectedFiles.length - 1 ? 'not-allowed' : 'pointer', opacity: idx === selectedFiles.length - 1 ? 0.3 : 1 }}
                  >
                    <ArrowDown size={16} />
                  </button>
                  <Trash2
                    size={14}
                    style={{ cursor: 'pointer', opacity: 0.7, color: '#ef4444', marginLeft: '0.5rem' }}
                    onClick={() => removeFile(idx)}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Interactive Page Selection Grid for Remove Pages */}
      {tool === 'pdf-remove-pages' && selectedFiles.length > 0 && (
        <div className="glass-panel" style={{ padding: '1.25rem', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <div style={{ fontWeight: 700, color: '#ef4444', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Trash size={18} />
              <span>Click Pages Below to Mark for Removal:</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              {selectedPagesToRemove.length > 0 && (
                <span className="meta-badge" style={{ background: '#fef2f2', color: '#991b1b', border: '1px solid #fca5a5' }}>
                  {selectedPagesToRemove.length} Page(s) Selected for Deletion ({selectedPagesToRemove.join(', ')})
                </span>
              )}
              <button
                onClick={clearAllFiles}
                style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#ef4444', fontSize: '0.85rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.35rem' }}
              >
                <XCircle size={14} /> Clear Selection
              </button>
            </div>
          </div>

          {loadingPages ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
              <div className="spinner" style={{ margin: '0 auto 0.5rem auto', borderTopColor: 'var(--primary)' }} />
              Rendering PDF page thumbnails...
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: '1rem' }}>
              {pdfPages.map((p) => {
                const isSelected = selectedPagesToRemove.includes(p.page);
                return (
                  <div
                    key={p.page}
                    onClick={() => togglePageToRemove(p.page)}
                    style={{
                      border: isSelected ? '2px solid #ef4444' : '1px solid var(--border-color)',
                      borderRadius: '10px',
                      padding: '0.5rem',
                      textAlign: 'center',
                      cursor: 'pointer',
                      background: isSelected ? '#fef2f2' : 'white',
                      boxShadow: isSelected ? '0 4px 12px rgba(239, 68, 68, 0.2)' : 'none',
                      position: 'relative',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    {isSelected && (
                      <div style={{
                        position: 'absolute',
                        top: '4px',
                        right: '4px',
                        background: '#ef4444',
                        color: 'white',
                        borderRadius: '50%',
                        width: '20px',
                        height: '20px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        <Check size={12} />
                      </div>
                    )}
                    <img
                      src={p.thumbnail}
                      alt={`Page ${p.page}`}
                      style={{ width: '100%', height: '120px', objectFit: 'cover', borderRadius: '6px', marginBottom: '0.35rem' }}
                    />
                    <div style={{ fontSize: '0.8rem', fontWeight: 700, color: isSelected ? '#991b1b' : 'var(--text-main)' }}>
                      Page {p.page}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div style={{ marginTop: '1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Or type page numbers manually:</span>
            <input
              type="text"
              className="chat-input"
              value={pagesToRemove}
              onChange={(e) => {
                setPagesToRemove(e.target.value);
                const numbers = e.target.value.split(',').map(n => parseInt(n.trim())).filter(n => !isNaN(n));
                setSelectedPagesToRemove(numbers);
              }}
              placeholder="e.g. 1, 3, 5"
              style={{ maxWidth: '200px' }}
            />
          </div>
        </div>
      )}

      {/* Extra Tool Options */}
      {tool === 'pdf-add-pages' && (
        <div className="glass-panel" style={{ padding: '1rem 1.25rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <PlusCircle size={20} color="var(--primary)" />
          <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>Insert At Page Position:</span>
          <input
            type="number"
            min={1}
            className="chat-input"
            value={insertAtPage}
            onChange={(e) => setInsertAtPage(Number(e.target.value))}
            placeholder="e.g. 1 (at beginning)"
            style={{ maxWidth: '200px' }}
          />
        </div>
      )}

      {tool === 'pdf-watermark' && (
        <div className="glass-panel" style={{ padding: '1rem 1.25rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Stamp size={20} color="var(--primary)" />
          <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>Watermark Text:</span>
          <input
            type="text"
            className="chat-input"
            value={watermarkText}
            onChange={(e) => setWatermarkText(e.target.value)}
            placeholder="e.g. CONFIDENTIAL"
            style={{ maxWidth: '300px' }}
          />
        </div>
      )}

      {tool === 'pdf-protect' && (
        <div className="glass-panel" style={{ padding: '1rem 1.25rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Lock size={20} color="var(--primary)" />
          <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>Encrypt Password:</span>
          <input
            type="password"
            className="chat-input"
            value={passwordText}
            onChange={(e) => setPasswordText(e.target.value)}
            placeholder="Set PDF Password"
            style={{ maxWidth: '300px' }}
          />
        </div>
      )}

      {tool === 'pdf-rotate' && (
        <div className="glass-panel" style={{ padding: '1rem 1.25rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <RotateCw size={20} color="var(--primary)" />
          <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>Rotation Angle:</span>
          <select
            className="chat-input"
            value={rotateAngle}
            onChange={(e) => setRotateAngle(Number(e.target.value))}
            style={{ maxWidth: '200px' }}
          >
            <option value={90}>90° Clockwise</option>
            <option value={180}>180° Flip</option>
            <option value={270}>270° Counter-Clockwise</option>
          </select>
        </div>
      )}

      {tool !== 'pdf-merge' && selectedFiles.length > 0 && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '0.5rem' }}>
            <button
              onClick={clearAllFiles}
              style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#ef4444', fontSize: '0.85rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.35rem' }}
            >
              <XCircle size={14} /> Clear Selected Document(s)
            </button>
          </div>
          <div className="selected-files-list" style={{ marginTop: 0 }}>
            {selectedFiles.map((file, idx) => (
              <div key={idx} className="file-pill">
                <File size={16} color="var(--primary)" />
                <span>{file.name} ({(file.size / 1024).toFixed(1)} KB)</span>
                <Eye
                  size={16}
                  style={{ cursor: 'pointer', opacity: 0.8, color: 'var(--accent-cyan)' }}
                  onClick={() => setPreviewFile(file)}
                />
                <Trash2
                  size={14}
                  style={{ cursor: 'pointer', opacity: 0.7, color: '#ef4444' }}
                  onClick={(e) => { e.stopPropagation(); removeFile(idx); }}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      <DocumentPreviewModal
        isOpen={Boolean(previewFile)}
        onClose={() => setPreviewFile(null)}
        file={previewFile}
      />

      <WebcamModal
        isOpen={isWebcamOpen}
        onClose={() => setIsWebcamOpen(false)}
        onCapture={handleCameraCapture}
      />
    </div>
  );
};
