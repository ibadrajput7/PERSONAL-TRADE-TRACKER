from __future__ import annotations
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict, Field


class PlaybookSetupBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=150)
    market_condition: str = Field(..., description="Trending, Ranging, Volatile, Low volatility")
    timeframe: str = Field(..., description="M15, M30, H1, H4, D1")
    session: str = Field(..., description="London, New York, Asian, London/NY overlap")
    target_rr: float = Field(..., gt=0, description="Target Risk-Reward ratio")
    historical_win_rate: Optional[float] = Field(None, ge=0, le=100)
    entry_rules: str = Field(..., min_length=1)
    invalidation: str = Field(..., min_length=1)

    model_config = ConfigDict(from_attributes=True)


class PlaybookSetupCreate(PlaybookSetupBase):
    pass


class PlaybookSetupUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=150)
    market_condition: Optional[str] = None
    timeframe: Optional[str] = None
    session: Optional[str] = None
    target_rr: Optional[float] = Field(None, gt=0)
    historical_win_rate: Optional[float] = Field(None, ge=0, le=100)
    entry_rules: Optional[str] = Field(None, min_length=1)
    invalidation: Optional[str] = Field(None, min_length=1)

    model_config = ConfigDict(from_attributes=True)


class PlaybookSetupResponse(PlaybookSetupBase):
    id: int
    user_id: int
    session_id: int
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
