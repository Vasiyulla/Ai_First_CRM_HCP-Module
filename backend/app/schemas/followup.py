"""
Pydantic schemas for Followup endpoints.
"""

from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class FollowupBase(BaseModel):
    interaction_id: int
    due_date: Optional[datetime] = None
    action: str
    status: str = "pending"


class FollowupCreate(FollowupBase):
    pass


class FollowupResponse(FollowupBase):
    id: int
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    hcp_name: Optional[str] = None

    model_config = {"from_attributes": True}
