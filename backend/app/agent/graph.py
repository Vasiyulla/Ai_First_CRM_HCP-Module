"""
LangGraph agent graph — the core orchestration layer between the rep and the CRM's data.

The graph uses LangGraph's create_react_agent and Groq's gemma2-9b-it to natively route 
user messages to the appropriate tools.
"""

from langgraph.prebuilt import create_react_agent
from langchain_groq import ChatGroq
from langchain_core.messages import HumanMessage, ToolMessage, AIMessage
from app.agent.langgraph_tools import ALL_TOOLS
from app.config import get_settings
import json

settings = get_settings()

def run_agent(
    user_message: str,
    db, # Kept for API compatibility, though tools fetch their own session natively
    rep_id: int = 1,
    hcp_id: int = None,
    conversation_history: list = None,
    session_context: dict = None,
) -> dict:
    """
    Main agent entry point — processes a user message through a true LangGraph pipeline.
    """
    
    # Verify API Key is present for actual LLM usage
    if not settings.GROQ_API_KEY:
        return {
            "reply": "❌ Error: You must configure a GROQ_API_KEY in your .env file to use the true LangGraph AI features.",
            "tool_used": None,
            "structured_data": None
        }

    # Initialize the true LLM
    llm = ChatGroq(model=settings.GROQ_MODEL, api_key=settings.GROQ_API_KEY, temperature=0.1)
    
    # Create the ReAct agent graph using LangGraph
    system_message = (
        "You are an AI CRM assistant for pharmaceutical field reps. "
        "Use the provided tools to log, edit, lookup, schedule follow-ups, and check compliance for HCP interactions. "
        "If you use a tool, wait for its response, and then summarize the success to the user with emojis and enthusiastic tone."
    )
    agent_executor = create_react_agent(llm, ALL_TOOLS, prompt=system_message)
    
    # Run the graph
    messages = [HumanMessage(content=user_message)]
    try:
        result = agent_executor.invoke({"messages": messages})
    except Exception as e:
        return {
            "reply": f"❌ LLM Error: {str(e)} (Ensure your GROQ_API_KEY in .env is valid and active)",
            "tool_used": None,
            "structured_data": None
        }
    
    final_reply = ""
    tool_used = None
    structured_data = None
    
    # Parse the LangGraph state messages to extract tool data for the frontend
    for msg in result["messages"]:
        if isinstance(msg, AIMessage) and msg.tool_calls:
            tool_used = msg.tool_calls[-1]["name"]
        elif isinstance(msg, ToolMessage):
            try:
                data = json.loads(msg.content)
                # Keep the last tool's data, extracting the draft form fields if present
                structured_data = data.get("draft", data)
            except:
                pass
        elif isinstance(msg, AIMessage) and not msg.tool_calls:
            final_reply = msg.content

    return {
        "reply": final_reply,
        "tool_used": tool_used,
        "structured_data": structured_data
    }
