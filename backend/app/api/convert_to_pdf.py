import io
import base64
from typing import List
from fastapi import APIRouter, UploadFile, File, Form, HTTPException, BackgroundTasks
from fastapi.responses import FileResponse
import fitz  # PyMuPDF
from app.utils.file_helpers import save_upload_file, cleanup_file
from app.services.conversion_service import ConversionService

router = APIRouter(prefix="/api/convert-to-pdf", tags=["Convert To PDF & PDF Tools"])

@router.post("/images")
async def convert_images_to_pdf(
    files: List[UploadFile] = File(...),
    background_tasks: BackgroundTasks = BackgroundTasks()
):
    if not files:
        raise HTTPException(status_code=400, detail="No files uploaded.")
    
    saved_paths = []
    try:
        for file in files:
            saved_paths.append(save_upload_file(file))
        
        output_pdf = ConversionService.images_to_pdf(saved_paths)
        
        for p in saved_paths:
            background_tasks.add_task(cleanup_file, p)
        background_tasks.add_task(cleanup_file, output_pdf)

        return FileResponse(
            path=output_pdf,
            media_type="application/pdf",
            filename=f"converted_images.pdf"
        )
    except Exception as e:
        for p in saved_paths:
            cleanup_file(p)
        raise HTTPException(status_code=500, detail=f"Image to PDF conversion failed: {str(e)}")

@router.post("/scanner")
async def scan_images_to_pdf(
    files: List[UploadFile] = File(...),
    background_tasks: BackgroundTasks = BackgroundTasks()
):
    if not files:
        raise HTTPException(status_code=400, detail="No files uploaded.")
    
    saved_paths = [save_upload_file(f) for f in files]
    try:
        output_pdf = ConversionService.apply_scan_filter(saved_paths)
        for p in saved_paths:
            background_tasks.add_task(cleanup_file, p)
        background_tasks.add_task(cleanup_file, output_pdf)

        return FileResponse(
            path=output_pdf,
            media_type="application/pdf",
            filename="scanned_document.pdf"
        )
    except Exception as e:
        for p in saved_paths:
            cleanup_file(p)
        raise HTTPException(status_code=500, detail=f"CamScanner filter failed: {str(e)}")

@router.post("/batch-zip")
async def convert_batch_zip(
    file: UploadFile = File(...),
    background_tasks: BackgroundTasks = BackgroundTasks()
):
    saved_path = save_upload_file(file)
    try:
        output_pdf = ConversionService.batch_convert_zip(saved_path)
        background_tasks.add_task(cleanup_file, saved_path)
        background_tasks.add_task(cleanup_file, output_pdf)

        return FileResponse(
            path=output_pdf,
            media_type="application/pdf",
            filename="batch_converted_document.pdf"
        )
    except Exception as e:
        cleanup_file(saved_path)
        raise HTTPException(status_code=500, detail=f"Batch ZIP conversion failed: {str(e)}")

@router.post("/word")
async def convert_word_to_pdf(
    file: UploadFile = File(...),
    background_tasks: BackgroundTasks = BackgroundTasks()
):
    saved_path = save_upload_file(file)
    try:
        output_pdf = ConversionService.word_to_pdf(saved_path)
        background_tasks.add_task(cleanup_file, saved_path)
        background_tasks.add_task(cleanup_file, output_pdf)

        return FileResponse(
            path=output_pdf,
            media_type="application/pdf",
            filename=f"{saved_path.stem}.pdf"
        )
    except Exception as e:
        cleanup_file(saved_path)
        raise HTTPException(status_code=500, detail=f"Word to PDF conversion failed: {str(e)}")

@router.post("/excel")
async def convert_excel_to_pdf(
    file: UploadFile = File(...),
    background_tasks: BackgroundTasks = BackgroundTasks()
):
    saved_path = save_upload_file(file)
    try:
        output_pdf = ConversionService.excel_to_pdf(saved_path)
        background_tasks.add_task(cleanup_file, saved_path)
        background_tasks.add_task(cleanup_file, output_pdf)

        return FileResponse(
            path=output_pdf,
            media_type="application/pdf",
            filename=f"{saved_path.stem}.pdf"
        )
    except Exception as e:
        cleanup_file(saved_path)
        raise HTTPException(status_code=500, detail=f"Excel to PDF conversion failed: {str(e)}")

@router.post("/powerpoint")
async def convert_ppt_to_pdf(
    file: UploadFile = File(...),
    background_tasks: BackgroundTasks = BackgroundTasks()
):
    saved_path = save_upload_file(file)
    try:
        output_pdf = ConversionService.ppt_to_pdf(saved_path)
        background_tasks.add_task(cleanup_file, saved_path)
        background_tasks.add_task(cleanup_file, output_pdf)

        return FileResponse(
            path=output_pdf,
            media_type="application/pdf",
            filename=f"{saved_path.stem}.pdf"
        )
    except Exception as e:
        cleanup_file(saved_path)
        raise HTTPException(status_code=500, detail=f"PowerPoint to PDF conversion failed: {str(e)}")

