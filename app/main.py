from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime
import socket, ssl
from apscheduler.schedulers.background import BackgroundScheduler

from app import models, schemas, crud
from app.database import engine, get_db, init_db
from app.models import Base


# ==========================================================
# App Initialization
# ==========================================================
app = FastAPI(title="ExposureLite - SME Digital Exposure Dashboard")

# Enable CORS for Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins (for dev)
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize database
init_db()
# Base.metadata.create_all(bind=engine)  # ❌ Already called inside init_db()


# ==========================================================
# Dummy Login Endpoint
# ==========================================================
@app.post("/auth/login")
def fake_login(user: dict):
    """
    Simulated login (no real authentication).
    """
    email = user.get("email")
    password = user.get("password")

    if not email or not password:
        raise HTTPException(status_code=400, detail="Missing credentials")

    return {
        "access_token": "dummy-token",
        "tenant_id": "demo-tenant",
        "token_type": "bearer",
    }


# ==========================================================
# Weekly Background Scan (APScheduler)
# ==========================================================
scheduler = BackgroundScheduler()

def weekly_security_scan():
    """
    Runs simulated scans for all tenants every defined interval.
    """
    from app.database import SessionLocal
    db = SessionLocal()
    tenants = crud.list_tenants(db)

    print(f"Running weekly scan for {len(tenants)} tenants — {datetime.now()}")

    for tenant in tenants:
        # Run dummy scan
        scan = crud.create_scan_with_dummy_findings(db, tenant.id)
        findings = []

        # DNS Check
        try:
            socket.gethostbyname(tenant.contact_email.split('@')[-1])
        except Exception as e:
            findings.append({
                "scan_id": scan.id,
                "asset_id": "dns",
                "source": "DNS",
                "category": "Network",
                "title": "DNS Resolution Failed",
                "description": str(e),
                "severity": "high",
                "risk_score": 80,
            })

        # SSL Check
        try:
            hostname = tenant.contact_email.split('@')[-1]
            ctx = ssl.create_default_context()
            with ctx.wrap_socket(socket.socket(), server_hostname=hostname) as s:
                s.settimeout(3)
                s.connect((hostname, 443))
                _ = s.getpeercert()
        except Exception:
            findings.append({
                "scan_id": scan.id,
                "asset_id": "ssl",
                "source": "SSL",
                "category": "Certificate",
                "title": "SSL Not Available",
                "description": "Host has no valid SSL certificate",
                "severity": "medium",
                "risk_score": 60,
            })

        # Save findings
        for f in findings:
            crud.create_finding(db, f)

    db.close()

# Run job every minute (for demo)
scheduler.add_job(weekly_security_scan, "interval", minutes=1)
scheduler.start()


# ==========================================================
# Health Check
# ==========================================================
@app.get("/health")
def health_check():
    """
    Basic health check endpoint.
    """
    return {"status": "ok"}


# ==========================================================
# Tenants Management
# ==========================================================
@app.post("/tenants", response_model=schemas.TenantOut)
def create_tenant(tenant_in: schemas.TenantCreate, db: Session = Depends(get_db)):
    """
    Create a new tenant.
    """
    return crud.create_tenant(db, tenant_in)


@app.get("/tenants", response_model=List[schemas.TenantOut])
def get_tenants(db: Session = Depends(get_db)):
    """
    Get all tenants.
    """
    return crud.list_tenants(db)


@app.delete("/tenants/{tenant_id}")
def delete_tenant(tenant_id: str, db: Session = Depends(get_db)):
    """
    Delete a tenant by ID.
    """
    tenant = db.query(models.Tenant).filter(models.Tenant.id == tenant_id).first()
    if not tenant:
        raise HTTPException(status_code=404, detail="Tenant not found")
    db.delete(tenant)
    db.commit()
    return {"message": f"Tenant {tenant_id} deleted successfully"}


# ==========================================================
# Assets Management
# ==========================================================
@app.post("/assets", response_model=schemas.AssetOut)
def create_asset(asset_in: schemas.AssetCreate, db: Session = Depends(get_db)):
    """
    Add a new asset for a tenant.
    """
    return crud.create_asset(db, asset_in)


@app.get("/assets", response_model=List[schemas.AssetOut])
def get_assets(tenant_id: str = None, db: Session = Depends(get_db)):
    """
    Get all active assets by tenant ID.
    """
    if not tenant_id:
        raise HTTPException(status_code=400, detail="tenant_id is required")
    return crud.list_assets_by_tenant(db, tenant_id)


# ==========================================================
# Scans Management
# ==========================================================
@app.post("/scans", response_model=schemas.ScanOut)
def run_scan(scan_in: schemas.ScanCreate, db: Session = Depends(get_db)):
    """
    Run a new security scan (simulated).
    """
    scan = crud.create_scan_with_dummy_findings(db, scan_in.tenant_id)
    return scan


@app.get("/scans", response_model=List[schemas.ScanOut])
def get_scans(tenant_id: str, db: Session = Depends(get_db)):
    """
    Get all scans by tenant ID.
    """
    return crud.list_scans_by_tenant(db, tenant_id)


@app.get("/scans/{scan_id}/findings", response_model=List[schemas.FindingOut])
def get_scan_findings(scan_id: str, db: Session = Depends(get_db)):
    """
    Get all findings for a specific scan.
    """
    return crud.get_findings_by_scan(db, scan_id)


# ==========================================================
# Findings Endpoint
# ==========================================================
@app.get("/findings", response_model=List[schemas.FindingOut])
def get_findings(tenant_id: str, db: Session = Depends(get_db)):
    """
    Get all findings for a given tenant.
    """
    findings = db.query(models.Finding).filter(models.Finding.tenant_id == tenant_id).all()
    return findings


# ==========================================================
# Dashboard Endpoint
# ==========================================================
@app.get("/dashboard")
def get_dashboard(db: Session = Depends(get_db)):
    """
    Return dashboard statistics and insights.
    """
    tenants = db.query(models.Tenant).all()
    scans = db.query(models.Scan).all()
    findings = db.query(models.Finding).all()

    # Calculate top risks by tenant
    top_risks = [
        {"tenant": t.name, "highest_risk": max([s.highest_risk_score for s in scans if s.tenant_id == t.id] or [0])}
        for t in tenants
    ]

    # Findings trend over time
    trend = {}
    for s in scans:
        if s.started_at:
            month = s.started_at.strftime("%Y-%m")
            trend[month] = trend.get(month, 0) + s.total_findings
    trend_data = [{"month": k, "findings": v} for k, v in sorted(trend.items())]

    # Findings by category
    category_counts = {}
    for f in findings:
        category_counts[f.category] = category_counts.get(f.category, 0) + 1
    category_data = [{"category": k, "count": v} for k, v in category_counts.items()]

    # Recommended actions
    recommendations = [
        {"category": "SSL", "advice": "Ensure SSL certificates are up to date"},
        {"category": "CMS", "advice": "Update your CMS and plugins regularly"},
        {"category": "Ports", "advice": "Close unused or unnecessary ports"},
    ]

    # Default tenant for dashboard context
    tenant = db.query(models.Tenant).first()
    tenant_id = tenant.id if tenant else None

    return {
        "tenant_id": tenant_id,
        "stats": {
            "total_tenants": len(tenants),
            "total_assets": db.query(models.Asset).count(),
            "total_findings": len(findings),
            "max_risk": max([s.highest_risk_score for s in scans] or [0]),
        },
        "top_risks": top_risks,
        "trend": trend_data,
        "categories": category_data,
        "recommendations": recommendations,
    }
