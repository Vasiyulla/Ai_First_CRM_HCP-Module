"""
Pydantic schemas for Interaction endpoints.
"""

from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class InteractionBase(BaseModel):
    hcp_id: int
    rep_id: int = 1  # Default rep for demo
    channel: str = "form"
    interaction_type: str = "visit"
    interaction_date: Optional[datetime] = None
    raw_notes: Optional[str] = None
    topics: Optional[List[str]] = []
    samples_given: Optional[List[str]] = []


class InteractionCreate(InteractionBase):
    """Schema for creating a new interaction via the structured form."""
    pass


class InteractionUpdate(BaseModel):
    """Schema for editing an existing interaction."""
    hcp_id: Optional[int] = None
    interaction_type: Optional[str] = None
    interaction_date: Optional[datetime] = None
    summary: Optional[str] = None
    raw_notes: Optional[str] = None
    topics: Optional[List[str]] = None
    samples_given: Optional[List[str]] = None
    sentiment: Optional[str] = None


class InteractionResponse(BaseModel):
    id: int
    hcp_id: int
    rep_id: int
    channel: str
    interaction_type: str
    interaction_date: Optional[datetime] = None
    summary: Optional[str] = None
    raw_notes: Optional[str] = None
    topics: Optional[List[str]] = []
    sentiment: Optional[str] = "neutral"
    samples_given: Optional[List[str]] = []
    compliance_flags: Optional[List[str]] = []
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    # Joined data
    hcp_name: Optional[str] = None

    model_config = {"from_attributes": True}
