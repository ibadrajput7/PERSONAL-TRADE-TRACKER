from app.core.utils import calculate_rr
from app.schemas.rr import RRCalculationRequest


def calculate_rr_from_request(request: RRCalculationRequest) -> dict:
    return calculate_rr(
        balance=request.balance,
        risk_pct=request.risk_pct,
        pair=request.pair,
        direction=request.direction,
        entry=request.entry,
        stop_loss=request.stop_loss,
        take_profit=request.take_profit,
        pip_value=request.pip_value,
    )
