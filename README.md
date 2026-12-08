# 🚀 DocChange v3.0 — AI Document Intelligence & Conversion Suite

[![React](https://img.shields.io/badge/React-18.x-61DAFB?logo=react)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-009688?logo=fastapi)](https://fastapi.tiangolo.com/)
[![Python](https://img.shields.io/badge/Python-3.10+-3776AB?logo=python)](https://www.python.org/)
[![PyMuPDF](https://img.shields.io/badge/PyMuPDF-fitz-FFD43B)](https://pymupdf.readthedocs.io/)
[![PWA Ready](https://img.shields.io/badge/PWA-Ready-5A0FC8)](https://web.dev/progressive-web-apps/)

> **DocChange** is a full-stack, enterprise-grade document processing and AI intelligence platform. Transform, extract, analyze, and edit documents seamlessly across 25+ file formats with built-in AI audio podcasts, PII redaction, side-by-side diff engines, and multi-invoice expense analytics.

---

## ✨ Features Overview::

### 📄 Convert To PDF
- **Images to PDF**: JPG, PNG, WEBP high-precision conversion.
- **Office Documents**: Word (`.docx`), Excel (`.xlsx`), PowerPoint (`.pptx`) to PDF.
- **Web Archiver**: Convert live website URLs (`https://...`) into formatted PDF archives.
- **Mobile CamScanner**: High-contrast B&W photo filter for shadow removal & clean document scans.
- **Batch ZIP Converter**: Unzip multi-file archives and merge all documents into a single PDF.

### 📂 Convert From PDF
- **PDF to Images**: Extract high-DPI JPG images into ZIP archives.
- **PDF to Office**: Extract editable Word (`.docx`), Excel spreadsheets (`.xlsx`), and PowerPoint decks (`.pptx`).
- **PDF to PDF/A**: ISO-compliant long-term archival PDF conversion.

### 🛠️ PDF Utilities
- **Merge & Split**: Combine multiple PDFs or extract specific page ranges.
- **Security & Watermark**: Add custom text watermarks, 256-bit password encryption, and page rotations.
- **Page Management**: Insert or delete specific pages.
- **Digital Signature Stamp**: Apply visual e-signature stamps with customizable titles and positioning.
- **AI PII Redaction**: Automatically scan and redact sensitive emails, phone numbers, and credentials.

### 🧠 AI Intelligence Hub
- **Executive Summarizer**: Auto-generate concise summaries, key insights, sentiment analysis, and tags.
- **🎙️ 2-Host AI Podcast Generator**: Generate 2-minute dialogue episodes where AI hosts (Alex & Sam) discuss key document takeaways.
- **🔍 AI Content Detector**: Analyze AI-versus-Human writing probability scores, perplexity, and burstiness.
- **📊 Expense Analytics**: Parse multi-invoice spending, tax totals, vendor breakdowns, and progress charts.
- **30-Question Quiz Bank**: Automatically generate multiple-choice quizzes from study materials.
- **Side-by-Side Document Diff**: Compare two documents and highlight additions, deletions, and structural changes.

---

## 🛠️ Tech Stack

- **Frontend**: React 18, TypeScript, Vite, Lucide Icons, Custom CSS Glassmorphism
- **Backend**: Python 3.10+, FastAPI, PyMuPDF (fitz), FPDF2, python-docx, openpyxl, python-pptx
- **AI Services**: Google Gemini API / Fallback Dialogue Generator
- **App & Infrastructure**: Progressive Web App (PWA) manifest support, WebRTC camera capture

---

## 🚀 Quick Start

### 1. Backend Setup
```bash
cd backend
python -m venv venv
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

pip install -r requirements.txt
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:3000** in your browser!

---

## 👤 Author

**Srujan G M**
- GitHub: [@Srujan73389](https://github.com/Srujan73389)
- LinkedIn: [Srujan G M](https://www.linkedin.com/in/srujan-g-m-6b69a2312)
- Twitter / X: [@Srujan_gm17](https://x.com/Srujan_gm17)
- Instagram: [@srujan_gm_sruju](https://www.instagram.com/srujan_gm_sruju)
- Email: `gms73389@gmail.com`
- Location: Bangalore, Karnataka, India
