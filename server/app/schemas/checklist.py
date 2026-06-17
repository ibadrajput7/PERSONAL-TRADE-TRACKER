from __future__ import annotations
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict, Field


class ChecklistItemBase(BaseModel):
    text: str = Field(..., min_length=1, max_length=255, description="Checklist criterion text")
    importance: str = Field(default="must", description="'must' or 'nice'")
    is_active: bool = Field(default=True)

    model_config = ConfigDict(from_attributes=True)


class ChecklistItemCreate(ChecklistItemBase):
    pass


class ChecklistItemUpdate(BaseModel):
    text: Optional[str] = Field(None, min_length=1, max_length=255)
    importance: Optional[str] = Field(None)
    is_active: Optional[bool] = None

    model_config = ConfigDict(from_attributes=True)


class ChecklistItemResponse(ChecklistItemBase):
    id: int
    user_id: int
    session_id: int
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class TradeChecklistAnswerResponse(BaseModel):
    id: int
    trade_id: int
    checklist_item_id: int
    passed: bool

    model_config = ConfigDict(from_attributes=True)
