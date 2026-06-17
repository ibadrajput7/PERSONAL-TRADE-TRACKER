from sqlalchemy import Column, Integer, String, Float, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database.base import Base


class PlaybookSetup(Base):
    __tablename__ = "playbook_setups"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    session_id = Column(Integer, ForeignKey("trading_sessions.id", ondelete="CASCADE"), nullable=False, index=True)
    name = Column(String(150), nullable=False)
    market_condition = Column(String(50), nullable=False)  # Trending, Ranging, Volatile, Low volatility
    timeframe = Column(String(20), nullable=False)  # M15, M30, H1, H4, D1
    session = Column(String(50), nullable=False)  # London, New York, Asian, London/NY overlap
    target_rr = Column(Float, nullable=False)
    historical_win_rate = Column(Float, nullable=True)
    entry_rules = Column(Text, nullable=False)
    invalidation = Column(Text, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    user = relationship("User", back_populates="playbook_setups")
    trading_session = relationship("TradingSession", back_populates="playbook_setups")
    trades = relationship("Trade", back_populates="playbook_setup")
