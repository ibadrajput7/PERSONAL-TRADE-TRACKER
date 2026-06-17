from fastapi import APIRouter, Depends, HTTPException, status
from app.schemas.users import UserCreate, UserResponse, TokenResponse
from sqlalchemy.ext.asyncio import AsyncSession
from app.database.db import get_db
from app.services.users import UserService
from fastapi.security import OAuth2PasswordRequestForm
from app.core.auth import create_access_token, get_current_user
from app.database.models import User
from app.schemas.responses import ErrorCode, SuccessResponse, ErrorResponse

router = APIRouter(prefix="/v1/auth", tags=["Authentication"])


@router.post(
    "/signup",
    response_model=SuccessResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Register a new user"
)
async def signup_router(user: UserCreate, db: AsyncSession = Depends(get_db)):
    """
    Register a new user account.
    
    **Request body:**
    - **name**: Full name (required)
    - **email**: Email address (required, must be unique)
    - **password**: Password (required, must meet security requirements)
      - Minimum 8 characters
      - At least 1 uppercase letter
      - At least 1 lowercase letter
      - At least 1 digit
      - At least 1 special character
    
    **Returns:**
    - 201: User created successfully with user details
    - 400: Validation error (password requirements, invalid email)
    - 409: Email already exists
    - 500: Server error
    """
    try:
        result, error = await UserService.signup(db, user)
        
        if error == "email_already_exists":
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Email already registered"
            )
        elif error:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to create user account"
            )

        return SuccessResponse(
            data=UserResponse.model_validate(result),
            message="Account created successfully"
        )
    
    except HTTPException:
        raise
    except ValueError as e:
        # Pydantic validation error
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An unexpected error occurred"
        )


@router.post(
    "/login",
    response_model=SuccessResponse,
    summary="Login user and get access token"
)
async def login_router(
    user_data: OAuth2PasswordRequestForm = Depends(),
    db: AsyncSession = Depends(get_db)
):
    """
    Authenticate user and return access token.
    
    **Request body (form data):**
    - **username**: Email address (required)
    - **password**: Password (required)
    
    **Returns:**
    - 200: Successfully authenticated with access token
    - 401: Invalid credentials
    - 500: Server error
    """
    try:
        user, error = await UserService.authenticate_user(
            db,
            email=user_data.username,
            password=user_data.password
        )
        
        if error == "invalid_credentials":
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password"
            )
        elif error == "user_inactive":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="User account is inactive"
            )
        elif error:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Authentication failed"
            )

        # Generate access token
        access_token = create_access_token({"sub": user.email})
        
        return SuccessResponse(
            data=TokenResponse(
                access_token=access_token,
                token_type="bearer"
            ),
            message="Login successful"
        )
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An unexpected error occurred during login"
        )


@router.get(
    "/me",
    response_model=SuccessResponse,
    summary="Get current user details"
)
async def get_current_user_details(
    current_user: User = Depends(get_current_user)
):
    """
    Retrieve the current authenticated user's details.
    
    **Authentication:** Required (Bearer token)
    
    **Returns:**
    - 200: Current user details
    - 401: Invalid or expired token
    """
    return SuccessResponse(
        data=UserResponse.model_validate(current_user)
    )


@router.post(
    "/logout",
    response_model=SuccessResponse,
    status_code=status.HTTP_200_OK,
    summary="Logout user"
)
async def logout(
    current_user: User = Depends(get_current_user)
):
    """
    Logout the current user (client-side token deletion recommended).
    
    **Authentication:** Required (Bearer token)
    
    **Returns:**
    - 200: Successfully logged out
    """
    return SuccessResponse(message="Logged out successfully")