@router.post("/html")
async def convert_html_to_pdf(
    html_content: str = Form(...),
    background_tasks: BackgroundTasks = BackgroundTasks()
):
    try:
        output_pdf = ConversionService.html_to_pdf(html_content)
        background_tasks.add_task(cleanup_file, output_pdf)

        return FileResponse(
            path=output_pdf,
            media_type="application/pdf",
            filename="document.pdf"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"HTML to PDF conversion failed: {str(e)}")

@router.post("/url")
async def convert_url_to_pdf(
    url: str = Form(...),
    background_tasks: BackgroundTasks = BackgroundTasks()
):
    try:
        output_pdf = ConversionService.url_to_pdf(url)
        background_tasks.add_task(cleanup_file, output_pdf)

        return FileResponse(
            path=output_pdf,
            media_type="application/pdf",
            filename="webpage_archive.pdf"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"URL to PDF conversion failed: {str(e)}")

# ================= PDF UTILITY ENDPOINTS =================

@router.post("/pdf-pages-info")
async def get_pdf_pages_info(
    file: UploadFile = File(...)
):
    try:
        file_bytes = await file.read()
        doc = fitz.open(stream=file_bytes, filetype="pdf")
        pages_info = []
        for i, page in enumerate(doc):
            pix = page.get_pixmap(dpi=72)
            img_bytes = pix.tobytes("png")
            b64 = base64.b64encode(img_bytes).decode("utf-8")
            pages_info.append({
                "page": i + 1,
                "thumbnail": f"data:image/png;base64,{b64}"
            })
        doc.close()
        return {"total_pages": len(pages_info), "pages": pages_info}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to inspect PDF pages: {str(e)}")

@router.post("/pdf-tools/signature")
async def pdf_signature(
    file: UploadFile = File(...),
    signature_text: str = Form("Signed by John Doe"),
    position: str = Form("bottom_right"),
    background_tasks: BackgroundTasks = BackgroundTasks()
):
    saved_path = save_upload_file(file)
    try:
        output_pdf = ConversionService.stamp_pdf_signature(saved_path, signature_text, position)
        background_tasks.add_task(cleanup_file, saved_path)
        background_tasks.add_task(cleanup_file, output_pdf)

        return FileResponse(
            path=output_pdf,
            media_type="application/pdf",
            filename=f"{saved_path.stem}_signed.pdf"
        )
    except Exception as e:
        cleanup_file(saved_path)
        raise HTTPException(status_code=500, detail=f"Digital signature stamp failed: {str(e)}")

@router.post("/pdf-tools/redact")
async def pdf_redact(
    file: UploadFile = File(...),
    background_tasks: BackgroundTasks = BackgroundTasks()
):
    saved_path = save_upload_file(file)
    try:
        output_pdf = ConversionService.redact_pdf_pii(saved_path)
        background_tasks.add_task(cleanup_file, saved_path)
        background_tasks.add_task(cleanup_file, output_pdf)

        return FileResponse(
            path=output_pdf,
            media_type="application/pdf",
            filename=f"{saved_path.stem}_redacted.pdf"
        )
    except Exception as e:
        cleanup_file(saved_path)
        raise HTTPException(status_code=500, detail=f"PDF Redaction failed: {str(e)}")

@router.post("/pdf-tools/merge")
async def merge_pdfs(
    files: List[UploadFile] = File(...),
    background_tasks: BackgroundTasks = BackgroundTasks()
):
    if len(files) < 2:
        raise HTTPException(status_code=400, detail="At least 2 PDF files are required for merging.")
    saved_paths = [save_upload_file(f) for f in files]
    try:
        output_pdf = ConversionService.merge_pdfs(saved_paths)
        for p in saved_paths:
            background_tasks.add_task(cleanup_file, p)
        background_tasks.add_task(cleanup_file, output_pdf)

        return FileResponse(
            path=output_pdf,
            media_type="application/pdf",
            filename="merged_document.pdf"
        )
    except Exception as e:
        for p in saved_paths:
            cleanup_file(p)
        raise HTTPException(status_code=500, detail=f"PDF Merge failed: {str(e)}")

@router.post("/pdf-tools/split")
async def split_pdf(
    file: UploadFile = File(...),
    background_tasks: BackgroundTasks = BackgroundTasks()
):
    saved_path = save_upload_file(file)
    try:
        output_zip = ConversionService.split_pdf(saved_path)
        background_tasks.add_task(cleanup_file, saved_path)
        background_tasks.add_task(cleanup_file, output_zip)

        return FileResponse(
            path=output_zip,
            media_type="application/zip",
            filename=f"{saved_path.stem}_split_pages.zip"
        )
    except Exception as e:
        cleanup_file(saved_path)
        raise HTTPException(status_code=500, detail=f"PDF Split failed: {str(e)}")

