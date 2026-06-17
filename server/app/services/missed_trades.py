from typing import List, Optional, Dict
from sqlalchemy.ext.asyncio import AsyncSession
from app.database.models import MissedTrade
from app.repositories import missed_trades as repo
from app.schemas.missed_trades import MissedTradeCreate, MissedTradeConfirmOutcome


async def create_user_missed_trade(
    db: AsyncSession,
    user_id: int,
    session_id: int,
    missed_trade_in: MissedTradeCreate,
) -> MissedTrade:
    """Create a new missed trade entry for a session"""
    missed_trade = MissedTrade(
        user_id=user_id,
        session_id=session_id,
        pair=missed_trade_in.pair,
        date=missed_trade_in.date,
        direction=missed_trade_in.direction,
        strategy=missed_trade_in.strategy,
        session=missed_trade_in.session,
        entry=missed_trade_in.entry,
        sl=missed_trade_in.sl,
        tp=missed_trade_in.tp,
        emotional_state=missed_trade_in.emotional_state,
        reason=missed_trade_in.reason,
        notes=missed_trade_in.notes,
        screenshot=missed_trade_in.screenshot,
        confirmed=False,
    )
    db.add(missed_trade)
    await db.flush()
    return missed_trade


async def get_user_missed_trade(db: AsyncSession, user_id: int, missed_trade_id: int) -> Optional[MissedTrade]:
    """Get a specific missed trade"""
    return await repo.get_missed_trade(db, user_id, missed_trade_id)


async def list_user_missed_trades(
    db: AsyncSession,
    user_id: int,
    session_id: int,
    limit: int = 100,
    offset: int = 0,
) -> List[MissedTrade]:
    """List all missed trades for a user's session"""
    return await repo.list_missed_trades(db, user_id, session_id, limit, offset)


async def confirm_missed_trade_outcome(
    db: AsyncSession,
    user_id: int,
    missed_trade_id: int,
    outcome_in: MissedTradeConfirmOutcome,
) -> Optional[MissedTrade]:
    """Confirm the outcome of a missed trade"""
    missed_trade = await repo.get_missed_trade(db, user_id, missed_trade_id)
    if not missed_trade:
        return None

    missed_trade.confirmed = True
    missed_trade.outcome = outcome_in.outcome
    missed_trade.actual_r = outcome_in.actual_r

    await db.flush()
    return missed_trade


async def delete_user_missed_trade(db: AsyncSession, user_id: int, missed_trade_id: int) -> bool:
    """Delete a missed trade"""
    return await repo.delete_missed_trade(db, user_id, missed_trade_id)


async def get_missed_trade_reason_stats(
    db: AsyncSession,
    user_id: int,
    session_id: int,
) -> Dict[str, int]:
    """Get statistics on why trades were missed for a session"""
    return await repo.get_reason_statistics(db, user_id, session_id)
