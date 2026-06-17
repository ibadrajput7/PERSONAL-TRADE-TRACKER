from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.routers.users import router as user_router
from app.routers.trades import router as trade_router
from app.routers.missed_trades import router as missed_trades_router
from app.routers.playbook import router as playbook_router
from app.routers.checklist import router as checklist_router
from app.routers.rr import router as rr_router
from app.routers.dashboard import router as dashboard_router
from app.routers.sessions import router as sessions_router

app = FastAPI(
    title="Personal Trade Tracker API",
    version="1.0.0",
    description="SaaS-ready trading journal and analytics platform",
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
)

# Configure CORS with proper preflight handling
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "*"
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH", "HEAD"],
    allow_headers=["*"],
    expose_headers=["*"],
    max_age=600,
)


@app.get("/", tags=["Health"])
def read_root():
    """Root endpoint"""
    return {
        "name": "Personal Trade Tracker API",
        "version": "1.0.0",
        "status": "active"
    }


@app.get("/health", tags=["Health"])
def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "service": "Personal Trade Tracker API"}


# Include routers
app.include_router(user_router)
app.include_router(sessions_router)
app.include_router(trade_router)
app.include_router(missed_trades_router)
app.include_router(playbook_router)
app.include_router(checklist_router)
app.include_router(rr_router)
app.include_router(dashboard_router)