@router.post("/pdf-tools/compress")
async def compress_pdf(
    file: UploadFile = File(...),
    background_tasks: BackgroundTasks = BackgroundTasks()
):
    saved_path = save_upload_file(file)
    try:
        output_pdf = ConversionService.compress_pdf(saved_path)
        background_tasks.add_task(cleanup_file, saved_path)
        background_tasks.add_task(cleanup_file, output_pdf)

        return FileResponse(
            path=output_pdf,
            media_type="application/pdf",
            filename=f"{saved_path.stem}_compressed.pdf"
        )
    except Exception as e:
        cleanup_file(saved_path)
        raise HTTPException(status_code=500, detail=f"PDF Compression failed: {str(e)}")

@router.post("/pdf-tools/rotate")
async def rotate_pdf(
    file: UploadFile = File(...),
    angle: int = Form(90),
    background_tasks: BackgroundTasks = BackgroundTasks()
):
    saved_path = save_upload_file(file)
    try:
        output_pdf = ConversionService.rotate_pdf(saved_path, angle)
        background_tasks.add_task(cleanup_file, saved_path)
        background_tasks.add_task(cleanup_file, output_pdf)

        return FileResponse(
            path=output_pdf,
            media_type="application/pdf",
            filename=f"{saved_path.stem}_rotated.pdf"
        )
    except Exception as e:
        cleanup_file(saved_path)
        raise HTTPException(status_code=500, detail=f"PDF Rotation failed: {str(e)}")

@router.post("/pdf-tools/watermark")
async def watermark_pdf(
    file: UploadFile = File(...),
    watermark_text: str = Form("CONFIDENTIAL"),
    background_tasks: BackgroundTasks = BackgroundTasks()
):
    saved_path = save_upload_file(file)
    try:
        output_pdf = ConversionService.watermark_pdf(saved_path, watermark_text)
        background_tasks.add_task(cleanup_file, saved_path)
        background_tasks.add_task(cleanup_file, output_pdf)

        return FileResponse(
            path=output_pdf,
            media_type="application/pdf",
            filename=f"{saved_path.stem}_watermarked.pdf"
        )
    except Exception as e:
        cleanup_file(saved_path)
        raise HTTPException(status_code=500, detail=f"PDF Watermark failed: {str(e)}")

@router.post("/pdf-tools/protect")
async def protect_pdf(
    file: UploadFile = File(...),
    password: str = Form("123456"),
    background_tasks: BackgroundTasks = BackgroundTasks()
):
    saved_path = save_upload_file(file)
    try:
        output_pdf = ConversionService.protect_pdf(saved_path, password)
        background_tasks.add_task(cleanup_file, saved_path)
        background_tasks.add_task(cleanup_file, output_pdf)

        return FileResponse(
            path=output_pdf,
            media_type="application/pdf",
            filename=f"{saved_path.stem}_protected.pdf"
        )
    except Exception as e:
        cleanup_file(saved_path)
        raise HTTPException(status_code=500, detail=f"PDF Encryption failed: {str(e)}")

@router.post("/pdf-tools/remove-pages")
async def remove_pdf_pages(
    file: UploadFile = File(...),
    pages_to_remove: str = Form("1"),
    background_tasks: BackgroundTasks = BackgroundTasks()
):
    saved_path = save_upload_file(file)
    try:
        output_pdf = ConversionService.remove_pdf_pages(saved_path, pages_to_remove)
        background_tasks.add_task(cleanup_file, saved_path)
        background_tasks.add_task(cleanup_file, output_pdf)

        return FileResponse(
            path=output_pdf,
            media_type="application/pdf",
            filename=f"{saved_path.stem}_pages_removed.pdf"
        )
    except Exception as e:
        cleanup_file(saved_path)
        raise HTTPException(status_code=500, detail=f"Remove PDF pages failed: {str(e)}")

@router.post("/pdf-tools/add-pages")
async def add_pdf_pages(
    files: List[UploadFile] = File(...),
    insert_at_page: int = Form(1),
    background_tasks: BackgroundTasks = BackgroundTasks()
):
    if len(files) < 2:
        raise HTTPException(status_code=400, detail="Please upload target PDF and insertion PDF.")
    saved_paths = [save_upload_file(f) for f in files]
    try:
        output_pdf = ConversionService.add_pdf_pages(saved_paths[0], saved_paths[1], insert_at_page)
        for p in saved_paths:
            background_tasks.add_task(cleanup_file, p)
        background_tasks.add_task(cleanup_file, output_pdf)

        return FileResponse(
            path=output_pdf,
            media_type="application/pdf",
            filename=f"{saved_paths[0].stem}_pages_added.pdf"
        )
    except Exception as e:
        for p in saved_paths:
            cleanup_file(p)
        raise HTTPException(status_code=500, detail=f"Add PDF pages failed: {str(e)}")
