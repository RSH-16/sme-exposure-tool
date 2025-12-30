from sqlalchemy.orm import Session
import uuid
from datetime import datetime
from . import models, schemas
from app.services.vuln_scanner import run_full_security_scan


# ======================================
# Findings Management
# ======================================
def create_finding(db: Session, finding_in: dict):
    """
    Create a new finding record in the database.
    """
    # Generate UUID if not provided
    if "id" not in finding_in or not finding_in["id"]:
        finding_in["id"] = str(uuid.uuid4())

    finding = models.Finding(**finding_in)
    db.add(finding)
    db.commit()
    db.refresh(finding)
    return finding


# ======================================
# Tenants Management
# ======================================
def create_tenant(db: Session, tenant_in: schemas.TenantCreate) -> models.Tenant:
    """
    Register a new tenant (organization).
    """
    tenant = models.Tenant(
        id=str(uuid.uuid4()),
        name=tenant_in.name,
        contact_email=tenant_in.contact_email,
    )
    db.add(tenant)
    db.commit()
    db.refresh(tenant)
    return tenant


def list_tenants(db: Session):
    """
    Return all registered tenants.
    """
    return db.query(models.Tenant).all()


# ======================================
# Assets Management
# ======================================
def create_asset(db: Session, asset_in: schemas.AssetCreate) -> models.Asset:
    """
    Add a new digital asset for a tenant.
    """
    asset = models.Asset(
        id=str(uuid.uuid4()),
        tenant_id=asset_in.tenant_id,
        name=asset_in.name,
        type=asset_in.type,
        value=asset_in.value,
        cms_type=getattr(asset_in, "cms_type", None),
        is_active=True,
    )
    db.add(asset)
    db.commit()
    db.refresh(asset)
    return asset


def list_assets_by_tenant(db: Session, tenant_id: str):
    """
    Return all active assets that belong to the specified tenant.
    """
    return (
        db.query(models.Asset)
        .filter(
            models.Asset.tenant_id == tenant_id,
            models.Asset.is_active.is_(True)
        )
        .all()
    )


# ======================================
# Scans Management
# ======================================
def create_scan_with_dummy_findings(db: Session, tenant_id: str) -> models.Scan:
    """
    Launch a simulated security scan and generate fake findings.
    """

    # Create scan record
    scan = models.Scan(
        id=str(uuid.uuid4()),
        tenant_id=tenant_id,
        started_at=datetime.utcnow(),
        status="running",
    )
    db.add(scan)
    db.commit()
    db.refresh(scan)

    # Retrieve all assets for the tenant
    assets = db.query(models.Asset).filter(models.Asset.tenant_id == tenant_id).all()

    total_findings = 0
    highest_risk = 0

    # Create dummy findings for each asset
    for asset in assets:
        dummy = models.Finding(
            id=str(uuid.uuid4()),
            scan_id=scan.id,
            asset_id=asset.id,
            tenant_id=tenant_id,
            source="scanner",
            category="Network",
            title=f"Dummy issue on {asset.value}",
            description="This is a simulated vulnerability for testing.",
            recommendation="Ensure this port/service is secured or disabled if unused.",
            severity="medium",
            risk_score=2,
            created_at=datetime.utcnow(),
        )
        db.add(dummy)
        total_findings += 1
        highest_risk = max(highest_risk, dummy.risk_score)

        # Update last scan timestamp for each asset
        asset.last_scan = datetime.utcnow()
        db.add(asset)

    # Finalize scan record
    scan.status = "completed"
    scan.finished_at = datetime.utcnow()
    scan.total_findings = total_findings
    scan.highest_risk_score = highest_risk

    db.commit()
    db.refresh(scan)
    return scan


def list_scans_by_tenant(db: Session, tenant_id: str):
    """
    Retrieve all scans performed for a given tenant.
    """
    return (
        db.query(models.Scan)
        .filter(models.Scan.tenant_id == tenant_id)
        .order_by(models.Scan.started_at.desc())
        .all()
    )
