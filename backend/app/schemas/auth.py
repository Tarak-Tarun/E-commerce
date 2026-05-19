from pydantic import BaseModel, EmailStr, Field, field_validator
from typing import Optional
from datetime import datetime


class UserBase(BaseModel):
    """Base user schema"""
    name: str = Field(..., min_length=2, max_length=100, description="User's full name")
    email: EmailStr = Field(..., description="User's email address")


class UserCreate(UserBase):
    """User creation schema"""
    password: str = Field(..., min_length=8, max_length=72, description="User password (8-72 characters)")
    role: Optional[str] = Field(default="user", description="User role (user, seller, admin)")
    
    @field_validator('password')
    @classmethod
    def validate_password(cls, v: str) -> str:
        """Validate password meets requirements"""
        if not v or not isinstance(v, str):
            raise ValueError('Password must be a non-empty string')
        
        # Ensure password is within bcrypt's 72 byte limit
        if len(v.encode('utf-8')) > 72:
            raise ValueError('Password is too long (max 72 bytes)')
        
        # Check for at least one letter and one number
        if not any(c.isalpha() for c in v):
            raise ValueError('Password must contain at least one letter')
        
        if not any(c.isdigit() for c in v):
            raise ValueError('Password must contain at least one number')
        
        return v
    
    @field_validator('role')
    @classmethod
    def validate_role(cls, v: Optional[str]) -> str:
        """Validate and normalize role"""
        if not v:
            return "user"
        
        v = v.lower().strip()
        valid_roles = ["user", "seller", "admin"]
        
        if v not in valid_roles:
            raise ValueError(f'Role must be one of: {", ".join(valid_roles)}')
        
        return v


class UserLogin(BaseModel):
    """User login schema"""
    email: EmailStr = Field(..., description="User's email address")
    password: str = Field(..., description="User password")
    
    @field_validator('password')
    @classmethod
    def validate_password(cls, v: str) -> str:
        """Ensure password is a string"""
        if not v or not isinstance(v, str):
            raise ValueError('Password must be a non-empty string')
        return v


class UserResponse(UserBase):
    """User response schema"""
    id: str
    role: str
    is_active: bool
    is_verified: bool
    created_at: datetime
    
    class Config:
        from_attributes = True


class TokenResponse(BaseModel):
    """Token response schema"""
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: UserResponse


class TokenPayload(BaseModel):
    """JWT token payload schema"""
    sub: str  # user_id
    email: Optional[str] = None
    role: Optional[str] = None
    exp: Optional[datetime] = None


class RefreshTokenRequest(BaseModel):
    """Refresh token request schema"""
    refresh_token: str = Field(..., description="Refresh token")
