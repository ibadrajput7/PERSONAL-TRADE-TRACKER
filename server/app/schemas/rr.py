from __future__ import annotations
from typing import Literal
from pydantic import BaseModel, ConfigDict


class RRCalculationRequest(BaseModel):
    balance: float
    risk_pct: float
    pair: str
    direction: Literal["Long", "Short"]
    entry: float
    stop_loss: float
    take_profit: float
    pip_value: float

    model_config = ConfigDict(from_attributes=True)


class RRCalculationResponse(BaseModel):
    risk_amount: float
    sl_pips: float
    tp_pips: float
    lot_size: float
    reward_amount: float
    rr_ratio: float
    min_win_rate: float

    model_config = ConfigDict(from_attributes=True)
