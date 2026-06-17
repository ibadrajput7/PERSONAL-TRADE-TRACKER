from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text, Float
from sqlalchemy.orm import relationship
from app.database.base import Base
from sqlalchemy.sql import func


class TradingSession(Base):
    __tablename__ = "trading_sessions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    name = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    status = Column(String(50), default="active", nullable=False)  # active, paused, completed, archived
    start_date = Column(DateTime(timezone=True), nullable=False, server_default=func.now())
    end_date = Column(DateTime(timezone=True), nullable=True)
    account_type = Column(String(50), default="live", nullable=False)  # live, demo, propfirm, etc.
    account_balance = Column(Float, nullable=True)  # Current account balance
    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )
    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False
    )

    # Relationships
    user = relationship("User", back_populates="sessions")
    checklist_items = relationship("ChecklistItem", back_populates="session", cascade="all, delete-orphan")
    playbook_setups = relationship("PlaybookSetup", back_populates="trading_session", cascade="all, delete-orphan")
    missed_trades = relationship("MissedTrade", back_populates="trading_session", cascade="all, delete-orphan")
