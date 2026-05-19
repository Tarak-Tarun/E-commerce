"""
Standardized API response models and utilities
"""
from typing import Any, Optional, Generic, TypeVar, List
from pydantic import BaseModel, Field

T = TypeVar('T')


class SuccessResponse(BaseModel, Generic[T]):
    """Standard success response"""
    success: bool = Field(default=True, description="Indicates if the request was successful")
    message: str = Field(description="Human-readable message")
    data: Optional[T] = Field(default=None, description="Response data")
    
    class Config:
        json_schema_extra = {
            "example": {
                "success": True,
                "message": "Operation completed successfully",
                "data": {"id": 1, "name": "Example"}
            }
        }


class ErrorResponse(BaseModel):
    """Standard error response"""
    success: bool = Field(default=False, description="Indicates if the request was successful")
    message: str = Field(description="Human-readable error message")
    error: Optional[str] = Field(default=None, description="Detailed error information")
    errors: Optional[List[dict]] = Field(default=None, description="List of validation errors")
    
    class Config:
        json_schema_extra = {
            "example": {
                "success": False,
                "message": "Validation error",
                "errors": [
                    {"field": "email", "message": "Invalid email format"}
                ]
            }
        }


class PaginatedResponse(BaseModel, Generic[T]):
    """Paginated response with metadata"""
    success: bool = Field(default=True)
    message: str = Field(default="Data retrieved successfully")
    data: List[T] = Field(description="List of items")
    pagination: dict = Field(description="Pagination metadata")
    
    class Config:
        json_schema_extra = {
            "example": {
                "success": True,
                "message": "Data retrieved successfully",
                "data": [{"id": 1, "name": "Item 1"}],
                "pagination": {
                    "page": 1,
                    "page_size": 10,
                    "total_items": 100,
                    "total_pages": 10,
                    "has_next": True,
                    "has_prev": False
                }
            }
        }


def success_response(
    message: str = "Operation completed successfully",
    data: Any = None
) -> dict:
    """
    Create a standardized success response
    
    Args:
        message: Success message
        data: Response data
        
    Returns:
        Standardized success response dict
    """
    return {
        "success": True,
        "message": message,
        "data": data
    }


def error_response(
    message: str = "An error occurred",
    error: Optional[str] = None,
    errors: Optional[List[dict]] = None
) -> dict:
    """
    Create a standardized error response
    
    Args:
        message: Error message
        error: Detailed error information
        errors: List of validation errors
        
    Returns:
        Standardized error response dict
    """
    response = {
        "success": False,
        "message": message,
    }
    
    if error:
        response["error"] = error
    
    if errors:
        response["errors"] = errors
    
    return response


def paginated_response(
    data: List[Any],
    page: int,
    page_size: int,
    total_items: int,
    message: str = "Data retrieved successfully"
) -> dict:
    """
    Create a standardized paginated response
    
    Args:
        data: List of items
        page: Current page number
        page_size: Items per page
        total_items: Total number of items
        message: Response message
        
    Returns:
        Standardized paginated response dict
    """
    total_pages = (total_items + page_size - 1) // page_size
    
    return {
        "success": True,
        "message": message,
        "data": data,
        "pagination": {
            "page": page,
            "page_size": page_size,
            "total_items": total_items,
            "total_pages": total_pages,
            "has_next": page < total_pages,
            "has_prev": page > 1
        }
    }
