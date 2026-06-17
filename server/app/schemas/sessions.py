from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class TradingSessionCreate(BaseModel):
    """Schema for creating a new trading session"""
    name: str = Field(..., min_length=1, max_length=255, description="Account name")
    description: Optional[str] = Field(None, max_length=2000, description="Account description")
    account_type: str = Field(default="live", description="Account type: live, demo, propfirm, etc.")
    account_balance: Optional[float] = Field(None, gt=0, description="Current account balance")

    class Config:
        json_schema_extra = {
            "example": {
                "name": "My Live Trading Account",
                "description": "Main trading account for live trading",
                "account_type": "live",
                "account_balance": 50000.0
            }
        }


class TradingSessionUpdate(BaseModel):
    """Schema for updating a trading session"""
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    description: Optional[str] = Field(None, max_length=2000)
    status: Optional[str] = Field(None, description="Account status: active, paused, completed, archived")
    account_type: Optional[str] = Field(None, description="Account type: live, demo, propfirm, etc.")
    account_balance: Optional[float] = Field(None, gt=0)

    class Config:
        json_schema_extra = {
            "example": {
                "name": "Updated Account Name",
                "description": "Updated description",
                "status": "active",
                "account_type": "live",
                "account_balance": 52500.0
            }
        }


class TradingSessionResponse(BaseModel):
    """Schema for trading session response"""
    id: int
    user_id: int
    name: str
    description: Optional[str]
    status: str
    start_date: datetime
    end_date: Optional[datetime]
    account_type: str
    account_balance: Optional[float]
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
        json_schema_extra = {
            "example": {
                "id": 1,
                "user_id": 1,
                "name": "My Live Trading Account",
                "description": "Main trading account",
                "status": "active",
                "start_date": "2026-06-04T10:00:00Z",
                "end_date": None,
                "account_type": "live",
                "account_balance": 52500.0,
                "created_at": "2026-06-04T10:00:00Z",
                "updated_at": "2026-06-04T10:00:00Z"
            }
        }


class TradingSessionListResponse(BaseModel):
    """Schema for list of trading sessions"""
    sessions: list[TradingSessionResponse]
    total: int
    page: int
    page_size: int

    class Config:
        json_schema_extra = {
            "example": {
                "sessions": [],
                "total": 0,
                "page": 1,
                "page_size": 10
            }
        }
