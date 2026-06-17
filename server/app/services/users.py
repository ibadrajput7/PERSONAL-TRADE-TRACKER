from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from app.schemas.users import UserCreate
from app.database.models.users import User
from sqlalchemy.future import select
from app.core.security import hash_password, verify_password
from typing import Optional, Tuple


class UserService:
    """Service for user business logic with error handling"""

    @staticmethod
    async def signup(db: AsyncSession, user_create: UserCreate) -> Tuple[Optional[User], Optional[str]]:
        """
        Register a new user with proper error handling.
        
        Args:
            db: Database session
            user_create: User creation data with validation
            
        Returns:
            Tuple of (User object, error message)
            - (User, None) on success
            - (None, error_message) on failure
        """
        try:
            # Check if email already exists
            result = await db.execute(
                select(User).where(User.email == user_create.email)
            )
            existing_user = result.scalar_one_or_none()

            if existing_user:
                return None, "email_already_exists"

            # Hash password
            hashed_password = hash_password(user_create.password)

            # Create new user
            new_user = User(
                name=user_create.name,
                email=user_create.email,
                password=hashed_password,
                is_active=True,
                is_verified=False
            )

            db.add(new_user)
            await db.commit()
            await db.refresh(new_user)

            return new_user, None

        except IntegrityError as e:
            await db.rollback()
            if "email" in str(e):
                return None, "email_already_exists"
            return None, "database_error"
        except SQLAlchemyError as e:
            await db.rollback()
            return None, "database_error"
        except Exception as e:
            await db.rollback()
            return None, "unknown_error"

    @staticmethod
    async def authenticate_user(
        db: AsyncSession,
        email: str,
        password: str
    ) -> Tuple[Optional[User], Optional[str]]:
        """
        Authenticate user with email and password.
        
        Args:
            db: Database session
            email: User email
            password: User password (plain text)
            
        Returns:
            Tuple of (User object, error message)
            - (User, None) on success
            - (None, error_message) on failure
        """
        try:
            # Find user by email
            result = await db.execute(
                select(User).where(User.email == email)
            )
            user = result.scalar_one_or_none()

            if not user:
                return None, "invalid_credentials"

            if not user.is_active:
                return None, "user_inactive"

            # Verify password
            if not verify_password(password, user.password):
                return None, "invalid_credentials"

            return user, None

        except SQLAlchemyError as e:
            return None, "database_error"
        except Exception as e:
            return None, "unknown_error"

    @staticmethod
    async def get_user_by_id(db: AsyncSession, user_id: int) -> Optional[User]:
        """
        Get user by ID.
        
        Args:
            db: Database session
            user_id: User ID
            
        Returns:
            User object or None if not found
        """
        try:
            result = await db.execute(
                select(User).where(User.id == user_id)
            )
            return result.scalar_one_or_none()
        except SQLAlchemyError:
            return None

    @staticmethod
    async def get_user_by_email(db: AsyncSession, email: str) -> Optional[User]:
        """
        Get user by email.
        
        Args:
            db: Database session
            email: User email
            
        Returns:
            User object or None if not found
        """
        try:
            result = await db.execute(
                select(User).where(User.email == email)
            )
            return result.scalar_one_or_none()
        except SQLAlchemyError:
            return None