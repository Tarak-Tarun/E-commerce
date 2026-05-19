"""
Pagination utilities
"""
from typing import Generic, TypeVar, List, Optional
from pydantic import BaseModel
from math import ceil

T = TypeVar('T')


class PaginationParams(BaseModel):
    """
    Pagination parameters
    """
    page: int = 1
    page_size: int = 10
    
    @property
    def skip(self) -> int:
        """Calculate skip value"""
        return (self.page - 1) * self.page_size
    
    @property
    def limit(self) -> int:
        """Get limit value"""
        return self.page_size
    
    def validate_params(self):
        """Validate pagination parameters"""
        if self.page < 1:
            self.page = 1
        if self.page_size < 1:
            self.page_size = 10
        if self.page_size > 100:
            self.page_size = 100


class PageMeta(BaseModel):
    """
    Pagination metadata
    """
    page: int
    page_size: int
    total_items: int
    total_pages: int
    has_next: bool
    has_prev: bool


class Page(BaseModel, Generic[T]):
    """
    Paginated response
    """
    items: List[T]
    meta: PageMeta
    
    @classmethod
    def create(
        cls,
        items: List[T],
        total: int,
        page: int,
        page_size: int
    ) -> "Page[T]":
        """
        Create paginated response
        
        Args:
            items: List of items
            total: Total number of items
            page: Current page number
            page_size: Items per page
            
        Returns:
            Page instance
        """
        total_pages = ceil(total / page_size) if page_size > 0 else 0
        
        meta = PageMeta(
            page=page,
            page_size=page_size,
            total_items=total,
            total_pages=total_pages,
            has_next=page < total_pages,
            has_prev=page > 1
        )
        
        return cls(items=items, meta=meta)


def paginate(
    items: List[T],
    total: int,
    page: int = 1,
    page_size: int = 10
) -> Page[T]:
    """
    Create paginated response
    
    Args:
        items: List of items for current page
        total: Total number of items
        page: Current page number
        page_size: Items per page
        
    Returns:
        Paginated response
    """
    return Page.create(items, total, page, page_size)
