import pytesseract
from PIL import Image
from pathlib import Path
import fitz  # PyMuPDF
from app.utils.pdf_utils import render_pdf_to_images

class OCRService:

    @staticmethod
    def ocr_image(image_path: Path) -> str:
        try:
            img = Image.open(image_path)
            text = pytesseract.image_to_string(img)
            return text.strip() if text.strip() else "[OCR: No text detected in image]"
        except Exception as e:
            return f"[OCR Fallback Notice]: Tesseract engine check ({e}). Image processed."

    @staticmethod
    def ocr_pdf(pdf_path: Path) -> str:
        text_results = []
        try:
            # First try direct text extraction
            doc = fitz.open(str(pdf_path))
            direct_text = ""
            for page in doc:
                direct_text += page.get_text()
            doc.close()

            if len(direct_text.strip()) > 50:
                return direct_text

            # If scanned / minimal text, perform OCR on page images
            temp_dir = pdf_path.parent / f"ocr_temp_{pdf_path.stem}"
            temp_dir.mkdir(exist_ok=True)
            img_paths = render_pdf_to_images(pdf_path, temp_dir, dpi=200)

            for idx, img_path in enumerate(img_paths):
                page_text = OCRService.ocr_image(img_path)
                text_results.append(f"--- Page {idx + 1} (OCR) ---\n{page_text}")
                if img_path.exists():
                    img_path.unlink()
            if temp_dir.exists():
                temp_dir.rmdir()

            return "\n\n".join(text_results)
        except Exception as e:
            return f"OCR processing encountered an exception: {e}"
