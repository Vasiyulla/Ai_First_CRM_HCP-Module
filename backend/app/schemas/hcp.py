"""
Pydantic schemas for HCP endpoints.
"""

from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class HCPBase(BaseModel):
    name: str
    specialty: str
    hospital: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    prescribing_tier: Optional[str] = "medium"


class HCPCreate(HCPBase):
    pass


class HCPResponse(HCPBase):
    id: int
    created_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


class HCPWithHistory(HCPResponse):
    """HCP profile with interaction history for get_hcp_profile tool."""
    interaction_count: int = 0
    last_interaction_date: Optional[datetime] = None
    briefing: Optional[str] = None  # AI-generated briefing paragraph
