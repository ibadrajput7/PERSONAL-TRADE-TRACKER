from typing import List, Optional
from sqlalchemy.future import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.database.models import PlaybookSetup


async def list_playbook_setups_by_session(
    db: AsyncSession, user_id: int, session_id: int
) -> List[PlaybookSetup]:
    """List all playbook setups for a specific session"""
    result = await db.execute(
        select(PlaybookSetup)
        .where(
            PlaybookSetup.user_id == user_id,
            PlaybookSetup.session_id == session_id
        )
        .order_by(PlaybookSetup.created_at.desc())
    )
    return result.scalars().all()


async def get_playbook_setup(
    db: AsyncSession, user_id: int, session_id: int, setup_id: int
) -> Optional[PlaybookSetup]:
    """Get a specific playbook setup by ID (with session & user validation)"""
    result = await db.execute(
        select(PlaybookSetup)
        .where(
            PlaybookSetup.id == setup_id,
            PlaybookSetup.user_id == user_id,
            PlaybookSetup.session_id == session_id
        )
    )
    return result.scalar_one_or_none()


async def create_playbook_setup(db: AsyncSession, setup: PlaybookSetup) -> PlaybookSetup:
    """Create a new playbook setup"""
    db.add(setup)
    await db.commit()
    await db.refresh(setup)
    return setup


async def update_playbook_setup(
    db: AsyncSession, setup: PlaybookSetup, updates: dict
) -> PlaybookSetup:
    """Update a playbook setup with provided data"""
    for key, value in updates.items():
        if value is not None:
            setattr(setup, key, value)
    
    db.add(setup)
    await db.commit()
    await db.refresh(setup)
    return setup


async def delete_playbook_setup(db: AsyncSession, setup: PlaybookSetup) -> None:
    """Delete a playbook setup"""
    await db.delete(setup)
    await db.commit()
