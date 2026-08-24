import json
from pathlib import Path
from typing import List, Dict, Any
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

router = APIRouter(prefix="/api/history", tags=["User History & Cloud Storage"])

HISTORY_FILE = Path(__file__).parent.parent / "data" / "history_store.json"
HISTORY_FILE.parent.mkdir(exist_ok=True)

if not HISTORY_FILE.exists():
    with open(HISTORY_FILE, "w", encoding="utf-8") as f:
        json.dump([], f)

class HistoryItem(BaseModel):
    id: str
    filename: str
    tool: str
    timestamp: str
    size: str
    download_filename: str

@router.get("")
async def get_history():
    try:
        with open(HISTORY_FILE, "r", encoding="utf-8") as f:
            data = json.load(f)
        return data
    except Exception as e:
        return []

@router.post("/add")
async def add_history_item(item: HistoryItem):
    try:
        with open(HISTORY_FILE, "r", encoding="utf-8") as f:
            data = json.load(f)
        
        # Prepend new item
        data.insert(0, item.dict())
        data = data[:50]  # keep latest 50 items

        with open(HISTORY_FILE, "w", encoding="utf-8") as f:
            json.dump(data, f, indent=2)

        return {"status": "success", "history": data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save history: {str(e)}")

@router.delete("/clear")
async def clear_history():
    try:
        with open(HISTORY_FILE, "w", encoding="utf-8") as f:
            json.dump([], f)
        return {"status": "cleared"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to clear history: {str(e)}")
