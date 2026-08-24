from typing import Optional, Dict, Any
from fastapi import APIRouter, UploadFile, File, Form, HTTPException, BackgroundTasks
from fastapi.responses import FileResponse
from pydantic import BaseModel
from app.utils.file_helpers import save_upload_file, cleanup_file
from app.utils.pdf_utils import extract_text_from_pdf, extract_tables_from_pdf
from app.services.ocr_service import OCRService
from app.services.ai_service import AIService

router = APIRouter(prefix="/api/ai", tags=["AI Intelligence Engine"])

class QuestionRequest(BaseModel):
    text: str
    question: str

class TranslateRequest(BaseModel):
    text: str
    target_language: str

class ExportReportRequest(BaseModel):
    filename: str
    document_type: str
    summary: str
    insights: str
    key_information: Dict[str, Any]

@router.post("/process-document")
async def process_document(
    file: UploadFile = File(...),
    background_tasks: BackgroundTasks = BackgroundTasks()
):
    saved_path = save_upload_file(file)
    try:
        filename = file.filename
        ext = saved_path.suffix.lower()

        extracted_text = ""
        tables = []

        if ext == ".pdf":
            extracted_text = extract_text_from_pdf(saved_path)
            tables = extract_tables_from_pdf(saved_path)
            if not extracted_text.strip() or len(extracted_text.strip()) < 40:
                extracted_text = OCRService.ocr_pdf(saved_path)
        elif ext in [".jpg", ".jpeg", ".png"]:
            extracted_text = OCRService.ocr_image(saved_path)
        elif ext == ".docx":
            from docx import Document
            doc = Document(saved_path)
            extracted_text = "\n".join([p.text for p in doc.paragraphs])
        else:
            try:
                with open(saved_path, "r", encoding="utf-8", errors="ignore") as f:
                    extracted_text = f.read()
            except Exception:
                extracted_text = f"Document uploaded: {filename}"

        background_tasks.add_task(cleanup_file, saved_path)

        doc_type = AIService.detect_document_type(extracted_text, filename)
        short_summary = AIService.generate_summary(extracted_text, mode="short")
        detailed_summary = AIService.generate_summary(extracted_text, mode="detailed")
        key_info = AIService.extract_key_information(extracted_text)
        insights = AIService.generate_document_insights(extracted_text)
        risk_analysis = AIService.analyze_sentiment_and_risk(extracted_text)
        quiz_questions = AIService.generate_document_quiz(extracted_text)
        topic_tags = AIService.extract_keyword_tags(extracted_text)
        podcast = AIService.generate_podcast_dialogue(extracted_text)
        ai_content = AIService.analyze_ai_content_score(extracted_text)
        expenses = AIService.analyze_expense_analytics(extracted_text)

        return {
            "filename": filename,
            "document_type": doc_type,
            "extracted_text": extracted_text,
            "extracted_tables": tables,
            "short_summary": short_summary["summary"],
            "detailed_summary": detailed_summary["summary"],
            "key_information": key_info,
            "insights": insights,
            "risk_analysis": risk_analysis,
            "quiz_questions": quiz_questions,
            "topic_tags": topic_tags,
            "podcast_dialogue": podcast,
            "ai_content_score": ai_content,
            "expense_analytics": expenses
        }
    except Exception as e:
        cleanup_file(saved_path)
        raise HTTPException(status_code=500, detail=f"AI Document Processing failed: {str(e)}")

@router.post("/ask-question")
async def ask_question(data: QuestionRequest):
    if not data.text or not data.question:
        raise HTTPException(status_code=400, detail="Text context and question are required.")
    
    answer = AIService.answer_question(data.text, data.question)
    return {"question": data.question, "answer": answer}

@router.post("/translate")
async def translate_text(data: TranslateRequest):
    if not data.text:
        raise HTTPException(status_code=400, detail="Text context is required.")
    translated = AIService.translate_text(data.text, data.target_language)
    return {"target_language": data.target_language, "translated_text": translated}

@router.post("/compare")
async def compare_documents(
    file1: UploadFile = File(...),
    file2: UploadFile = File(...),
    background_tasks: BackgroundTasks = BackgroundTasks()
):
    saved_path1 = save_upload_file(file1)
    saved_path2 = save_upload_file(file2)
    try:
        text1 = extract_text_from_pdf(saved_path1) if saved_path1.suffix.lower() == ".pdf" else OCRService.ocr_image(saved_path1)
        text2 = extract_text_from_pdf(saved_path2) if saved_path2.suffix.lower() == ".pdf" else OCRService.ocr_image(saved_path2)

        background_tasks.add_task(cleanup_file, saved_path1)
        background_tasks.add_task(cleanup_file, saved_path2)

        diff = AIService.compare_documents(text1, text2)
        return diff
    except Exception as e:
        cleanup_file(saved_path1)
        cleanup_file(saved_path2)
        raise HTTPException(status_code=500, detail=f"Document Comparison failed: {str(e)}")

@router.post("/export-report")
async def export_report(
    data: ExportReportRequest,
    background_tasks: BackgroundTasks = BackgroundTasks()
):
    try:
        report_pdf = AIService.generate_executive_pdf_report(
            filename=data.filename,
            doc_type=data.document_type,
            summary=data.summary,
            insights=data.insights,
            key_info=data.key_information
        )
        background_tasks.add_task(cleanup_file, report_pdf)

        return FileResponse(
            path=report_pdf,
            media_type="application/pdf",
            filename=f"AI_Executive_Report_{data.filename}.pdf"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Export Report failed: {str(e)}")
