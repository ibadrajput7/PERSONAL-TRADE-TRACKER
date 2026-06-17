from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Dict
from app.database.db import get_db
from app.schemas.missed_trades import (
    MissedTradeCreate,
    MissedTradeResponse,
    MissedTradeConfirmOutcome,
)
from app.services.missed_trades import (
    create_user_missed_trade,
    get_user_missed_trade,
    list_user_missed_trades,
    confirm_missed_trade_outcome,
    delete_user_missed_trade,
    get_missed_trade_reason_stats,
)
from app.core.auth import get_current_user
from app.database.models import User

router = APIRouter(prefix="/v1/missed-trades", tags=["Missed Trades"])


@router.post("/{session_id}", status_code=status.HTTP_201_CREATED)
async def create_missed_trade(
    session_id: int,
    missed_trade_in: MissedTradeCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    missed_trade = await create_user_missed_trade(db, current_user.id, session_id, missed_trade_in)
    await db.commit()
    await db.refresh(missed_trade)
    return {"success": True, "data": MissedTradeResponse.model_validate(missed_trade)}


@router.get("/{session_id}/stats/reasons")
async def get_reason_stats(
    session_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    stats = await get_missed_trade_reason_stats(db, current_user.id, session_id)
    return {"success": True, "data": stats}


@router.get("/{session_id}")
async def list_missed_trades(
    session_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
    limit: int = 100,
    offset: int = 0,
):
    trades = await list_user_missed_trades(db, current_user.id, session_id, limit, offset)
    return {
        "success": True,
        "data": [MissedTradeResponse.model_validate(t) for t in trades]
    }


@router.get("/detail/{missed_trade_id}")
async def get_missed_trade(
    missed_trade_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    missed_trade = await get_user_missed_trade(db, current_user.id, missed_trade_id)
    if not missed_trade:
        raise HTTPException(status_code=404, detail="Missed trade not found")
    return {"success": True, "data": MissedTradeResponse.model_validate(missed_trade)}


@router.patch("/{missed_trade_id}/confirm-outcome")
async def confirm_missed_trade(
    missed_trade_id: int,
    outcome_in: MissedTradeConfirmOutcome,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    missed_trade = await confirm_missed_trade_outcome(db, current_user.id, missed_trade_id, outcome_in)
    if not missed_trade:
        raise HTTPException(status_code=404, detail="Missed trade not found")
    await db.commit()
    await db.refresh(missed_trade)
    return {"success": True, "data": MissedTradeResponse.model_validate(missed_trade)}


@router.delete("/{missed_trade_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_missed_trade(
    missed_trade_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    success = await delete_user_missed_trade(db, current_user.id, missed_trade_id)
    if not success:
        raise HTTPException(status_code=404, detail="Missed trade not found")