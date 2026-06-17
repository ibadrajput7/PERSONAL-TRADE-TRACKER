from typing import List, Optional
from sqlalchemy.future import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import and_, desc
from app.database.models import MissedTrade


async def get_missed_trade(db: AsyncSession, user_id: int, missed_trade_id: int) -> Optional[MissedTrade]:
    result = await db.execute(
        select(MissedTrade).where(
            and_(
                MissedTrade.id == missed_trade_id,
                MissedTrade.user_id == user_id
            )
        )
    )
    return result.scalar_one_or_none()


async def list_missed_trades(
    db: AsyncSession,
    user_id: int,
    session_id: int,
    limit: int = 100,
    offset: int = 0
) -> List[MissedTrade]:
    result = await db.execute(
        select(MissedTrade)
        .where(
            and_(
                MissedTrade.user_id == user_id,
                MissedTrade.session_id == session_id
            )
        )
        .order_by(desc(MissedTrade.created_at))
        .limit(limit)
        .offset(offset)
    )
    return result.scalars().all()


async def create_missed_trade(db: AsyncSession, missed_trade: MissedTrade) -> MissedTrade:
    db.add(missed_trade)
    await db.commit()
    await db.refresh(missed_trade)
    return missed_trade


async def update_missed_trade(db: AsyncSession, missed_trade: MissedTrade) -> MissedTrade:
    await db.merge(missed_trade)
    await db.commit()
    await db.refresh(missed_trade)
    return missed_trade


async def delete_missed_trade(db: AsyncSession, user_id: int, missed_trade_id: int) -> bool:
    missed_trade = await get_missed_trade(db, user_id, missed_trade_id)
    if not missed_trade:
        return False
    await db.delete(missed_trade)
    await db.commit()
    return True


async def get_reason_statistics(db: AsyncSession, user_id: int, session_id: int) -> dict:
    """Get count of missed trades by reason for a specific session"""
    result = await db.execute(
        select(MissedTrade.reason, MissedTrade.id)
        .where(
            and_(
                MissedTrade.user_id == user_id,
                MissedTrade.session_id == session_id
            )
        )
    )
    rows = result.all()
    
    reason_counts = {}
    for reason, _ in rows:
        reason_counts[reason] = reason_counts.get(reason, 0) + 1
    
    return reason_counts
