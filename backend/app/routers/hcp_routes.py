"""
HCP API routes — list and retrieve Healthcare Professional profiles.
"""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.models.hcp import HCP
from app.models.interaction import Interaction
from app.schemas.hcp import HCPCreate, HCPResponse, HCPWithHistory

router = APIRouter(prefix="/hcps", tags=["HCPs"])


@router.get("/", response_model=List[HCPResponse])
def list_hcps(db: Session = Depends(get_db)):
    """Get all HCPs."""
    hcps = db.query(HCP).order_by(HCP.name).all()
    return hcps


@router.get("/{hcp_id}", response_model=HCPResponse)
def get_hcp(hcp_id: int, db: Session = Depends(get_db)):
    """Get a single HCP by ID."""
    hcp = db.query(HCP).filter(HCP.id == hcp_id).first()
    if not hcp:
        raise HTTPException(status_code=404, detail="HCP not found")
    return hcp


@router.get("/{hcp_id}/profile", response_model=HCPWithHistory)
def get_hcp_profile(hcp_id: int, db: Session = Depends(get_db)):
    """Get HCP profile with interaction history summary."""
    hcp = db.query(HCP).filter(HCP.id == hcp_id).first()
    if not hcp:
        raise HTTPException(status_code=404, detail="HCP not found")

    interactions = (
        db.query(Interaction)
        .filter(Interaction.hcp_id == hcp_id)
        .order_by(Interaction.created_at.desc())
        .all()
    )

    last_date = interactions[0].created_at if interactions else None

    return HCPWithHistory(
        id=hcp.id,
        name=hcp.name,
        specialty=hcp.specialty,
        hospital=hcp.hospital,
        phone=hcp.phone,
        email=hcp.email,
        prescribing_tier=hcp.prescribing_tier,
        created_at=hcp.created_at,
        interaction_count=len(interactions),
        last_interaction_date=last_date,
        briefing=None,  # Will be populated by AI tool
    )


@router.post("/", response_model=HCPResponse, status_code=201)
def create_hcp(hcp_data: HCPCreate, db: Session = Depends(get_db)):
    """Create a new HCP."""
    hcp = HCP(**hcp_data.model_dump())
    db.add(hcp)
    db.commit()
    db.refresh(hcp)
    return hcp
