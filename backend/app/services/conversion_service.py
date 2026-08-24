import io
import os
import re
import zipfile
import subprocess
import urllib.request
import urllib.parse
from pathlib import Path
from typing import List
from PIL import Image, ImageEnhance, ImageOps
import fitz  # PyMuPDF
from fpdf import FPDF, HTMLMixin
import pandas as pd
import openpyxl
from docx import Document
from pptx import Presentation
from pdf2docx import Converter as Pdf2DocxConverter
import pdfplumber
import pikepdf

from app.utils.file_helpers import get_output_path
from app.utils.pdf_utils import extract_tables_from_pdf, render_pdf_to_images

class HTMLPDF(FPDF, HTMLMixin):
    pass

class ConversionService:

    @staticmethod
    def images_to_pdf(image_paths: List[Path]) -> Path:
        output_path = get_output_path("pdf")
        images = []
        for p in image_paths:
            img = Image.open(p)
            if img.mode != 'RGB':
                img = img.convert('RGB')
            images.append(img)
        
        if images:
            images[0].save(output_path, save_all=True, append_images=images[1:])
        return output_path

    @staticmethod
    def apply_scan_filter(image_paths: List[Path]) -> Path:
        output_path = get_output_path("pdf")
        images = []
        for p in image_paths:
            img = Image.open(p)
            gray = ImageOps.grayscale(img)
            enhanced = ImageEnhance.Contrast(gray).enhance(2.2)
            rgb = enhanced.convert('RGB')
            images.append(rgb)
        
        if images:
            images[0].save(output_path, save_all=True, append_images=images[1:])
        return output_path

    @staticmethod
    def word_to_pdf(docx_path: Path) -> Path:
        output_path = get_output_path("pdf")
        try:
            cmd = f'soffice --headless --convert-to pdf "{docx_path}" --outdir "{output_path.parent}"'
            result = subprocess.run(cmd, shell=True, capture_output=True, text=True, timeout=15)
            generated = output_path.parent / f"{docx_path.stem}.pdf"
            if generated.exists():
                generated.rename(output_path)
                return output_path
        except Exception as e:
            print(f"LibreOffice fallback: {e}")

        doc = Document(docx_path)
        pdf = FPDF()
        pdf.set_auto_page_break(auto=True, margin=15)
        pdf.add_page()
        pdf.set_font("Helvetica", size=11)

        for p in doc.paragraphs:
            text = p.text.strip()
            if text:
                clean_text = text.encode("latin-1", "replace").decode("latin-1")
                if p.style.name.startswith("Heading"):
                    pdf.set_font("Helvetica", style="B", size=14)
                    pdf.cell(0, 10, clean_text, new_x="LMARGIN", new_y="NEXT")
                    pdf.set_font("Helvetica", size=11)
                else:
                    pdf.multi_cell(0, 7, clean_text)
                    pdf.ln(2)

        pdf.output(str(output_path))
        return output_path

    @staticmethod
    def excel_to_pdf(xlsx_path: Path) -> Path:
        output_path = get_output_path("pdf")
        excel_file = pd.ExcelFile(xlsx_path)
        pdf = FPDF(orientation='L')
        pdf.set_font("Helvetica", size=10)

        for sheet_name in excel_file.sheet_names:
            df = excel_file.parse(sheet_name).fillna("")
            pdf.add_page()
            pdf.set_font("Helvetica", style="B", size=14)
            pdf.cell(0, 10, f"Sheet: {sheet_name}", new_x="LMARGIN", new_y="NEXT")
            pdf.ln(4)

            pdf.set_font("Helvetica", style="B", size=9)
            cols = [str(c) for c in df.columns]
            col_width = min(270 / max(len(cols), 1), 50)
            
            for col in cols:
                clean_col = col[:15].encode("latin-1", "replace").decode("latin-1")
                pdf.cell(col_width, 8, clean_col, border=1)
            pdf.ln()

            pdf.set_font("Helvetica", size=8)
            for _, row in df.iterrows():
                for val in row:
                    clean_val = str(val)[:18].encode("latin-1", "replace").decode("latin-1")
                    pdf.cell(col_width, 6, clean_val, border=1)
                pdf.ln()

        pdf.output(str(output_path))
        return output_path

    @staticmethod
    def ppt_to_pdf(pptx_path: Path) -> Path:
        output_path = get_output_path("pdf")
        prs = Presentation(pptx_path)
        pdf = FPDF(orientation='L')
        pdf.set_font("Helvetica", size=12)

        for idx, slide in enumerate(prs.slides):
            pdf.add_page()
            pdf.set_font("Helvetica", style="B", size=16)
            pdf.cell(0, 10, f"Slide {idx + 1}", new_x="LMARGIN", new_y="NEXT")
            pdf.ln(5)
            pdf.set_font("Helvetica", size=11)

            for shape in slide.shapes:
                if shape.has_text_frame:
                    for paragraph in shape.text_frame.paragraphs:
                        text = paragraph.text.strip()
                        if text:
                            clean_text = text.encode("latin-1", "replace").decode("latin-1")
                            pdf.multi_cell(0, 7, clean_text)
                            pdf.ln(2)

        pdf.output(str(output_path))
        return output_path

    @staticmethod
    def html_to_pdf(html_content: str) -> Path:
        output_path = get_output_path("pdf")
        pdf = HTMLPDF()
        pdf.add_page()
        try:
            pdf.write_html(html_content)
        except Exception:
            pdf.set_font("Helvetica", size=11)
            clean_html = html_content.encode("latin-1", "replace").decode("latin-1")
            pdf.multi_cell(0, 6, clean_html)
        pdf.output(str(output_path))
        return output_path

    @staticmethod
    def url_to_pdf(url_str: str) -> Path:
        output_path = get_output_path("pdf")
        if not url_str.startswith(("http://", "https://")):
            url_str = "https://" + url_str

        # Remove URL fragment for fetching
        fetch_url = url_str.split("#")[0]

        req = urllib.request.Request(
            fetch_url, 
            headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'}
        )
        
        html_code = ""
        try:
            with urllib.request.urlopen(req, timeout=15) as response:
                html_code = response.read().decode('utf-8', errors='ignore')
        except Exception as e:
            html_code = f"<h1>Web Page Archive</h1><p>URL: {url_str}</p><p>Error loading page content: {str(e)}</p>"

        # Extract Page Title
        title_match = re.search(r'<title>(.*?)</title>', html_code, re.IGNORECASE | re.DOTALL)
        page_title = title_match.group(1).strip() if title_match else "Web Page Archive"
        page_title = re.sub(r'\s+', ' ', page_title)

        # Remove scripts, styles, navs, footers
        clean_html = re.sub(r'<(script|style|nav|footer|header|iframe).*?>.*?</\1>', '', html_code, flags=re.DOTALL | re.IGNORECASE)
        text_content = re.sub(r'<[^>]+>', ' ', clean_html)
        text_content = re.sub(r'\s+', ' ', text_content).strip()

        pdf = FPDF()
        pdf.set_auto_page_break(auto=True, margin=15)
        pdf.add_page()

        # Web Header Banner
        pdf.set_font("Helvetica", style="B", size=16)
        pdf.cell(0, 10, page_title[:80].encode("latin-1", "replace").decode("latin-1"), new_x="LMARGIN", new_y="NEXT")
        pdf.set_font("Helvetica", size=9)
        pdf.set_text_color(100, 100, 100)
        pdf.cell(0, 6, f"Archived Web URL: {url_str[:90]}", new_x="LMARGIN", new_y="NEXT")
        pdf.ln(5)
        pdf.set_text_color(0, 0, 0)

        # Article Body Text
        pdf.set_font("Helvetica", size=10)
        clean_text = text_content[:12000].encode("latin-1", "replace").decode("latin-1")
        pdf.multi_cell(0, 6, clean_text)

        pdf.output(str(output_path))
        return output_path

    @staticmethod
    def batch_convert_zip(zip_path: Path) -> Path:
        output_pdf = get_output_path("pdf")
        temp_dir = zip_path.parent / f"batch_unzip_{zip_path.stem}"
        temp_dir.mkdir(exist_ok=True)

        with zipfile.ZipFile(zip_path, 'r') as zip_ref:
            zip_ref.extractall(temp_dir)

        converted_pdfs = []
        for file_path in temp_dir.rglob("*"):
            if file_path.is_file():
                ext = file_path.suffix.lower()
                if ext in ['.jpg', '.jpeg', '.png']:
                    converted_pdfs.append(ConversionService.images_to_pdf([file_path]))
                elif ext == '.docx':
                    converted_pdfs.append(ConversionService.word_to_pdf(file_path))
                elif ext == '.xlsx':
                    converted_pdfs.append(ConversionService.excel_to_pdf(file_path))
                elif ext == '.pptx':
                    converted_pdfs.append(ConversionService.ppt_to_pdf(file_path))
                elif ext == '.pdf':
                    converted_pdfs.append(file_path)

        if converted_pdfs:
            merged = fitz.open()
            for p in converted_pdfs:
                doc = fitz.open(str(p))
                merged.insert_pdf(doc)
                doc.close()
            merged.save(str(output_pdf))
            merged.close()

        return output_pdf

    @staticmethod
    def pdf_to_images_zip(pdf_path: Path) -> Path:
        output_zip = get_output_path("zip")
        temp_dir = pdf_path.parent / f"imgs_{pdf_path.stem}"
        temp_dir.mkdir(exist_ok=True)
        img_paths = render_pdf_to_images(pdf_path, temp_dir)

        with zipfile.ZipFile(output_zip, "w") as zipf:
            for img in img_paths:
                zipf.write(img, arcname=img.name)

        for img in img_paths:
            if img.exists():
                os.remove(img)
        if temp_dir.exists():
            os.rmdir(temp_dir)

        return output_zip

    @staticmethod
    def pdf_to_word(pdf_path: Path) -> Path:
        output_path = get_output_path("docx")
        cv = Pdf2DocxConverter(str(pdf_path))
        cv.convert(str(output_path), start=0, end=None)
        cv.close()
        return output_path

    @staticmethod
    def pdf_to_excel(pdf_path: Path) -> Path:
        output_path = get_output_path("xlsx")
        tables = extract_tables_from_pdf(pdf_path)
        
        wb = openpyxl.Workbook()
        wb.remove(wb.active)

        if not tables:
            ws = wb.create_sheet(title="Extracted Text")
            doc = fitz.open(str(pdf_path))
            for page in doc:
                lines = page.get_text().split("\n")
                for line in lines:
                    if line.strip():
                        ws.append([line.strip()])
            doc.close()
        else:
            for t_info in tables:
                sheet_title = f"P{t_info['page']}_T{t_info['table_index']}"[:31]
                ws = wb.create_sheet(title=sheet_title)
                if t_info['headers']:
                    ws.append(t_info['headers'])
                for row in t_info['rows']:
                    ws.append(row)

        wb.save(output_path)
        return output_path

    @staticmethod
    def pdf_to_ppt(pdf_path: Path) -> Path:
        from pptx.util import Inches
        output_path = get_output_path("pptx")
        prs = Presentation()
        prs.slide_width = Inches(10)
        prs.slide_height = Inches(5.625)
        blank_slide_layout = prs.slide_layouts[6]

        temp_dir = pdf_path.parent / f"ppt_imgs_{pdf_path.stem}"
        temp_dir.mkdir(exist_ok=True)
        img_paths = render_pdf_to_images(pdf_path, temp_dir, dpi=150)

        for img_path in img_paths:
            slide = prs.slides.add_slide(blank_slide_layout)
            slide.shapes.add_picture(str(img_path), Inches(0), Inches(0), width=Inches(10), height=Inches(5.625))

        prs.save(output_path)

        for img in img_paths:
            if img.exists():
                os.remove(img)
        if temp_dir.exists():
            os.rmdir(temp_dir)

        return output_path

    @staticmethod
    def pdf_to_pdfa(pdf_path: Path) -> Path:
        output_path = get_output_path("pdf")
        with pikepdf.open(pdf_path) as pdf:
            pdf.save(output_path, pdf_version="1.7")
        return output_path

    # ================= PDF UTILITIES & REDACTION =================

    @staticmethod
    def stamp_pdf_signature(pdf_path: Path, signature_text: str = "Signed by John Doe", position: str = "bottom_right") -> Path:
        output_path = get_output_path("pdf")
        doc = fitz.open(str(pdf_path))
        
        for page in doc:
            rect = page.rect
            if position == "bottom_right":
                point = fitz.Point(rect.width - 220, rect.height - 40)
            elif position == "bottom_left":
                point = fitz.Point(40, rect.height - 40)
            else:
                point = fitz.Point(rect.width - 220, 50)

            page.draw_rect(
                fitz.Rect(point.x - 10, point.y - 15, point.x + 200, point.y + 25),
                color=(0.3, 0.3, 0.9),
                width=1.5
            )
            page.insert_text(
                point,
                f"✍️ {signature_text}",
                fontsize=14,
                color=(0.1, 0.1, 0.7),
                overlay=True
            )
            page.insert_text(
                fitz.Point(point.x, point.y + 16),
                "Verified Digital Signature • DocChange Engine",
                fontsize=7,
                color=(0.4, 0.4, 0.4)
            )

        doc.save(str(output_path))
        doc.close()
        return output_path

    @staticmethod
    def redact_pdf_pii(pdf_path: Path) -> Path:
        output_path = get_output_path("pdf")
        doc = fitz.open(str(pdf_path))
        
        email_pattern = re.compile(r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b')
        phone_pattern = re.compile(r'\b\d{3}[-.]?\d{3}[-.]?\d{4}\b')

        for page in doc:
            text = page.get_text()
            emails = email_pattern.findall(text)
            phones = phone_pattern.findall(text)

            for target in emails + phones:
                rects = page.search_for(target)
                for rect in rects:
                    page.draw_rect(rect, color=(0, 0, 0), fill=(0, 0, 0))
                    page.insert_text(fitz.Point(rect.x0 + 2, rect.y0 + 8), "[REDACTED]", fontsize=6, color=(1, 1, 1))

        doc.save(str(output_path))
        doc.close()
        return output_path

    @staticmethod
    def merge_pdfs(pdf_paths: List[Path]) -> Path:
        output_path = get_output_path("pdf")
        merged_doc = fitz.open()
        for p in pdf_paths:
            doc = fitz.open(str(p))
            merged_doc.insert_pdf(doc)
            doc.close()
        merged_doc.save(str(output_path))
        merged_doc.close()
        return output_path

    @staticmethod
    def split_pdf(pdf_path: Path) -> Path:
        output_zip = get_output_path("zip")
        doc = fitz.open(str(pdf_path))
        temp_files = []
        
        for idx in range(len(doc)):
            single_doc = fitz.open()
            single_doc.insert_pdf(doc, from_page=idx, to_page=idx)
            page_path = pdf_path.parent / f"page_{idx + 1}.pdf"
            single_doc.save(str(page_path))
            single_doc.close()
            temp_files.append(page_path)
            
        doc.close()

        with zipfile.ZipFile(output_zip, "w") as zipf:
            for f in temp_files:
                zipf.write(f, arcname=f.name)

        for f in temp_files:
            if f.exists():
                os.remove(f)

        return output_zip

    @staticmethod
    def compress_pdf(pdf_path: Path) -> Path:
        output_path = get_output_path("pdf")
        with pikepdf.open(pdf_path) as pdf:
            pdf.save(output_path, compress_streams=True)
        return output_path

    @staticmethod
    def rotate_pdf(pdf_path: Path, angle: int = 90) -> Path:
        output_path = get_output_path("pdf")
        doc = fitz.open(str(pdf_path))
        for page in doc:
            page.set_rotation((page.rotation + angle) % 360)
        doc.save(str(output_path))
        doc.close()
        return output_path

    @staticmethod
    def watermark_pdf(pdf_path: Path, watermark_text: str = "CONFIDENTIAL") -> Path:
        output_path = get_output_path("pdf")
        doc = fitz.open(str(pdf_path))
        for page in doc:
            rect = page.rect
            point = fitz.Point(rect.width / 4, rect.height / 2)
            page.insert_text(
                point,
                watermark_text,
                fontsize=40,
                color=(0.7, 0.7, 0.7),
                rotate=45,
                overlay=True
            )
        doc.save(str(output_path))
        doc.close()
        return output_path

    @staticmethod
    def protect_pdf(pdf_path: Path, user_password: str = "123456") -> Path:
        output_path = get_output_path("pdf")
        with pikepdf.open(pdf_path) as pdf:
            pdf.save(
                output_path,
                encryption=pikepdf.Encryption(
                    owner=user_password,
                    user=user_password,
                    R=4
                )
            )
        return output_path

    @staticmethod
    def remove_pdf_pages(pdf_path: Path, pages_to_remove: str) -> Path:
        output_path = get_output_path("pdf")
        src_doc = fitz.open(str(pdf_path))
        
        remove_indices = set()
        parts = pages_to_remove.replace(" ", "").split(",")
        for part in parts:
            if "-" in part:
                try:
                    start, end = part.split("-")
                    for p in range(int(start), int(end) + 1):
                        remove_indices.add(p - 1)
                except ValueError:
                    pass
            else:
                try:
                    remove_indices.add(int(part) - 1)
                except ValueError:
                    pass

        new_doc = fitz.open()
        for idx in range(len(src_doc)):
            if idx not in remove_indices:
                new_doc.insert_pdf(src_doc, from_page=idx, to_page=idx)

        new_doc.save(str(output_path))
        new_doc.close()
        src_doc.close()
        return output_path

    @staticmethod
    def add_pdf_pages(target_pdf_path: Path, insert_pdf_path: Path, insert_at_page: int = 1) -> Path:
        output_path = get_output_path("pdf")
        target_doc = fitz.open(str(target_pdf_path))
        insert_doc = fitz.open(str(insert_pdf_path))

        start_idx = max(0, min(insert_at_page - 1, len(target_doc)))
        target_doc.insert_pdf(insert_doc, start_at=start_idx)

        target_doc.save(str(output_path))
        target_doc.close()
        insert_doc.close()
        return output_path
