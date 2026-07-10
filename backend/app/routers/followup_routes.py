"""
Followup API routes — create and list follow-up tasks.
"""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.models.followup import Followup
from app.models.interaction import Interaction
from app.schemas.followup import FollowupCreate, FollowupResponse

router = APIRouter(prefix="/followups", tags=["Followups"])


@router.get("/", response_model=List[FollowupResponse])
def list_followups(
    interaction_id: int = None,
    status: str = None,
    db: Session = Depends(get_db),
):
    """List followups with optional filters."""
    query = db.query(Followup)
    if interaction_id:
        query = query.filter(Followup.interaction_id == interaction_id)
    if status:
        query = query.filter(Followup.status == status)
    followups = query.order_by(Followup.created_at.desc()).all()
    
    results = []
    for f in followups:
        # Traverse relationships to find HCP name
        hcp_name = "Unknown HCP"
        if f.interaction and f.interaction.hcp:
            hcp_name = f.interaction.hcp.name
            
        results.append({
            "id": f.id,
            "interaction_id": f.interaction_id,
            "due_date": f.due_date,
            "action": f.action,
            "status": f.status,
            "created_at": f.created_at,
            "updated_at": f.updated_at,
            "hcp_name": hcp_name
        })
    return results


@router.post("/", response_model=FollowupResponse, status_code=201)
def create_followup(data: FollowupCreate, db: Session = Depends(get_db)):
    """Create a new follow-up task."""
    # Verify interaction exists
    interaction = db.query(Interaction).filter(Interaction.id == data.interaction_id).first()
    if not interaction:
        raise HTTPException(status_code=404, detail="Interaction not found")

    followup = Followup(**data.model_dump())
    db.add(followup)
    db.commit()
    db.refresh(followup)
    return followup


@router.put("/{followup_id}/complete", response_model=FollowupResponse)
def complete_followup(followup_id: int, db: Session = Depends(get_db)):
    """Mark a follow-up as completed."""
    followup = db.query(Followup).filter(Followup.id == followup_id).first()
    if not followup:
        raise HTTPException(status_code=404, detail="Followup not found")
    followup.status = "completed"
    db.commit()
    db.refresh(followup)
    return followup
