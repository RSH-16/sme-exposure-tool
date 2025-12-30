import uuid
import enum
from datetime import datetime
from sqlalchemy import (
    Column,
    String,
    Boolean,
    ForeignKey,
    DateTime,
    Integer,
    Enum as SqlEnum,
    Float,
)
from sqlalchemy.orm import relationship
from .database import Base


# ==========================================================
# Enum Definitions
# ==========================================================
class Severity(enum.Enum):
    """Defines severity levels for vulnerabilities."""
    low = "low"
    medium = "medium"
    high = "high"
    critical = "critical"


# ==========================================================
# Tenants
# ==========================================================
class Tenant(Base):
    """Represents an organization or client owning assets."""
    __tablename__ = "tenants"

    id = Column(String, primary_key=True, index=True)
    name = Column(String, nullable=False)
    contact_email = Column(String, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    assets = relationship("Asset", back_populates="tenant", cascade="all, delete-orphan")
    scans = relationship("Scan", back_populates="tenant", cascade="all, delete-orphan")
    users = relationship("User", backref="tenant")


# ==========================================================
# Assets
# ==========================================================
class Asset(Base):
    """Represents a digital asset such as domain, IP, or website."""
    __tablename__ = "assets"

    id = Column(String, primary_key=True, index=True)
    tenant_id = Column(String, ForeignKey("tenants.id"), nullable=False)
    name = Column(String, nullable=False)
    type = Column(SqlEnum("domain", "ip", "website", name="asset_type"), nullable=False)
    value = Column(String, nullable=False)
    cms_type = Column(String, nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    last_scan = Column(DateTime, nullable=True)  # Stores timestamp of last scan

    # Relationships
    tenant = relationship("Tenant", back_populates="assets")
    findings = relationship("Finding", back_populates="asset", cascade="all, delete-orphan")


# ==========================================================
# Scans
# ==========================================================
class Scan(Base):
    """Represents a security scan performed for a tenant."""
    __tablename__ = "scans"

    id = Column(String, primary_key=True, index=True)
    tenant_id = Column(String, ForeignKey("tenants.id"), nullable=False)
    started_at = Column(DateTime, default=datetime.utcnow)
    finished_at = Column(DateTime, nullable=True)
    status = Column(String, default="pending")
    total_findings = Column(Integer, default=0)
    highest_risk_score = Column(Float, default=0.0)

    # Relationships
    tenant = relationship("Tenant", back_populates="scans")
    findings = relationship("Finding", back_populates="scan", cascade="all, delete-orphan")


# ==========================================================
# Findings
# ==========================================================
class Finding(Base):
    """Represents a vulnerability or issue found during a scan."""
    __tablename__ = "findings"

    id = Column(String, primary_key=True, index=True)
    scan_id = Column(String, ForeignKey("scans.id"))
    asset_id = Column(String, ForeignKey("assets.id"), nullable=True)
    tenant_id = Column(String, ForeignKey("tenants.id"), nullable=True)
    source = Column(String, nullable=True)
    category = Column(String, nullable=True)
    title = Column(String, nullable=False)
    description = Column(String, nullable=True)
    severity = Column(SqlEnum(Severity), default=Severity.low, nullable=False)  # Enum-based severity
    risk_score = Column(Float, default=0.0)
    recommendation = Column(String, nullable=True)  # Suggests remediation steps
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    scan = relationship("Scan", back_populates="findings")
    asset = relationship("Asset", back_populates="findings")


# ==========================================================
# Users
# ==========================================================
class User(Base):
    """Represents a user account associated with a tenant."""
    __tablename__ = "users"

    id = Column(String, primary_key=True, index=True)
    email = Column(String, unique=True, nullable=False)
    password_hash = Column(String, nullable=False)
    tenant_id = Column(String, ForeignKey("tenants.id"), nullable=False)
