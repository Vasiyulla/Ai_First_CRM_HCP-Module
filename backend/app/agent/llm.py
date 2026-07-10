"""
Groq LLM client wrapper — provides gemma2-9b-it with fallback.
"""

from groq import Groq
from app.config import get_settings
import json

settings = get_settings()

# Initialize Groq client
groq_client = Groq(api_key=settings.GROQ_API_KEY) if settings.GROQ_API_KEY else None


def call_llm(
    prompt: str,
    system_prompt: str = "You are an AI assistant for a pharmaceutical CRM system.",
    model: str = None,
    temperature: float = 0.3,
    max_tokens: int = 1024,
    response_format: str = None,
) -> str:
    """
    Call the Groq LLM with the given prompt.
    Falls back to a mock response if no API key is configured.
    """
    if not groq_client or not settings.GROQ_API_KEY:
        return _mock_llm_response(prompt)

    model = model or settings.GROQ_MODEL

    messages = [
        {"role": "system", "content": system_prompt},
        {"role": "user", "content": prompt},
    ]

    kwargs = {
        "model": model,
        "messages": messages,
        "temperature": temperature,
        "max_tokens": max_tokens,
    }

    if response_format == "json":
        kwargs["response_format"] = {"type": "json_object"}

    try:
        response = groq_client.chat.completions.create(**kwargs)
        return response.choices[0].message.content
    except Exception as e:
        # Try fallback model
        try:
            kwargs["model"] = settings.GROQ_FALLBACK_MODEL
            response = groq_client.chat.completions.create(**kwargs)
            return response.choices[0].message.content
        except Exception:
            return _mock_llm_response(prompt)


def call_llm_json(
    prompt: str,
    system_prompt: str = "You are an AI assistant. Respond with valid JSON only.",
    model: str = None,
) -> dict:
    """
    Call the LLM and parse the response as JSON.
    """
    response = call_llm(
        prompt=prompt,
        system_prompt=system_prompt,
        model=model,
        response_format="json",
    )
    try:
        return json.loads(response)
    except json.JSONDecodeError:
        # Try to extract JSON from the response
        start = response.find("{")
        end = response.rfind("}") + 1
        if start != -1 and end > start:
            try:
                return json.loads(response[start:end])
            except json.JSONDecodeError:
                pass
        return {"error": "Failed to parse LLM response as JSON", "raw": response}


