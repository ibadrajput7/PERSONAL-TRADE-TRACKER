from typing import List, Optional
from sqlalchemy.future import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.database.models import ChecklistItem, TradeChecklistAnswer


async def list_checklist_items_by_session(
    db: AsyncSession, user_id: int, session_id: int
) -> List[ChecklistItem]:
    """List all checklist items for a specific session"""
    result = await db.execute(
        select(ChecklistItem)
        .where(
            ChecklistItem.user_id == user_id,
            ChecklistItem.session_id == session_id
        )
        .order_by(ChecklistItem.created_at.desc())
    )
    return result.scalars().all()


async def get_checklist_item(
    db: AsyncSession, user_id: int, session_id: int, item_id: int
) -> Optional[ChecklistItem]:
    """Get a specific checklist item by ID (with session & user validation)"""
    result = await db.execute(
        select(ChecklistItem)
        .where(
            ChecklistItem.id == item_id,
            ChecklistItem.user_id == user_id,
            ChecklistItem.session_id == session_id
        )
    )
    return result.scalar_one_or_none()


async def create_checklist_item(db: AsyncSession, item: ChecklistItem) -> ChecklistItem:
    """Create a new checklist item"""
    db.add(item)
    await db.commit()
    await db.refresh(item)
    return item


async def update_checklist_item(
    db: AsyncSession, item: ChecklistItem, updates: dict
) -> ChecklistItem:
    """Update a checklist item with provided data"""
    for key, value in updates.items():
        setattr(item, key, value)
    
    db.add(item)
    await db.commit()
    await db.refresh(item)
    return item


async def delete_checklist_item(db: AsyncSession, item: ChecklistItem) -> None:
    """Delete a checklist item"""
    await db.delete(item)
    await db.commit()


async def create_trade_checklist_answers(
    db: AsyncSession,
    answers: List[TradeChecklistAnswer],
) -> None:
    """Create multiple trade checklist answers"""
    db.add_all(answers)
    await db.commit()
