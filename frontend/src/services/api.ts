import { AIProcessResponse, DocumentDiffResponse, ToolType } from '../types';

const API_BASE = 'http://localhost:8000';

export interface HistoryItemData {
  id: string;
  filename: string;
  tool: string;
  timestamp: string;
  size: string;
  download_filename: string;
}

export async function convertDocument(
  tool: ToolType, 
  files: File[], 
  htmlContent?: string,
  extraOption?: { 
    watermarkText?: string; 
    password?: string; 
    rotateAngle?: number;
    pagesToRemove?: string;
    insertAtPage?: number;
    signatureText?: string;
    signaturePosition?: string;
    webUrl?: string;
  }
): Promise<Blob> {
  const formData = new FormData();

  let endpoint = '';
  switch (tool) {
    case 'jpg-to-pdf':
    case 'png-to-pdf':
      endpoint = '/api/convert-to-pdf/images';
      files.forEach(f => formData.append('files', f));
      break;
    case 'image-scanner':
      endpoint = '/api/convert-to-pdf/scanner';
      files.forEach(f => formData.append('files', f));
      break;
    case 'batch-zip-converter':
      endpoint = '/api/convert-to-pdf/batch-zip';
      formData.append('file', files[0]);
      break;
    case 'word-to-pdf':
      endpoint = '/api/convert-to-pdf/word';
      formData.append('file', files[0]);
      break;
    case 'excel-to-pdf':
      endpoint = '/api/convert-to-pdf/excel';
      formData.append('file', files[0]);
      break;
    case 'ppt-to-pdf':
      endpoint = '/api/convert-to-pdf/powerpoint';
      formData.append('file', files[0]);
      break;
    case 'html-to-pdf':
      endpoint = '/api/convert-to-pdf/html';
      formData.append('html_content', htmlContent || '<h1>DocChange</h1><p>Sample HTML document content.</p>');
      break;
    case 'url-to-pdf':
      endpoint = '/api/convert-to-pdf/url';
      formData.append('url', extraOption?.webUrl || 'https://wikipedia.org');
      break;
    case 'pdf-to-jpg':
      endpoint = '/api/convert-from-pdf/to-jpg';
      formData.append('file', files[0]);
      break;
    case 'pdf-to-word':
      endpoint = '/api/convert-from-pdf/to-word';
      formData.append('file', files[0]);
      break;
    case 'pdf-to-excel':
      endpoint = '/api/convert-from-pdf/to-excel';
      formData.append('file', files[0]);
      break;
    case 'pdf-to-ppt':
      endpoint = '/api/convert-from-pdf/to-powerpoint';
      formData.append('file', files[0]);
      break;
    case 'pdf-to-pdfa':
      endpoint = '/api/convert-from-pdf/to-pdfa';
      formData.append('file', files[0]);
      break;
    case 'pdf-signature':
      endpoint = '/api/convert-to-pdf/pdf-tools/signature';
      formData.append('file', files[0]);
      formData.append('signature_text', extraOption?.signatureText || 'Signed by John Doe');
      formData.append('position', extraOption?.signaturePosition || 'bottom_right');
      break;
    case 'pdf-redact':
      endpoint = '/api/convert-to-pdf/pdf-tools/redact';
      formData.append('file', files[0]);
      break;
    case 'pdf-merge':
      endpoint = '/api/convert-to-pdf/pdf-tools/merge';
      files.forEach(f => formData.append('files', f));
      break;
    case 'pdf-split':
      endpoint = '/api/convert-to-pdf/pdf-tools/split';
      formData.append('file', files[0]);
      break;
    case 'pdf-compress':
      endpoint = '/api/convert-to-pdf/pdf-tools/compress';
      formData.append('file', files[0]);
      break;
    case 'pdf-rotate':
      endpoint = '/api/convert-to-pdf/pdf-tools/rotate';
      formData.append('file', files[0]);
      formData.append('angle', String(extraOption?.rotateAngle || 90));
      break;
    case 'pdf-watermark':
      endpoint = '/api/convert-to-pdf/pdf-tools/watermark';
      formData.append('file', files[0]);
      formData.append('watermark_text', extraOption?.watermarkText || 'CONFIDENTIAL');
      break;
    case 'pdf-protect':
      endpoint = '/api/convert-to-pdf/pdf-tools/protect';
      formData.append('file', files[0]);
      formData.append('password', extraOption?.password || '123456');
      break;
    case 'pdf-remove-pages':
      endpoint = '/api/convert-to-pdf/pdf-tools/remove-pages';
      formData.append('file', files[0]);
      formData.append('pages_to_remove', extraOption?.pagesToRemove || '1');
      break;
    case 'pdf-add-pages':
      endpoint = '/api/convert-to-pdf/pdf-tools/add-pages';
      files.forEach(f => formData.append('files', f));
      formData.append('insert_at_page', String(extraOption?.insertAtPage || 1));
      break;
    default:
      throw new Error(`Unsupported tool: ${tool}`);
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Conversion error: ${errText}`);
  }

  return await res.blob();
}

export async function fetchPdfPagesInfo(file: File): Promise<{ total_pages: number; pages: Array<{ page: number; thumbnail: string }> }> {
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch(`${API_BASE}/api/convert-to-pdf/pdf-pages-info`, {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Failed to load page info: ${errText}`);
  }

  return await res.json();
}

export async function processAIDocument(file: File): Promise<AIProcessResponse> {
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch(`${API_BASE}/api/ai/process-document`, {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`AI Processing failed: ${errText}`);
  }

  return await res.json();
}

export async function askAIDocumentQuestion(text: string, question: string): Promise<string> {
  const res = await fetch(`${API_BASE}/api/ai/ask-question`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, question }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Question failed: ${errText}`);
  }

  const data = await res.json();
  return data.answer;
}

export async function translateText(text: string, targetLanguage: string): Promise<string> {
  const res = await fetch(`${API_BASE}/api/ai/translate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, target_language: targetLanguage }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Translation failed: ${errText}`);
  }

  const data = await res.json();
  return data.translated_text;
}

export async function compareDocuments(file1: File, file2: File): Promise<DocumentDiffResponse> {
  const formData = new FormData();
  formData.append('file1', file1);
  formData.append('file2', file2);

  const res = await fetch(`${API_BASE}/api/ai/compare`, {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Document comparison failed: ${errText}`);
  }

  return await res.json();
}

export async function exportAIReport(data: AIProcessResponse): Promise<Blob> {
  const res = await fetch(`${API_BASE}/api/ai/export-report`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      filename: data.filename,
      document_type: data.document_type,
      summary: data.short_summary,
      insights: data.insights.insights,
      key_information: data.key_information
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Report export failed: ${errText}`);
  }

  return await res.blob();
}

// User History APIs
export async function getDocumentHistory(): Promise<HistoryItemData[]> {
  try {
    const res = await fetch(`${API_BASE}/api/history`);
    if (!res.ok) return [];
    return await res.json();
  } catch (e) {
    return [];
  }
}

export async function saveDocumentHistory(item: HistoryItemData): Promise<void> {
  try {
    await fetch(`${API_BASE}/api/history/add`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item),
    });
  } catch (e) {}
}

export async function clearDocumentHistory(): Promise<void> {
  try {
    await fetch(`${API_BASE}/api/history/clear`, { method: 'DELETE' });
  } catch (e) {}
}
