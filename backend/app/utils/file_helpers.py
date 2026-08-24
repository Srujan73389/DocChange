import os
import uuid
import shutil
from pathlib import Path
from fastapi import UploadFile
from app.config import UPLOAD_DIR, OUTPUT_DIR

def save_upload_file(upload_file: UploadFile) -> Path:
    file_id = str(uuid.uuid4())
    ext = Path(upload_file.filename).suffix
    saved_path = UPLOAD_DIR / f"{file_id}{ext}"
    with open(saved_path, "wb") as buffer:
        shutil.copyfileobj(upload_file.file, buffer)
    return saved_path

def get_output_path(extension: str) -> Path:
    file_id = str(uuid.uuid4())
    if not extension.startswith("."):
        extension = f".{extension}"
    return OUTPUT_DIR / f"converted_{file_id}{extension}"

def cleanup_file(path: Path):
    try:
        if path.exists():
            os.remove(path)
    except Exception as e:
        print(f"Error cleaning file {path}: {e}")
