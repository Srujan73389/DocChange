from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import convert_to_pdf, convert_from_pdf, ai_intelligence, user_history

app = FastAPI(
    title="DocChange API",
    description="Comprehensive Document Conversion & AI Intelligence Platform",
    version="2.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(convert_to_pdf.router)
app.include_router(convert_from_pdf.router)
app.include_router(ai_intelligence.router)
app.include_router(user_history.router)

@app.get("/")
def root():
    return {
        "status": "online",
        "app": "DocChange Platform Engine API v2.0",
        "endpoints": [
            "/api/convert-to-pdf/*",
            "/api/convert-from-pdf/*",
            "/api/ai/*",
            "/api/history"
        ]
    }
