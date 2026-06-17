from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.database.db import get_db
from app.schemas.playbook import (
    PlaybookSetupCreate,
    PlaybookSetupUpdate,
    PlaybookSetupResponse,
)
from app.services.playbook import (
    list_user_playbook_setups,
    get_user_playbook_setup,
    create_user_playbook_setup,
    update_user_playbook_setup,
    delete_user_playbook_setup,
)
from app.core.auth import get_current_user
from app.database.models import User

router = APIRouter(prefix="/v1/sessions/{session_id}/playbook", tags=["Playbook"])


# Preflight handlers for CORS
@router.options("/setups", include_in_schema=False)
async def options_setups(session_id: int):
    return {}


@router.options("/setups/{setup_id}", include_in_schema=False)
async def options_setup_detail(session_id: int, setup_id: int):
    return {}


@router.post("/setups", response_model=PlaybookSetupResponse, status_code=status.HTTP_201_CREATED)
async def create_setup(
    session_id: int,
    setup_in: PlaybookSetupCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Create a new playbook setup for a trading session"""
    return await create_user_playbook_setup(db, current_user.id, session_id, setup_in)


@router.get("/setups", response_model=List[PlaybookSetupResponse])
async def list_setups(
    session_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get all playbook setups for a trading session"""
    return await list_user_playbook_setups(db, current_user.id, session_id)


@router.get("/setups/{setup_id}", response_model=PlaybookSetupResponse)
async def get_setup(
    session_id: int,
    setup_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get a specific playbook setup"""
    setup = await get_user_playbook_setup(db, current_user.id, session_id, setup_id)
    if not setup:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Playbook setup not found",
        )
    return setup


@router.put("/setups/{setup_id}", response_model=PlaybookSetupResponse)
async def update_setup(
    session_id: int,
    setup_id: int,
    setup_in: PlaybookSetupUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Update a playbook setup"""
    setup = await update_user_playbook_setup(db, current_user.id, session_id, setup_id, setup_in)
    if not setup:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Playbook setup not found",
        )
    return setup


@router.delete("/setups/{setup_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_setup(
    session_id: int,
    setup_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Delete a playbook setup"""
    success = await delete_user_playbook_setup(db, current_user.id, session_id, setup_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Playbook setup not found",
        )
