"""
Typed AgentState schema for the LangGraph agent.
"""

from typing import TypedDict, Optional, List, Any, Annotated
from langchain_core.messages import BaseMessage
import operator


class AgentState(TypedDict):
    """
    The state object that flows through the LangGraph agent graph.
    
    - messages: Conversation history (LangChain message objects)
    - current_hcp_id: The HCP being discussed in the current session
    - current_interaction_id: The interaction being worked on
    - rep_id: The field rep using the system
    - session_id: Chat session ID for persistence
    - tool_output: Structured data returned by the last tool call
    - error: Any error message from the last operation
    """
    messages: Annotated[List[BaseMessage], operator.add]
    current_hcp_id: Optional[int]
    current_interaction_id: Optional[int]
    rep_id: int
    session_id: Optional[int]
    tool_output: Optional[dict]
    error: Optional[str]
