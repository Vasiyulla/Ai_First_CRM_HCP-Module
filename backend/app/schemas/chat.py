"""
Pydantic schemas for the chat / agent endpoints.
"""

from pydantic import BaseModel
from typing import Optional, List, Any


class ChatMessage(BaseModel):
    role: str  # "user" or "assistant"
    content: str
    tool_calls: Optional[List[Any]] = None
    metadata: Optional[dict] = None


class ChatRequest(BaseModel):
    message: str
    rep_id: int = 1
    hcp_id: Optional[int] = None
    session_id: Optional[int] = None


class ChatResponse(BaseModel):
    reply: str
    session_id: int
    tool_used: Optional[str] = None
    structured_data: Optional[dict] = None  # Extracted/created data from the tool
    messages: Optional[List[ChatMessage]] = None
