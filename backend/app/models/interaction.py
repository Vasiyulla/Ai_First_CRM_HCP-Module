"""
Interaction ORM model — core log table for HCP visits/calls/emails.
"""

from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from app.database import Base


class Interaction(Base):
    __tablename__ = "interaction"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    hcp_id = Column(Integer, ForeignKey("hcp.id"), nullable=False, index=True)
    rep_id = Column(Integer, ForeignKey("rep.id"), nullable=False, index=True)

    # Entry mode
    channel = Column(String(20), nullable=False, default="form")  # "form" or "chat"

    # Interaction details
    interaction_type = Column(String(50), nullable=False, default="visit")  # visit, call, email
    interaction_date = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    summary = Column(Text, nullable=True)  # AI-generated concise summary
    raw_notes = Column(Text, nullable=True)  # Original free-text input
    topics = Column(JSON, nullable=True, default=list)  # List of discussed topics
    sentiment = Column(String(20), nullable=True, default="neutral")  # positive, neutral, negative
    samples_given = Column(JSON, nullable=True, default=list)  # List of samples/materials
    compliance_flags = Column(JSON, nullable=True, default=list)  # Compliance risk items

    # Timestamps
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    # Relationships
    hcp = relationship("HCP", back_populates="interactions")
    rep = relationship("Rep", back_populates="interactions")
    followups = relationship("Followup", back_populates="interaction", cascade="all, delete-orphan")

    def __repr__(self):
        return f"<Interaction(id={self.id}, hcp_id={self.hcp_id}, type='{self.interaction_type}')>"
