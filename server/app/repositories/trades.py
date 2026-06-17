from typing import List, Optional
from sqlalchemy.future import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.database.models import Trade, TradeChecklistAnswer


async def get_trade(db: AsyncSession, user_id: int, trade_id: int) -> Optional[Trade]:
    result = await db.execute(
        select(Trade).where(Trade.id == trade_id, Trade.user_id == user_id)
    )
    return result.scalar_one_or_none()


async def list_trades(db: AsyncSession, user_id: int, limit: int = 100, offset: int = 0) -> List[Trade]:
    result = await db.execute(
        select(Trade)
        .where(Trade.user_id == user_id)
        .order_by(Trade.created_at.desc())
        .limit(limit)
        .offset(offset)
    )
    return result.scalars().all()


async def create_trade(db: AsyncSession, trade: Trade, checklist_answers: Optional[List[TradeChecklistAnswer]] = None) -> Trade:
    db.add(trade)
    if checklist_answers:
        trade.checklist_answers.extend(checklist_answers)
    await db.commit()
    await db.refresh(trade)
    return trade