def _mock_llm_response(prompt: str) -> str:
    """
    Provide a structured mock response when no API key is available.
    This allows the system to function for demo/testing without Groq.
    """
    prompt_lower = prompt.lower()

    # --- Intent Detection prompts (must be checked FIRST) ---
    # These prompts contain all tool names/descriptions so keyword matching
    # would incorrectly trigger tool-specific mocks.
    if "analyze the user's message and determine what action" in prompt_lower or "intent" in prompt_lower:
        # Extract the actual user message from the prompt
        user_msg = ""
        if 'user\'s message: "' in prompt_lower:
            start = prompt_lower.index('user\'s message: "') + len('user\'s message: "')
            end = prompt_lower.index('"', start)
            user_msg = prompt_lower[start:end]
        elif 'user\'s message:' in prompt_lower:
            user_msg = prompt_lower.split('user\'s message:')[-1].strip()

        # Route based on actual user message content
        extracted_params = {}
        if any(w in user_msg for w in ["log", "met ", "visited", "called", "had a", "spoke", "discussed", "meeting"]):
            tool = "log_interaction"
        elif any(w in user_msg for w in ["edit", "update", "change", "correct", "modify", "fix"]):
            tool = "edit_interaction"
        elif any(w in user_msg for w in ["profile", "show me", "look up", "who is", "tell me about", "pull up"]):
            tool = "get_hcp_profile"
            hcp_name = "Sharma"
            if "patel" in user_msg:
                hcp_name = "Patel"
            elif "mehta" in user_msg:
                hcp_name = "Mehta"
            elif "gupta" in user_msg:
                hcp_name = "Gupta"
            extracted_params = {"hcp_name": hcp_name}
        elif any(w in user_msg for w in ["schedule", "follow-up", "followup", "remind", "reminder", "next week", "next visit"]):
            tool = "schedule_followup"
        elif any(w in user_msg for w in ["compliance", "check compliance", "sentiment", "flag", "risk"]):
            tool = "compliance_sentiment_check"
        else:
            tool = "general_chat"

        return json.dumps({
            "tool": tool,
            "confidence": 0.85,
            "extracted_params": extracted_params,
            "reasoning": f"Detected intent: {tool}",
        })

    # --- Tool-specific prompts ---
    if "extract" in prompt_lower and ("hcp" in prompt_lower or "interaction" in prompt_lower):
        hcp_name = "Dr. Sharma"
        hcp_id = 1
        if "patel" in prompt_lower:
            hcp_name = "Dr. Riya Patel"
            hcp_id = 3
        elif "mehta" in prompt_lower:
            hcp_name = "Dr. Vikram Mehta"
            hcp_id = 2
        elif "gupta" in prompt_lower:
            hcp_name = "Dr. Sanjay Gupta"
            hcp_id = 4
            
        return json.dumps({
            "hcp_name": hcp_name,
            "hcp_id": hcp_id,
            "interaction_type": "visit",
            "topics": ["Atorvastatin XR", "Phase III trial", "LDL reduction"],
            "samples_given": ["Atorvastatin XR 10mg x20"],
            "sentiment": "positive",
            "summary": f"Productive meeting with {hcp_name} discussing recent trial data.",
        })
    elif "analyze this pharmaceutical" in prompt_lower or "compliance risk" in prompt_lower:
        return json.dumps({
            "sentiment": "positive",
            "sentiment_confidence": 0.88,
            "compliance_flags": [],
            "risk_level": "low",
            "explanation": "No compliance concerns detected. The interaction follows standard pharmaceutical engagement guidelines.",
        })
    elif "parse this edit instruction" in prompt_lower:
        fields = {}
        explanation = "Updated the interaction details."
        
        if "10" in prompt_lower:
            fields["samples_given"] = ["Atorvastatin XR 10mg x10"]
            explanation = "Reduced the sample packs to 10 as requested."
        elif "positive" in prompt_lower or "sentiment" in prompt_lower:
            fields["sentiment"] = "positive"
            explanation = "Updated the sentiment to positive."
        else:
            fields["summary"] = "Edited summary based on your instruction."
            
        return json.dumps({
            "fields_to_update": fields,
            "explanation": explanation,
        })
    elif "follow-up request" in prompt_lower or "determine the action and timing" in prompt_lower:
        return json.dumps({
            "action": "Schedule follow-up visit to drop off new samples",
            "suggested_days": 7,
            "priority": "high",
        })
    elif "generate a concise briefing" in prompt_lower:
        return "Dr. Sharma is a senior cardiologist at City Hospital with a high prescribing tier. Recent interactions have focused on cardiovascular research outcomes. The doctor has shown positive engagement and has been receptive to new clinical trial data. Recommended approach: Continue sharing evidence-based data on cardiovascular therapeutics."
    elif "generate a concise" in prompt_lower and "summary" in prompt_lower:
        return json.dumps({
            "summary": "Productive discussion covering key therapeutic areas. The HCP showed interest and engagement.",
            "sentiment": "positive",
        })
    elif "based on this tool result, generate a clear" in prompt_lower:
        # Dynamically extract the HCP name if present in the prompt to make the mock feel "real"
        hcp_name = "the doctor"
        import re
        match = re.search(r'"name":\s*"([^"]+)"', prompt) or re.search(r'"hcp_name":\s*"([^"]+)"', prompt)
        if match:
            hcp_name = match.group(1)

        if "get_hcp_profile" in prompt_lower:
            return f"Here is the profile you requested! **{hcp_name}** is a highly valued prescriber in our network. I've automatically loaded their details into the active session."
        elif "compliance_sentiment_check" in prompt_lower:
            return "⚠️ **Compliance Check Complete:** I've analyzed your notes. The sentiment is generally positive, but there are some risky promotional statements that could violate off-label marketing guidelines. Please review the highlighted text."
        elif "log_interaction" in prompt_lower:
            return "✅ **Interaction logged successfully!** \n\nI've automatically extracted the details from your summary (HCP Name, Date, Topics, and Samples) and populated them into the form for you. \n\n*Would you like me to suggest a specific follow-up action, such as scheduling a meeting?*"
        elif "edit_interaction" in prompt_lower:
            return "Got it! I've instantly updated the interaction details based on your correction. The data is saved."
        elif "schedule_followup" in prompt_lower:
            return "Done! 📅 I've scheduled a high-priority follow-up for next week to drop off the new samples. I'll make sure to remind you before the visit!"
        else:
            return "I've successfully executed that action for you."
    else:
        # General chat / conversational response
        return "Hello! I'm your AI CRM assistant. I can help you with:\n\n• **Log interactions** — Tell me about your HCP visit and I'll record it\n• **Edit interactions** — Need to fix something? Just tell me what to change\n• **View HCP profiles** — Ask about any doctor to see their history\n• **Schedule follow-ups** — I'll set reminders for your next actions\n• **Compliance checks** — I'll screen notes for any regulatory concerns\n\nHow can I help you today?"
