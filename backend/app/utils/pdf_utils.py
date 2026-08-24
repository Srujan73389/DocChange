import fitz  # PyMuPDF
import pdfplumber
from pathlib import Path
from typing import List, Dict, Any

def extract_text_from_pdf(pdf_path: Path) -> str:
    text_content = []
    try:
        doc = fitz.open(str(pdf_path))
        for page_num in range(len(doc)):
            page = doc[page_num]
            text_content.append(f"--- Page {page_num + 1} ---\n" + page.get_text())
        doc.close()
    except Exception as e:
        print(f"Error extracting text with PyMuPDF: {e}")
    return "\n".join(text_content)

def render_pdf_to_images(pdf_path: Path, output_dir: Path, dpi: int = 150) -> List[Path]:
    image_paths = []
    try:
        doc = fitz.open(str(pdf_path))
        for page_num in range(len(doc)):
            page = doc[page_num]
            pix = page.get_pixmap(dpi=dpi)
            img_path = output_dir / f"page_{page_num + 1}.png"
            pix.save(str(img_path))
            image_paths.append(img_path)
        doc.close()
    except Exception as e:
        print(f"Error rendering PDF to images: {e}")
    return image_paths

def extract_tables_from_pdf(pdf_path: Path) -> List[Dict[str, Any]]:
    extracted_tables = []
    try:
        with pdfplumber.open(pdf_path) as pdf:
            for i, page in enumerate(pdf.pages):
                tables = page.extract_tables()
                for t_idx, table in enumerate(tables):
                    if table:
                        # Clean empty rows/cols
                        headers = [str(col or f"Col {c_idx+1}") for c_idx, col in enumerate(table[0])] if table else []
                        rows = table[1:] if len(table) > 1 else []
                        extracted_tables.append({
                            "page": i + 1,
                            "table_index": t_idx + 1,
                            "headers": headers,
                            "rows": rows
                        })
    except Exception as e:
        print(f"Error extracting tables: {e}")
    return extracted_tables
