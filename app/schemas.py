from pydantic import BaseModel, EmailStr
from typing import Optional
from enum import Enum
from datetime import datetime


# ==========================================================
# ENUMS
# ==========================================================
class AssetType(str, Enum):
    """Defines allowed asset types."""
    domain = "domain"
    ip = "ip"
    website = "website"


class Severity(str, Enum):
    """Defines severity levels for vulnerabilities."""
    low = "low"
    medium = "medium"
    high = "high"
    critical = "critical"


# ==========================================================
# TENANT SCHEMAS
# ==========================================================
class TenantCreate(BaseModel):
    """Schema for creating a new tenant."""
    name: str
    contact_email: EmailStr


class TenantOut(BaseModel):
    """Schema for returning tenant information."""
    id: str
    name: str
    contact_email: EmailStr

    class Config:
        from_attributes = True  # Allows ORM objects to be returned directly


# ==========================================================
# ASSET SCHEMAS
# ==========================================================
class AssetCreate(BaseModel):
    """Schema for creating a new asset."""
    tenant_id: str
    name: Optional[str] = None
    type: AssetType
    value: str
    is_active: bool = True
    last_scan: Optional[datetime] = None


class AssetOut(BaseModel):
    """Schema for returning asset information."""
    id: str
    tenant_id: str
    name: Optional[str] = None
    type: AssetType
    value: str
    cms_type: Optional[str] = None
    is_active: bool
    last_scan: Optional[datetime] = None

    class Config:
        from_attributes = True


# ==========================================================
# SCAN SCHEMAS
# ==========================================================
class ScanCreate(BaseModel):
    """Schema for starting a new scan."""
    tenant_id: str


class ScanOut(BaseModel):
    """Schema for returning scan information."""
    id: str
    tenant_id: str
    status: str
    total_findings: int
    highest_risk_score: float
    started_at: Optional[datetime] = None  # Timestamp of scan start
    finished_at: Optional[datetime] = None  # Timestamp of scan completion

    class Config:
        from_attributes = True


# ==========================================================
# FINDING SCHEMAS
# ==========================================================
class FindingOut(BaseModel):
    """Schema for returning vulnerability or finding details."""
    id: str
    scan_id: str
    asset_id: Optional[str] = None
    tenant_id: Optional[str] = None
    source: Optional[str] = None
    category: Optional[str] = None
    title: str
    description: Optional[str] = None
    severity: Severity
    risk_score: float
    recommendation: Optional[str] = None  # Suggests how to fix the issue
    created_at: datetime

    class Config:
        from_attributes = True


# ==========================================================
# USER SCHEMAS
# ==========================================================
class UserBase(BaseModel):
    """Base user schema."""
    email: str


class UserCreate(UserBase):
    """Schema for user registration."""
    password: str
    tenant_id: str


class UserLogin(BaseModel):
    """Schema for user login."""
    email: str
    password: str
