from sqlalchemy import Column, Integer, String, Boolean, DateTime
from sqlalchemy.orm import relationship
from app.database.base import Base
from sqlalchemy.sql import func


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(255), nullable=False, unique=True, index=True)
    password = Column(String(255), nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    is_verified = Column(Boolean, default=False, nullable=False)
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
    trades = relationship("Trade", back_populates="user", cascade="all, delete-orphan")
    playbook_setups = relationship("PlaybookSetup", back_populates="user", cascade="all, delete-orphan")
    checklist_items = relationship("ChecklistItem", back_populates="user", cascade="all, delete-orphan")
    sessions = relationship("TradingSession", back_populates="user", cascade="all, delete-orphan")
    missed_trades = relationship("MissedTrade", back_populates="user", cascade="all, delete-orphan")
