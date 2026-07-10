"""
HCP (Healthcare Professional) ORM model.
"""

from sqlalchemy import Column, Integer, String, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from app.database import Base


class HCP(Base):
    __tablename__ = "hcp"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String(200), nullable=False, index=True)
    specialty = Column(String(100), nullable=False)
    hospital = Column(String(300), nullable=True)
    phone = Column(String(20), nullable=True)
    email = Column(String(200), nullable=True)
    prescribing_tier = Column(String(20), nullable=True, default="medium")  # low, medium, high
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    # Relationships
    interactions = relationship("Interaction", back_populates="hcp", cascade="all, delete-orphan")
    chat_sessions = relationship("ChatSession", back_populates="hcp", cascade="all, delete-orphan")

    def __repr__(self):
        return f"<HCP(id={self.id}, name='{self.name}', specialty='{self.specialty}')>"
