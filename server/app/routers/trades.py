from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.database.db import get_db
from app.schemas.trades import TradeCreate, TradeResponse
from app.services.trades import create_user_trade, get_trade_by_id, list_user_trades
from app.core.auth import get_current_user
from app.database.models import User

router = APIRouter(prefix="/v1/trades", tags=["Trades"])


@router.post("/", response_model=TradeResponse, status_code=status.HTTP_201_CREATED)
async def create_trade(
    trade_in: TradeCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    trade = await create_user_trade(db, current_user.id, trade_in)
    return trade


@router.get("/", response_model=List[TradeResponse])
async def list_trades(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
    limit: int = 100,
    offset: int = 0,
):
    return await list_user_trades(db, current_user.id, limit, offset)


@router.get("/{trade_id}", response_model=TradeResponse)
async def get_trade(
    trade_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    trade = await get_trade_by_id(db, current_user.id, trade_id)
    if not trade:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Trade not found")
    return trade
