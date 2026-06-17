from datetime import date
from sqlalchemy import (
    Column,
    Integer,
    String,
    Float,
    Date,
    Boolean,
    ForeignKey,
    Text,
    DateTime,
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database.base import Base


class MissedTrade(Base):
    __tablename__ = "missed_trades"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    session_id = Column(Integer, ForeignKey("trading_sessions.id", ondelete="CASCADE"), nullable=False, index=True)

    # Core trade details
    pair = Column(String(50), nullable=False)
    date = Column(Date, nullable=False)
    direction = Column(String(10), nullable=False)
    strategy = Column(String(100), nullable=False)
    session = Column(String(50), nullable=True)  # "Asian", "London", "New York", etc.

    # Price levels
    entry = Column(Float, nullable=True)
    sl = Column(Float, nullable=True)
    tp = Column(Float, nullable=True)

    # Context
    emotional_state = Column(String(50), nullable=True)
    reason = Column(String(200), nullable=False)
    notes = Column(Text, nullable=True)
    screenshot = Column(Text, nullable=True)  # Base64 encoded image

    # Outcome confirmation
    confirmed = Column(Boolean, nullable=False, default=False)
    outcome = Column(String(50), nullable=True)  # "Hit TP", "Hit SL", "Didn't trigger", "Still pending"
    actual_r = Column(Float, nullable=True)  # Actual R result if confirmed

    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    # Relationships
    user = relationship("User", back_populates="missed_trades")
    trading_session = relationship("TradingSession", back_populates="missed_trades")

    # Relationships
    user = relationship("User", back_populates="missed_trades")
