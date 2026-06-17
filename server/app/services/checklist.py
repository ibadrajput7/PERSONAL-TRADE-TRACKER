from typing import List
from sqlalchemy.ext.asyncio import AsyncSession
from app.database.models import ChecklistItem
from app.repositories.checklist import (
    list_checklist_items_by_session,
    get_checklist_item,
    create_checklist_item,
    update_checklist_item,
    delete_checklist_item,
)
from app.schemas.checklist import ChecklistItemCreate, ChecklistItemUpdate


async def list_user_checklist_items(
    db: AsyncSession, user_id: int, session_id: int
) -> List[ChecklistItem]:
    """Get all checklist items for a specific session"""
    return await list_checklist_items_by_session(db, user_id, session_id)


async def get_user_checklist_item(
    db: AsyncSession, user_id: int, session_id: int, item_id: int
) -> ChecklistItem | None:
    """Get a specific checklist item"""
    return await get_checklist_item(db, user_id, session_id, item_id)


async def create_user_checklist_item(
    db: AsyncSession, user_id: int, session_id: int, item_in: ChecklistItemCreate
) -> ChecklistItem:
    """Create a new checklist item for a session"""
    item = ChecklistItem(
        user_id=user_id,
        session_id=session_id,
        text=item_in.text,
        importance=item_in.importance,
        is_active=item_in.is_active,
    )
    return await create_checklist_item(db, item)


async def update_user_checklist_item(
    db: AsyncSession, user_id: int, session_id: int, item_id: int, item_in: ChecklistItemUpdate
) -> ChecklistItem | None:
    """Update a checklist item"""
    item = await get_checklist_item(db, user_id, session_id, item_id)
    if not item:
        return None
    
    updates = item_in.model_dump(exclude_unset=True)
    return await update_checklist_item(db, item, updates)


async def delete_user_checklist_item(
    db: AsyncSession, user_id: int, session_id: int, item_id: int
) -> bool:
    """Delete a checklist item"""
    item = await get_checklist_item(db, user_id, session_id, item_id)
    if not item:
        return False
    
    await delete_checklist_item(db, item)
    return True
