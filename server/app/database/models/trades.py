from datetime import date, time
from sqlalchemy import (
    Column,
    Integer,
    String,
    Float,
    Date,
    Time,
    Boolean,
    ForeignKey,
    Text,
    JSON,
    DateTime,
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database.base import Base


class Trade(Base):
    __tablename__ = "trades"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    playbook_setup_id = Column(Integer, ForeignKey("playbook_setups.id", ondelete="SET NULL"), nullable=True, index=True)

    pair = Column(String(50), nullable=False)
    date = Column(Date, nullable=False)
    time = Column(Time, nullable=True)
    session = Column(String(50), nullable=False)
    direction = Column(String(10), nullable=False)
    strategy = Column(String(100), nullable=False)
    timeframe = Column(String(20), nullable=False)

    trend_state = Column(String(50), nullable=True)
    volatility = Column(String(50), nullable=True)
    market_bias = Column(String(50), nullable=True)
    trade_grade = Column(String(10), nullable=True)
    trade_source = Column(String(50), nullable=True)

    entry = Column(Float, nullable=False)
    exit = Column(Float, nullable=False)
    sl = Column(Float, nullable=True)
    tp = Column(Float, nullable=True)
    mfe = Column(Float, nullable=True)
    mae = Column(Float, nullable=True)
    duration_min = Column(Integer, nullable=True)
    lots = Column(Float, nullable=False)
    pip_value = Column(Float, nullable=False)
    fees = Column(Float, nullable=False, default=0.0)
    balance = Column(Float, nullable=True)

    outcome = Column(String(20), nullable=False)
    followed_plan = Column(String(20), nullable=True)
    outcome_vs_plan = Column(String(100), nullable=True)
    mistake = Column(String(100), nullable=True)

    thesis = Column(Text, nullable=True)
    notes = Column(Text, nullable=True)
    lesson = Column(String(255), nullable=True)

    mood = Column(String(50), nullable=True)
    rating = Column(Integer, nullable=True)
    conviction = Column(Integer, nullable=True)
    energy = Column(Integer, nullable=True)
    risk_accepted = Column(Boolean, nullable=True)
    readiness_score = Column(Integer, nullable=True)
    post_feeling = Column(String(100), nullable=True)
    emotional_intensity = Column(Integer, nullable=True)

    moved_sl = Column(Boolean, nullable=False, default=False)
    added_to_loser = Column(Boolean, nullable=False, default=False)
    cut_tp_short = Column(Boolean, nullable=False, default=False)
    closed_early = Column(Boolean, nullable=False, default=False)
    watched_ticks = Column(Boolean, nullable=False, default=False)
    followed_exit = Column(Boolean, nullable=False, default=False)

    discipline = Column(Integer, nullable=True)
    patience = Column(Integer, nullable=True)
    confidence = Column(Integer, nullable=True)

    tags = Column(JSON, nullable=True, default=list)
    checklist_score = Column(Float, nullable=True)
    shot_count = Column(Integer, nullable=True)
    pnl = Column(Float, nullable=True)
    risk_amount = Column(Float, nullable=True)
    planned_rr = Column(Float, nullable=True)
    r = Column(Float, nullable=True)
    exit_eff = Column(Float, nullable=True)
    process_score = Column(Integer, nullable=True)
    process_grade = Column(String(10), nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    user = relationship("User", back_populates="trades")
    playbook_setup = relationship("PlaybookSetup", back_populates="trades")
    checklist_answers = relationship("TradeChecklistAnswer", back_populates="trade", cascade="all, delete-orphan")
