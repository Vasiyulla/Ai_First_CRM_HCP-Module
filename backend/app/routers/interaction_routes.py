"""
Interaction API routes — structured form path for logging and editing interactions.
"""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime, timezone

from app.database import get_db
from app.models.interaction import Interaction
from app.models.hcp import HCP
from app.schemas.interaction import InteractionCreate, InteractionUpdate, InteractionResponse

router = APIRouter(prefix="/interactions", tags=["Interactions"])


def _interaction_to_response(interaction: Interaction, db: Session) -> InteractionResponse:
    """Convert an Interaction ORM object to a response with HCP name."""
    hcp = db.query(HCP).filter(HCP.id == interaction.hcp_id).first()
    return InteractionResponse(
        id=interaction.id,
        hcp_id=interaction.hcp_id,
        rep_id=interaction.rep_id,
        channel=interaction.channel,
        interaction_type=interaction.interaction_type,
        interaction_date=interaction.interaction_date,
        summary=interaction.summary,
        raw_notes=interaction.raw_notes,
        topics=interaction.topics or [],
        sentiment=interaction.sentiment or "neutral",
        samples_given=interaction.samples_given or [],
        compliance_flags=interaction.compliance_flags or [],
        created_at=interaction.created_at,
        updated_at=interaction.updated_at,
        hcp_name=hcp.name if hcp else None,
    )


@router.get("/", response_model=List[InteractionResponse])
def list_interactions(
    hcp_id: int = None,
    rep_id: int = None,
    limit: int = 50,
    db: Session = Depends(get_db),
):
    """List interactions with optional filters."""
    query = db.query(Interaction)
    if hcp_id:
        query = query.filter(Interaction.hcp_id == hcp_id)
    if rep_id:
        query = query.filter(Interaction.rep_id == rep_id)
    interactions = query.order_by(Interaction.created_at.desc()).limit(limit).all()
    return [_interaction_to_response(i, db) for i in interactions]


@router.get("/{interaction_id}", response_model=InteractionResponse)
def get_interaction(interaction_id: int, db: Session = Depends(get_db)):
    """Get a single interaction by ID."""
    interaction = db.query(Interaction).filter(Interaction.id == interaction_id).first()
    if not interaction:
        raise HTTPException(status_code=404, detail="Interaction not found")
    return _interaction_to_response(interaction, db)


@router.post("/", response_model=InteractionResponse, status_code=201)
def create_interaction(data: InteractionCreate, db: Session = Depends(get_db)):
    """Create a new interaction via the structured form."""
    hcp = db.query(HCP).filter(HCP.id == data.hcp_id).first()
    if not hcp:
        raise HTTPException(status_code=404, detail="HCP not found")

    interaction = Interaction(
        hcp_id=data.hcp_id,
        rep_id=data.rep_id,
        channel=data.channel,
        interaction_type=data.interaction_type,
        interaction_date=data.interaction_date,
        raw_notes=data.raw_notes,
        summary=data.raw_notes[:200] if data.raw_notes else None,
        topics=data.topics,
        samples_given=data.samples_given,
        sentiment="neutral"
    )
    
    db.add(interaction)
    db.commit()
    db.refresh(interaction)

    return _interaction_to_response(interaction, db)


@router.put("/{interaction_id}", response_model=InteractionResponse)
def update_interaction(
    interaction_id: int,
    data: InteractionUpdate,
    db: Session = Depends(get_db),
):
    """Update an existing interaction."""
    interaction = db.query(Interaction).filter(Interaction.id == interaction_id).first()
    if not interaction:
        raise HTTPException(status_code=404, detail="Interaction not found")

    update_data = data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(interaction, field, value)

    interaction.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(interaction)
    return _interaction_to_response(interaction, db)


@router.delete("/{interaction_id}", status_code=204)
def delete_interaction(interaction_id: int, db: Session = Depends(get_db)):
    """Delete an interaction."""
    interaction = db.query(Interaction).filter(Interaction.id == interaction_id).first()
    if not interaction:
        raise HTTPException(status_code=404, detail="Interaction not found")
    db.delete(interaction)
    db.commit()
