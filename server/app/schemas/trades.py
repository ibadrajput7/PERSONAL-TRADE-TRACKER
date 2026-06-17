from __future__ import annotations
from datetime import date, time, datetime
from typing import List, Optional, Literal
from pydantic import BaseModel, ConfigDict, Field


class TradeChecklistAnswerCreate(BaseModel):
    checklist_item_id: int
    passed: bool
    model_config = ConfigDict(from_attributes=True)


class TradeBase(BaseModel):
    pair: str
    date: date
    time: Optional[time]
    session: str
    direction: Literal["Long", "Short"]
    strategy: str
    timeframe: str
    playbook_setup_id: Optional[int]
    entry: float
    exit: float
    sl: Optional[float]
    tp: Optional[float]
    mfe: Optional[float]
    mae: Optional[float]
    duration_min: Optional[int]
    lots: float
    pip_value: float
    fees: float = 0.0
    balance: Optional[float]
    outcome: Literal["Win", "Loss", "Break even"]
    followed_plan: Optional[Literal["Yes", "No", "Partial"]]
    outcome_vs_plan: Optional[str]
    mistake: Optional[str]
    thesis: Optional[str]
    notes: Optional[str]
    lesson: Optional[str]
    mood: Optional[str]
    rating: Optional[int]
    conviction: Optional[int]
    energy: Optional[int]
    risk_accepted: Optional[bool]
    readiness_score: Optional[int]
    post_feeling: Optional[str]
    emotional_intensity: Optional[int]
    moved_sl: bool = False
    added_to_loser: bool = False
    cut_tp_short: bool = False
    closed_early: bool = False
    watched_ticks: bool = False
    followed_exit: bool = False
    discipline: Optional[int]
    patience: Optional[int]
    confidence: Optional[int]
    tags: List[str] = Field(default_factory=list)

    model_config = ConfigDict(from_attributes=True)


class TradeCreate(TradeBase):
    checklist_answers: List[TradeChecklistAnswerCreate] = Field(default_factory=list)

    model_config = ConfigDict(from_attributes=True)


class TradeResponse(TradeBase):
    id: int
    user_id: int
    checklist_score: Optional[float]
    shot_count: Optional[int]
    pnl: Optional[float]
    risk_amount: Optional[float]
    planned_rr: Optional[float]
    r: Optional[float]
    exit_eff: Optional[float]
    process_score: Optional[int]
    process_grade: Optional[str]
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
