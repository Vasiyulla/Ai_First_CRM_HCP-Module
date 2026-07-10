"""
Followup ORM model — follow-up tasks tied to interactions.
"""

from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from app.database import Base


class Followup(Base):
    __tablename__ = "followup"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    interaction_id = Column(Integer, ForeignKey("interaction.id"), nullable=False, index=True)

    due_date = Column(DateTime, nullable=True)
    action = Column(Text, nullable=False)  # What needs to be done
    status = Column(String(20), nullable=False, default="pending")  # pending, completed, cancelled

    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    # Relationships
    interaction = relationship("Interaction", back_populates="followups")

    def __repr__(self):
        return f"<Followup(id={self.id}, action='{self.action[:30]}...', status='{self.status}')>"
