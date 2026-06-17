from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.database.db import get_db
from app.schemas.dashboard import DashboardSummary
from app.services.dashboard import get_dashboard_summary
from app.core.auth import get_current_user
from app.database.models import User

router = APIRouter(prefix="/v1/dashboard", tags=["Dashboard"])


@router.get("/summary", response_model=DashboardSummary)
async def summary(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return await get_dashboard_summary(db, current_user.id)
