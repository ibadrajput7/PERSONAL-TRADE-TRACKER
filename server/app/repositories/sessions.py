from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.exc import SQLAlchemyError
from app.database.models.sessions import TradingSession
from app.schemas.sessions import TradingSessionCreate, TradingSessionUpdate
from typing import Optional


class SessionRepository:
    """Repository for trading sessions database operations"""

    @staticmethod
    async def create_session(
        db: AsyncSession,
        user_id: int,
        session_data: TradingSessionCreate
    ) -> TradingSession:
        """Create a new trading session"""
        try:
            new_session = TradingSession(
                user_id=user_id,
                name=session_data.name,
                description=session_data.description,
                account_type=session_data.account_type or "live",
                account_balance=session_data.account_balance,
                status="active"
            )
            db.add(new_session)
            await db.commit()
            await db.refresh(new_session)
            return new_session
        except SQLAlchemyError as e:
            await db.rollback()
            raise e

    @staticmethod
    async def get_session_by_id(
        db: AsyncSession,
        session_id: int,
        user_id: int
    ) -> Optional[TradingSession]:
        """Get a specific session by ID (with user ownership validation)"""
        result = await db.execute(
            select(TradingSession).where(
                (TradingSession.id == session_id) & (TradingSession.user_id == user_id)
            )
        )
        return result.scalar_one_or_none()

    @staticmethod
    async def get_sessions_by_user(
        db: AsyncSession,
        user_id: int,
        skip: int = 0,
        limit: int = 10
    ) -> tuple[list[TradingSession], int]:
        """Get all sessions for a user with pagination"""
        # Get total count
        count_result = await db.execute(
            select(TradingSession).where(TradingSession.user_id == user_id)
        )
        total = len(count_result.all())
        
        # Get paginated results
        result = await db.execute(
            select(TradingSession)
            .where(TradingSession.user_id == user_id)
            .order_by(TradingSession.created_at.desc())
            .offset(skip)
            .limit(limit)
        )
        sessions = result.scalars().all()
        return sessions, total

    @staticmethod
    async def update_session(
        db: AsyncSession,
        session_id: int,
        user_id: int,
        update_data: TradingSessionUpdate
    ) -> Optional[TradingSession]:
        """Update a trading session"""
        try:
            session = await SessionRepository.get_session_by_id(db, session_id, user_id)
            if not session:
                return None

            update_dict = update_data.model_dump(exclude_unset=True)
            for key, value in update_dict.items():
                setattr(session, key, value)

            await db.commit()
            await db.refresh(session)
            return session
        except SQLAlchemyError as e:
            await db.rollback()
            raise e

    @staticmethod
    async def delete_session(
        db: AsyncSession,
        session_id: int,
        user_id: int
    ) -> bool:
        """Delete a trading session"""
        try:
            session = await SessionRepository.get_session_by_id(db, session_id, user_id)
            if not session:
                return False

            await db.delete(session)
            await db.commit()
            return True
        except SQLAlchemyError as e:
            await db.rollback()
            raise e
