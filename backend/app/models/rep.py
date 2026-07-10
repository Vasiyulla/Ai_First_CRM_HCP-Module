"""
Rep (Field Representative) ORM model.
"""

from sqlalchemy import Column, Integer, String, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from app.database import Base


class Rep(Base):
    __tablename__ = "rep"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String(200), nullable=False)
    email = Column(String(200), nullable=True, unique=True)
    role = Column(String(100), nullable=True, default="Field Representative")
    territory = Column(String(200), nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    # Relationships
    interactions = relationship("Interaction", back_populates="rep", cascade="all, delete-orphan")
    chat_sessions = relationship("ChatSession", back_populates="rep", cascade="all, delete-orphan")

    def __repr__(self):
        return f"<Rep(id={self.id}, name='{self.name}')>"
