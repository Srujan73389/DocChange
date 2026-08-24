from fastapi import APIRouter, UploadFile, File, HTTPException, BackgroundTasks
from fastapi.responses import FileResponse
from app.utils.file_helpers import save_upload_file, cleanup_file
from app.services.conversion_service import ConversionService

router = APIRouter(prefix="/api/convert-from-pdf", tags=["Convert From PDF"])

@router.post("/to-jpg")
async def convert_pdf_to_jpg(
    file: UploadFile = File(...),
    background_tasks: BackgroundTasks = BackgroundTasks()
):
    saved_path = save_upload_file(file)
    try:
        output_zip = ConversionService.pdf_to_images_zip(saved_path)
        background_tasks.add_task(cleanup_file, saved_path)
        background_tasks.add_task(cleanup_file, output_zip)

        return FileResponse(
            path=output_zip,
            media_type="application/zip",
            filename=f"{saved_path.stem}_images.zip"
        )
    except Exception as e:
        cleanup_file(saved_path)
        raise HTTPException(status_code=500, detail=f"PDF to JPG conversion failed: {str(e)}")

@router.post("/to-word")
async def convert_pdf_to_word(
    file: UploadFile = File(...),
    background_tasks: BackgroundTasks = BackgroundTasks()
):
    saved_path = save_upload_file(file)
    try:
        output_docx = ConversionService.pdf_to_word(saved_path)
        background_tasks.add_task(cleanup_file, saved_path)
        background_tasks.add_task(cleanup_file, output_docx)

        return FileResponse(
            path=output_docx,
            media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            filename=f"{saved_path.stem}.docx"
        )
    except Exception as e:
        cleanup_file(saved_path)
        raise HTTPException(status_code=500, detail=f"PDF to Word conversion failed: {str(e)}")

@router.post("/to-excel")
async def convert_pdf_to_excel(
    file: UploadFile = File(...),
    background_tasks: BackgroundTasks = BackgroundTasks()
):
    saved_path = save_upload_file(file)
    try:
        output_xlsx = ConversionService.pdf_to_excel(saved_path)
        background_tasks.add_task(cleanup_file, saved_path)
        background_tasks.add_task(cleanup_file, output_xlsx)

        return FileResponse(
            path=output_xlsx,
            media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            filename=f"{saved_path.stem}.xlsx"
        )
    except Exception as e:
        cleanup_file(saved_path)
        raise HTTPException(status_code=500, detail=f"PDF to Excel conversion failed: {str(e)}")

@router.post("/to-powerpoint")
async def convert_pdf_to_ppt(
    file: UploadFile = File(...),
    background_tasks: BackgroundTasks = BackgroundTasks()
):
    saved_path = save_upload_file(file)
    try:
        output_pptx = ConversionService.pdf_to_ppt(saved_path)
        background_tasks.add_task(cleanup_file, saved_path)
        background_tasks.add_task(cleanup_file, output_pptx)

        return FileResponse(
            path=output_pptx,
            media_type="application/vnd.openxmlformats-officedocument.presentationml.presentation",
            filename=f"{saved_path.stem}.pptx"
        )
    except Exception as e:
        cleanup_file(saved_path)
        raise HTTPException(status_code=500, detail=f"PDF to PPT conversion failed: {str(e)}")

@router.post("/to-pdfa")
async def convert_pdf_to_pdfa(
    file: UploadFile = File(...),
    background_tasks: BackgroundTasks = BackgroundTasks()
):
    saved_path = save_upload_file(file)
    try:
        output_pdfa = ConversionService.pdf_to_pdfa(saved_path)
        background_tasks.add_task(cleanup_file, saved_path)
        background_tasks.add_task(cleanup_file, output_pdfa)

        return FileResponse(
            path=output_pdfa,
            media_type="application/pdf",
            filename=f"{saved_path.stem}_PDFA.pdf"
        )
    except Exception as e:
        cleanup_file(saved_path)
        raise HTTPException(status_code=500, detail=f"PDF to PDF/A conversion failed: {str(e)}")
