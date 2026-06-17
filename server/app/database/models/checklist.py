from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database.base import Base


class ChecklistItem(Base):
    __tablename__ = "checklist_items"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    session_id = Column(Integer, ForeignKey("trading_sessions.id", ondelete="CASCADE"), nullable=False, index=True)
    text = Column(String(255), nullable=False)
    importance = Column(String(20), nullable=False, default="must to have")  # 'must' or 'nice'
    is_active = Column(Boolean, nullable=False, default=True)
    meta = Column(JSON, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    user = relationship("User", back_populates="checklist_items")
    session = relationship("TradingSession", back_populates="checklist_items")
    trade_answers = relationship("TradeChecklistAnswer", back_populates="checklist_item", cascade="all, delete-orphan")


class TradeChecklistAnswer(Base):
    __tablename__ = "trade_checklist_answers"

    id = Column(Integer, primary_key=True, index=True)
    trade_id = Column(Integer, ForeignKey("trades.id", ondelete="CASCADE"), nullable=False, index=True)
    checklist_item_id = Column(Integer, ForeignKey("checklist_items.id", ondelete="CASCADE"), nullable=False, index=True)
    passed = Column(Boolean, nullable=False)

    trade = relationship("Trade", back_populates="checklist_answers")
    checklist_item = relationship("ChecklistItem", back_populates="trade_answers")
