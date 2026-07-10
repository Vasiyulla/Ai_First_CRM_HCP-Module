"""
ChatSession ORM model — stores LangGraph conversation state for the chat mode.
"""

from sqlalchemy import Column, Integer, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from app.database import Base


class ChatSession(Base):
    __tablename__ = "chat_session"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    rep_id = Column(Integer, ForeignKey("rep.id"), nullable=False, index=True)
    hcp_id = Column(Integer, ForeignKey("hcp.id"), nullable=True, index=True)

    messages = Column(JSON, nullable=True, default=list)  # Conversation history
    agent_state = Column(JSON, nullable=True, default=dict)  # LangGraph state snapshot

    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    # Relationships
    rep = relationship("Rep", back_populates="chat_sessions")
    hcp = relationship("HCP", back_populates="chat_sessions")

    def __repr__(self):
        return f"<ChatSession(id={self.id}, rep_id={self.rep_id})>"
