from __future__ import annotations
from datetime import date, datetime
from typing import Optional, Literal
from pydantic import BaseModel, ConfigDict


class MissedTradeBase(BaseModel):
    pair: str
    date: date
    direction: Literal["Long", "Short"]
    strategy: str
    session: Optional[str] = None
    entry: Optional[float] = None
    sl: Optional[float] = None
    tp: Optional[float] = None
    emotional_state: Optional[str] = None
    reason: str
    notes: Optional[str] = None
    screenshot: Optional[str] = None  # Base64 encoded

    model_config = ConfigDict(from_attributes=True)


class MissedTradeCreate(MissedTradeBase):
    pass


class MissedTradeUpdate(BaseModel):
    emotional_state: Optional[str] = None
    reason: Optional[str] = None
    notes: Optional[str] = None
    screenshot: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)


class MissedTradeConfirmOutcome(BaseModel):
    outcome: Literal["Hit TP", "Hit SL", "Didn't trigger", "Still pending"]
    actual_r: Optional[float] = None

    model_config = ConfigDict(from_attributes=True)


class MissedTradeResponse(MissedTradeBase):
    id: int
    user_id: int
    session_id: int
    confirmed: bool
    outcome: Optional[str] = None
    actual_r: Optional[float] = None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class MissedTradeReasonStats(BaseModel):
    reason: str
    count: int

    model_config = ConfigDict(from_attributes=True)


class MissedTradesStats(BaseModel):
    total_count: int
    confirmed_count: int
    unconfirmed_count: int
    reason_breakdown: list[MissedTradeReasonStats]
    model_config = ConfigDict(from_attributes=True)
