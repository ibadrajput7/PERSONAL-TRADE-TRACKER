from typing import List
from sqlalchemy.ext.asyncio import AsyncSession
from app.database.models import PlaybookSetup
from app.repositories.playbook import (
    list_playbook_setups_by_session,
    get_playbook_setup,
    create_playbook_setup,
    update_playbook_setup,
    delete_playbook_setup,
)
from app.schemas.playbook import PlaybookSetupCreate, PlaybookSetupUpdate


async def list_user_playbook_setups(
    db: AsyncSession, user_id: int, session_id: int
) -> List[PlaybookSetup]:
    """Get all playbook setups for a specific session"""
    return await list_playbook_setups_by_session(db, user_id, session_id)


async def get_user_playbook_setup(
    db: AsyncSession, user_id: int, session_id: int, setup_id: int
) -> PlaybookSetup | None:
    """Get a specific playbook setup"""
    return await get_playbook_setup(db, user_id, session_id, setup_id)


async def create_user_playbook_setup(
    db: AsyncSession, user_id: int, session_id: int, setup_in: PlaybookSetupCreate
) -> PlaybookSetup:
    """Create a new playbook setup for a session"""
    setup = PlaybookSetup(
        user_id=user_id,
        session_id=session_id,
        name=setup_in.name,
        market_condition=setup_in.market_condition,
        timeframe=setup_in.timeframe,
        session=setup_in.session,
        target_rr=setup_in.target_rr,
        historical_win_rate=setup_in.historical_win_rate,
        entry_rules=setup_in.entry_rules,
        invalidation=setup_in.invalidation,
    )
    return await create_playbook_setup(db, setup)


async def update_user_playbook_setup(
    db: AsyncSession, user_id: int, session_id: int, setup_id: int, setup_in: PlaybookSetupUpdate
) -> PlaybookSetup | None:
    """Update a playbook setup"""
    setup = await get_playbook_setup(db, user_id, session_id, setup_id)
    if not setup:
        return None
    
    updates = setup_in.model_dump(exclude_unset=True)
    return await update_playbook_setup(db, setup, updates)


async def delete_user_playbook_setup(
    db: AsyncSession, user_id: int, session_id: int, setup_id: int
) -> bool:
    """Delete a playbook setup"""
    setup = await get_playbook_setup(db, user_id, session_id, setup_id)
    if not setup:
        return False
    
    await delete_playbook_setup(db, setup)
    return True
