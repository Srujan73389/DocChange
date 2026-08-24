import React from 'react';
import { 
  FileImage, 
  FileText, 
  FileSpreadsheet, 
  Presentation, 
  Code, 
  Layers, 
  Scissors, 
  Minimize2, 
  RotateCw, 
  Stamp, 
  Lock, 
  FileCheck,
  Sparkles,
  GitCompare,
  Trash,
  PlusCircle,
  PenTool,
  Camera,
  FolderArchive,
  Globe,
  EyeOff
} from 'lucide-react';
import { ToolType } from '../types';

interface ConversionGridProps {
  category: 'to-pdf' | 'from-pdf' | 'pdf-tools' | 'ai-hub';
  selectedTool: ToolType;
  onSelectTool: (tool: ToolType) => void;
}

export const ConversionGrid: React.FC<ConversionGridProps> = ({
  category,
  selectedTool,
  onSelectTool,
}) => {
  const tools = {
    'to-pdf': [
      { id: 'jpg-to-pdf', name: 'JPG / Images to PDF', desc: 'Convert JPG, PNG, WEBP images to PDF', icon: FileImage, badge: 'Popular' },
      { id: 'image-scanner', name: 'Mobile Camera Scanner', desc: 'CamScanner B&W shadow-removal filter', icon: Camera, badge: 'Scanner' },
      { id: 'url-to-pdf', name: 'Web Page URL to PDF', desc: 'Convert any live website URL into PDF', icon: Globe, badge: 'URL Archiver' },
      { id: 'word-to-pdf', name: 'Word to PDF', desc: 'Convert .docx / .doc files to PDF', icon: FileText },
      { id: 'excel-to-pdf', name: 'Excel to PDF', desc: 'Convert .xlsx / .xls sheets to PDF', icon: FileSpreadsheet },
      { id: 'ppt-to-pdf', name: 'PowerPoint to PDF', desc: 'Convert .pptx / .ppt slides to PDF', icon: Presentation },
      { id: 'html-to-pdf', name: 'HTML Code to PDF', desc: 'Convert raw HTML / Web code to PDF', icon: Code },
      { id: 'batch-zip-converter', name: 'Batch ZIP Folder Converter', desc: 'Convert 50+ files inside ZIP at once', icon: FolderArchive, badge: 'Batch' },
    ],
    'from-pdf': [
      { id: 'pdf-to-jpg', name: 'PDF to High-DPI JPG', desc: 'Extract pages as crisp image files', icon: FileImage },
      { id: 'pdf-to-word', name: 'PDF to Word (.docx)', desc: 'Convert PDF into editable Word doc', icon: FileText, badge: 'High Accuracy' },
      { id: 'pdf-to-excel', name: 'PDF to Excel (.xlsx)', desc: 'Extract tabular data into spreadsheet', icon: FileSpreadsheet },
      { id: 'pdf-to-ppt', name: 'PDF to PowerPoint', desc: 'Convert PDF pages into slide deck', icon: Presentation },
      { id: 'pdf-to-pdfa', name: 'PDF to ISO PDF/A', desc: 'Convert PDF for long-term archiving', icon: FileCheck },
    ],
    'pdf-tools': [
      { id: 'pdf-signature', name: 'Digital Signature Stamp', desc: 'Type/draw signature & stamp PDF pages', icon: PenTool, badge: 'New' },
      { id: 'pdf-redact', name: 'AI PII Redaction Engine', desc: 'Black out emails, phone numbers & SSNs', icon: EyeOff, badge: 'Security' },
      { id: 'pdf-remove-pages', name: 'Remove PDF Pages', desc: 'Select page thumbnails to delete', icon: Trash },
      { id: 'pdf-add-pages', name: 'Add / Insert Pages', desc: 'Insert new pages into existing PDF', icon: PlusCircle },
      { id: 'pdf-merge', name: 'PDF Merge & Reorder', desc: 'Combine & sort multiple PDF files', icon: Layers, badge: 'Interactive' },
      { id: 'pdf-split', name: 'PDF Split', desc: 'Extract every page into individual PDFs', icon: Scissors },
      { id: 'pdf-compress', name: 'PDF Compress', desc: 'Shrink PDF file size for fast sharing', icon: Minimize2 },
      { id: 'pdf-rotate', name: 'PDF Rotate', desc: 'Reorient pages by 90°, 180°, 270°', icon: RotateCw },
      { id: 'pdf-watermark', name: 'PDF Watermark', desc: 'Stamp custom text watermark on pages', icon: Stamp },
      { id: 'pdf-protect', name: 'PDF Password Encrypt', desc: 'Secure PDF with custom password', icon: Lock },
    ],
    'ai-hub': [
      { id: 'ai-suite', name: 'AI Document Intelligence', desc: 'OCR, Summaries, Quiz, Audio & Translation', icon: Sparkles, badge: 'AI Engine' },
      { id: 'ai-compare', name: 'Smart Document Diff', desc: 'Side-by-side content similarity comparison', icon: GitCompare, badge: 'Diff' },
    ]
  };

  const currentTools = tools[category] || [];

  return (
    <div className="tool-grid">
      {currentTools.map((t) => {
        const IconComponent = t.icon;
        const isSelected = selectedTool === t.id;
        return (
          <div
            key={t.id}
            className={`tool-card ${isSelected ? 'selected' : ''}`}
            onClick={() => onSelectTool(t.id as ToolType)}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{
                width: '42px',
                height: '42px',
                borderRadius: '10px',
                background: 'var(--primary-light)',
                color: 'var(--primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <IconComponent size={22} />
              </div>
              {t.badge && (
                <span className="meta-badge" style={{ background: 'var(--primary-light)', color: 'var(--primary)', fontSize: '0.73rem', fontWeight: 700 }}>
                  {t.badge}
                </span>
              )}
            </div>
            <div style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--text-main)', marginTop: '0.4rem' }}>
              {t.name}
            </div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', lineHeight: '1.4' }}>
              {t.desc}
            </div>
          </div>
        );
      })}
    </div>
  );
};
