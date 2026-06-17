from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from app.database.db import get_db
from app.database.models import User
from app.core.auth import get_current_user
from app.services.sessions import SessionService
from app.schemas.sessions import (
    TradingSessionCreate,
    TradingSessionUpdate,
    TradingSessionResponse,
    TradingSessionListResponse
)
from app.schemas.responses import ErrorCode, SuccessResponse
from typing import List

router = APIRouter(prefix="/v1/sessions", tags=["Trading Accounts"])


@router.post(
    "",
    response_model=SuccessResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new trading account"
)
async def create_session(
    session_data: TradingSessionCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Create a new trading account for the authenticated user.
    
    **Request body:**
    - **name**: Account name (required, 1-255 chars)
    - **description**: Optional account description
    - **account_type**: Account type (live, demo, propfirm, paper, other) - default: live
    - **account_balance**: Optional current account balance (must be > 0 if provided)
    
    **Returns:** Created account details
    """
    try:
        new_session = await SessionService.create_session(
            db,
            current_user.id,
            session_data
        )
        return SuccessResponse(
            data=TradingSessionResponse.model_validate(new_session),
            message="Account created successfully"
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create session"
        )


@router.get(
    "",
    response_model=SuccessResponse,
    summary="List all trading accounts for the user"
)
async def list_sessions(
    page: int = Query(1, ge=1, description="Page number (1-indexed)"),
    page_size: int = Query(10, ge=1, le=100, description="Items per page"),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Retrieve all trading accounts for the authenticated user with pagination.
    
    **Query parameters:**
    - **page**: Page number (default: 1)
    - **page_size**: Items per page (default: 10, max: 100)
    
    **Returns:** List of accounts with pagination info
    """
    try:
        sessions, total = await SessionService.list_sessions(
            db,
            current_user.id,
            page,
            page_size
        )
        
        sessions_data = [
            TradingSessionResponse.model_validate(session)
            for session in sessions
        ]
        
        return SuccessResponse(
            data=TradingSessionListResponse(
                sessions=sessions_data,
                total=total,
                page=page,
                page_size=page_size
            ),
            message="Accounts retrieved successfully"
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve sessions"
        )


@router.get(
    "/{session_id}",
    response_model=SuccessResponse,
    summary="Get a specific trading account"
)
async def get_session(
    session_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Retrieve a specific trading account by ID.
    
    **Path parameters:**
    - **session_id**: ID of the account to retrieve
    
    **Returns:** Account details or 404 if not found
    """
    session = await SessionService.get_session(db, session_id, current_user.id)
    
    if not session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Account not found"
        )
    
    return SuccessResponse(
        data=TradingSessionResponse.model_validate(session)
    )


@router.put(
    "/{session_id}",
    response_model=SuccessResponse,
    summary="Update a trading account"
)
async def update_session(
    session_id: int,
    update_data: TradingSessionUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Update a specific trading account.
    
    **Path parameters:**
    - **session_id**: ID of the account to update
    
    **Request body:** Any of the following fields (all optional):
    - **name**: Account name
    - **description**: Account description
    - **status**: Account status (active, paused, completed, archived)
    - **account_type**: Account type (live, demo, propfirm, etc.)
    - **account_balance**: Current account balance
    
    **Returns:** Updated account details or 404 if not found
    """
    session = await SessionService.update_session(db, session_id, current_user.id, update_data)
    
    if not session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Account not found"
        )
    
    return SuccessResponse(
        data=TradingSessionResponse.model_validate(session),
        message="Account updated successfully"
    )


@router.delete(
    "/{session_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete a trading account"
)
async def delete_session(
    session_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Delete a specific trading account.
    
    **Path parameters:**
    - **session_id**: ID of the account to delete
    
    **Returns:** 204 No Content on success or 404 if not found
    """
    deleted = await SessionService.delete_session(db, session_id, current_user.id)
    
    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Account not found"
        )
