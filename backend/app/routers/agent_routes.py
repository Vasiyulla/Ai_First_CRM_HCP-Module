"""
Agent API routes — conversational path for the chat interface.
POST /agent/chat — processes a user message through the LangGraph agent.
"""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.chat import ChatRequest, ChatResponse
from app.models.chat_session import ChatSession
from app.agent.graph import run_agent

router = APIRouter(prefix="/agent", tags=["Agent"])


@router.post("/chat", response_model=ChatResponse)
def agent_chat(request: ChatRequest, db: Session = Depends(get_db)):
    """
    Process a user message through the LangGraph agent.
    Maintains conversation state via ChatSession.
    """
    # Get or create chat session
    session = None
    if request.session_id:
        session = db.query(ChatSession).filter(ChatSession.id == request.session_id).first()

    if not session:
        session = ChatSession(
            rep_id=request.rep_id,
            hcp_id=request.hcp_id,
            messages=[],
            agent_state={},
        )
        db.add(session)
        db.commit()
        db.refresh(session)

    # Get conversation history from session
    conversation_history = session.messages or []

    # Add the user message to history
    conversation_history.append({
        "role": "user",
        "content": request.message,
    })

    # Build session context for the agent
    session_context = session.agent_state or {}

    # Run the agent
    result = run_agent(
        user_message=request.message,
        db=db,
        rep_id=request.rep_id,
        hcp_id=request.hcp_id or session.hcp_id,
        conversation_history=conversation_history,
        session_context=session_context,
    )

    # Add agent reply to history
    conversation_history.append({
        "role": "assistant",
        "content": result["reply"],
        "tool_used": result.get("tool_used"),
    })

    # Update session context with tool outputs
    if result.get("structured_data") and result["structured_data"].get("success"):
        data = result["structured_data"]
        if "interaction_id" in data:
            session_context["last_interaction_id"] = data["interaction_id"]
        if "hcp_name" in data:
            session_context["last_hcp_name"] = data["hcp_name"]
        if "followup_id" in data:
            session_context["last_followup_id"] = data["followup_id"]
        if data.get("draft"):
            session_context["last_draft"] = data["draft"]

    # Update HCP association if one was identified
    if result.get("structured_data"):
        data = result["structured_data"]
        if data.get("draft", {}).get("hcp_id"):
            session.hcp_id = data["draft"]["hcp_id"]
        elif data.get("hcp_id"):
            session.hcp_id = data["hcp_id"]
        elif data.get("hcp"):
            session.hcp_id = data["hcp"]["id"]

    # Save updated session
    session.messages = conversation_history
    session.agent_state = session_context
    db.commit()
    db.refresh(session)

    return ChatResponse(
        reply=result["reply"],
        session_id=session.id,
        tool_used=result.get("tool_used"),
        structured_data=result.get("structured_data"),
    )


@router.get("/sessions/{session_id}")
def get_session(session_id: int, db: Session = Depends(get_db)):
    """Retrieve a chat session's message history."""
    session = db.query(ChatSession).filter(ChatSession.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    return {
        "id": session.id,
        "rep_id": session.rep_id,
        "hcp_id": session.hcp_id,
        "messages": session.messages,
        "agent_state": session.agent_state,
        "created_at": session.created_at,
    }


@router.delete("/sessions/{session_id}", status_code=204)
def delete_session(session_id: int, db: Session = Depends(get_db)):
    """Delete a chat session."""
    session = db.query(ChatSession).filter(ChatSession.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    db.delete(session)
    db.commit()
