# pyrefly: ignore [missing-import]
import sys
import os

# Ensure backend root is in the path for importing packages
current_dir = os.path.dirname(os.path.abspath(__file__))
parent_dir = os.path.dirname(current_dir)
if parent_dir not in sys.path:
    sys.path.insert(0, parent_dir)
if current_dir not in sys.path:
    sys.path.insert(0, current_dir)

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, Dict, Any
from app.config import settings
from app.connector import fetch_board_data
from app.cleaner import clean_deals, clean_work_orders
from app.analytics import compute_kpis, compute_chart_data
from app.agent import ask_agent
from app.report import generate_markdown_report

app = FastAPI(title="FounderAI Backend Services", version="1.0.0")

# Enable CORS for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify frontend domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Input Models
class ConfigUpdate(BaseModel):
    monday_api_token: Optional[str] = ""
    openai_api_key: Optional[str] = ""
    gemini_api_key: Optional[str] = ""
    demo_mode: Optional[bool] = True

class ChatRequest(BaseModel):
    question: str
    deals_board: Optional[str] = "deals_board_1"
    wo_board: Optional[str] = "work_orders_board_1"

class ReportRequest(BaseModel):
    deals_board: Optional[str] = "deals_board_1"
    wo_board: Optional[str] = "work_orders_board_1"

@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "demo_mode": settings.DEMO_MODE,
        "monday_api_configured": bool(settings.MONDAY_API_TOKEN),
        "openai_configured": bool(settings.OPENAI_API_KEY),
        "gemini_configured": bool(settings.GEMINI_API_KEY)
    }

@app.get("/api/data")
async def get_raw_and_cleaned_data(deals_board: str = "deals_board_1", wo_board: str = "work_orders_board_1"):
    try:
        # 1. Fetch raw data
        raw_deals = await fetch_board_data(deals_board)
        raw_wos = await fetch_board_data(wo_board)
        
        # 2. Clean data
        cleaned_deals = clean_deals(raw_deals)
        cleaned_wos = clean_work_orders(raw_wos, cleaned_deals)
        
        # 3. Analytics
        kpis = compute_kpis(cleaned_deals, cleaned_wos)
        chart_data = compute_chart_data(cleaned_deals, cleaned_wos)
        
        return {
            "raw": {
                "deals": raw_deals,
                "work_orders": raw_wos
            },
            "cleaned": {
                "deals": cleaned_deals,
                "work_orders": cleaned_wos
            },
            "kpis": kpis,
            "chart_data": chart_data
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/chat")
async def chat_with_agent(req: ChatRequest):
    try:
        raw_deals = await fetch_board_data(req.deals_board)
        raw_wos = await fetch_board_data(req.wo_board)
        
        cleaned_deals = clean_deals(raw_deals)
        cleaned_wos = clean_work_orders(raw_wos, cleaned_deals)
        
        # Run AI Agent queries
        response_text = await ask_agent(req.question, cleaned_deals, cleaned_wos)
        
        # Recalculate context KPIs & Chart details
        kpis = compute_kpis(cleaned_deals, cleaned_wos)
        chart_data = compute_chart_data(cleaned_deals, cleaned_wos)
        
        return {
            "response": response_text,
            "kpis": kpis,
            "chart_data": chart_data
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/report")
async def generate_report(req: ReportRequest):
    try:
        raw_deals = await fetch_board_data(req.deals_board)
        raw_wos = await fetch_board_data(req.wo_board)
        
        cleaned_deals = clean_deals(raw_deals)
        cleaned_wos = clean_work_orders(raw_wos, cleaned_deals)
        
        kpis = compute_kpis(cleaned_deals, cleaned_wos)
        chart_data = compute_chart_data(cleaned_deals, cleaned_wos)
        
        report_md = generate_markdown_report(kpis, chart_data)
        
        return {
            "report": report_md
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/config")
def update_configurations(req: ConfigUpdate):
    settings.MONDAY_API_TOKEN = req.monday_api_token
    settings.OPENAI_API_KEY = req.openai_api_key
    settings.GEMINI_API_KEY = req.gemini_api_key
    settings.DEMO_MODE = req.demo_mode
    
    # Auto toggle demo mode to true if no monday token is provided
    if not settings.MONDAY_API_TOKEN:
        settings.DEMO_MODE = True
        
    return {
        "message": "Configurations updated successfully",
        "demo_mode": settings.DEMO_MODE,
        "monday_api_configured": bool(settings.MONDAY_API_TOKEN),
        "openai_configured": bool(settings.OPENAI_API_KEY),
        "gemini_configured": bool(settings.GEMINI_API_KEY)
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host=settings.HOST, port=settings.PORT)

