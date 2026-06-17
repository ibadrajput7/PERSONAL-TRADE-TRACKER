from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.database.db import get_db
from app.schemas.rr import RRCalculationRequest, RRCalculationResponse
from app.services.rr import calculate_rr_from_request
from app.core.auth import get_current_user
from app.database.models import User

router = APIRouter(prefix="/v1/rr", tags=["RiskReward"])


@router.post("/calculate", response_model=RRCalculationResponse)
async def calculate_rr(
    request: RRCalculationRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return calculate_rr_from_request(request)
