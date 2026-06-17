from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.database.db import get_db
from app.schemas.checklist import (
    ChecklistItemCreate,
    ChecklistItemUpdate,
    ChecklistItemResponse,
)
from app.services.checklist import (
    list_user_checklist_items,
    get_user_checklist_item,
    create_user_checklist_item,
    update_user_checklist_item,
    delete_user_checklist_item,
)
from app.core.auth import get_current_user
from app.database.models import User

router = APIRouter(prefix="/v1/sessions/{session_id}/checklist", tags=["Checklist"])


# Preflight handlers for CORS
@router.options("/items", include_in_schema=False)
async def options_items(session_id: int):
    return {}


@router.options("/items/{item_id}", include_in_schema=False)
async def options_item_detail(session_id: int, item_id: int):
    return {}


@router.post("/items", response_model=ChecklistItemResponse, status_code=status.HTTP_201_CREATED)
async def create_checklist_item(
    session_id: int,
    item_in: ChecklistItemCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Create a new checklist item for a trading session"""
    return await create_user_checklist_item(db, current_user.id, session_id, item_in)


@router.get("/items", response_model=List[ChecklistItemResponse])
async def list_checklist_items(
    session_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get all checklist items for a trading session"""
    return await list_user_checklist_items(db, current_user.id, session_id)


@router.get("/items/{item_id}", response_model=ChecklistItemResponse)
async def get_checklist_item(
    session_id: int,
    item_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get a specific checklist item"""
    item = await get_user_checklist_item(db, current_user.id, session_id, item_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Checklist item not found",
        )
    return item


@router.put("/items/{item_id}", response_model=ChecklistItemResponse)
async def update_checklist_item(
    session_id: int,
    item_id: int,
    item_in: ChecklistItemUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Update a checklist item"""
    item = await update_user_checklist_item(db, current_user.id, session_id, item_id, item_in)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Checklist item not found",
        )
    return item


@router.delete("/items/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_checklist_item(
    session_id: int,
    item_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Delete a checklist item"""
    success = await delete_user_checklist_item(db, current_user.id, session_id, item_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Checklist item not found",
        )
