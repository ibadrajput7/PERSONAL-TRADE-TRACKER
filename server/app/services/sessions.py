from sqlalchemy.ext.asyncio import AsyncSession
from app.repositories.sessions import SessionRepository
from app.schemas.sessions import TradingSessionCreate, TradingSessionUpdate
from app.database.models.sessions import TradingSession
from typing import Optional, Tuple


class SessionService:
    """Service for trading session business logic"""

    @staticmethod
    async def create_session(
        db: AsyncSession,
        user_id: int,
        session_data: TradingSessionCreate
    ) -> TradingSession:
        """
        Create a new trading session for a user.
        
        Args:
            db: Database session
            user_id: ID of the user creating the session
            session_data: Session creation data
            
        Returns:
            Created TradingSession object
        """
        return await SessionRepository.create_session(db, user_id, session_data)

    @staticmethod
    async def get_session(
        db: AsyncSession,
        session_id: int,
        user_id: int
    ) -> Optional[TradingSession]:
        """
        Get a specific trading session.
        
        Args:
            db: Database session
            session_id: ID of the session to retrieve
            user_id: ID of the user (for ownership validation)
            
        Returns:
            TradingSession object or None if not found
        """
        return await SessionRepository.get_session_by_id(db, session_id, user_id)

    @staticmethod
    async def list_sessions(
        db: AsyncSession,
        user_id: int,
        page: int = 1,
        page_size: int = 10
    ) -> Tuple[list[TradingSession], int]:
        """
        List all trading sessions for a user with pagination.
        
        Args:
            db: Database session
            user_id: ID of the user
            page: Page number (1-indexed)
            page_size: Number of items per page
            
        Returns:
            Tuple of (sessions list, total count)
        """
        # Validate pagination parameters
        if page < 1:
            page = 1
        if page_size < 1 or page_size > 100:
            page_size = 10

        skip = (page - 1) * page_size
        return await SessionRepository.get_sessions_by_user(db, user_id, skip, page_size)

    @staticmethod
    async def update_session(
        db: AsyncSession,
        session_id: int,
        user_id: int,
        update_data: TradingSessionUpdate
    ) -> Optional[TradingSession]:
        """
        Update a trading session.
        
        Args:
            db: Database session
            session_id: ID of the session to update
            user_id: ID of the user (for ownership validation)
            update_data: Session update data
            
        Returns:
            Updated TradingSession object or None if not found
        """
        return await SessionRepository.update_session(db, session_id, user_id, update_data)

    @staticmethod
    async def delete_session(
        db: AsyncSession,
        session_id: int,
        user_id: int
    ) -> bool:
        """
        Delete a trading session.
        
        Args:
            db: Database session
            session_id: ID of the session to delete
            user_id: ID of the user (for ownership validation)
            
        Returns:
            True if deleted successfully, False if not found
        """
        return await SessionRepository.delete_session(db, session_id, user_id)
