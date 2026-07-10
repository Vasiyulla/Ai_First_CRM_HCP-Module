import json
from datetime import datetime, timezone
from langchain_core.tools import tool
from app.database import get_db
from app.models.hcp import HCP
from app.models.interaction import Interaction
from app.models.followup import Followup

def _resolve_hcp_by_name(db, hcp_name: str):
    if not hcp_name: return None
    normalized_name = hcp_name.strip()
    exact = db.query(HCP).filter(HCP.name.ilike(normalized_name)).first()
    if exact: return exact
    return db.query(HCP).filter(HCP.name.ilike(f"%{normalized_name}%")).first()

@tool
def log_interaction(
    hcp_name: str,
    topics: list[str] | str | None = None,
    samples_given: list[str] | str | None = None,
    sentiment: str = "neutral",
    summary: str = "",
    interaction_type: str = "visit",
    interaction_date: str | None = None
) -> str:
    """Log a new interaction or visit with a Healthcare Professional (HCP). 
    Extract the topics, samples given, sentiment, summary, and interaction_date (ISO 8601 format) from the user's text."""
    db = next(get_db())
    try:
        hcp = _resolve_hcp_by_name(db, hcp_name)
        if not hcp:
            # Auto-create the new HCP to seamlessly support dynamic names like "Dr. Smith"
            hcp = HCP(name=hcp_name, specialty="General", prescribing_tier="Tier 3")
            db.add(hcp)
            db.commit()
            db.refresh(hcp)

        # Normalize topics and samples to lists if strings were provided
        if isinstance(topics, str):
            topics = [topics]
        if isinstance(samples_given, str):
            samples_given = [samples_given]

        parsed_date = datetime.now(timezone.utc)
        if interaction_date:
            try:
                parsed_date = datetime.fromisoformat(interaction_date.replace("Z", "+00:00"))
            except ValueError:
                pass

        interaction = Interaction(
            hcp_id=hcp.id,
            rep_id=1,
            channel="chat",
            interaction_type=interaction_type,
            interaction_date=parsed_date,
            summary=summary,
            raw_notes=summary,
            topics=topics or [],
            sentiment=sentiment,
            samples_given=samples_given or [],
        )
        db.add(interaction)
        db.commit()
        db.refresh(interaction)

        return json.dumps({
            "success": True,
            "interaction_id": interaction.id,
            "hcp_name": hcp.name,
            "draft": {
                "hcp_id": hcp.id,
                "hcp_name": hcp.name,
                "interaction_type": interaction_type,
                "interaction_date": interaction.interaction_date.isoformat() if interaction.interaction_date else None,
                "summary": summary,
                "topics": topics or [],
                "sentiment": sentiment,
                "samples_given": samples_given or [],
            },
            "message": f"Successfully logged interaction with {hcp.name}."
        })
    finally:
        db.close()

@tool
def edit_interaction(
    interaction_id: int | str = None,
    hcp_name: str = None,
    sentiment: str = None,
    summary: str = None,
    topics: list[str] | str | None = None,
    samples_given: list[str] | str | None = None,
    interaction_date: str | None = None
) -> str:
    """Edit or update an existing interaction. Use this when the user corrects a mistake or asks to change something in the log. If you don't know the interaction_id, leave it blank and provide the hcp_name."""
    db = next(get_db())
    try:
        # Normalize topics and samples to lists if strings were provided
        if isinstance(topics, str):
            topics = [topics]
        if isinstance(samples_given, str):
            samples_given = [samples_given]

        if interaction_id is not None:
            try:
                interaction_id = int(interaction_id)
            except ValueError:
                interaction_id = None

        # Check if the provided interaction_id actually exists
        interaction = None
        if interaction_id:
            interaction = db.query(Interaction).filter(Interaction.id == interaction_id).first()

        # If it doesn't exist or wasn't provided, fallback to finding the latest interaction for this HCP
        if not interaction and hcp_name:
            hcp = _resolve_hcp_by_name(db, hcp_name)
            if hcp:
                interaction = db.query(Interaction).filter(Interaction.hcp_id == hcp.id).order_by(Interaction.created_at.desc()).first()

        if not interaction:
            return json.dumps({"success": False, "error": "Could not identify which interaction to edit."})

        interaction_id = interaction.id

        fields_updated = []
        if sentiment:
            interaction.sentiment = sentiment
            fields_updated.append("sentiment")
        if summary:
            interaction.summary = summary
            interaction.raw_notes = summary
            fields_updated.append("summary")
        if topics is not None:
            interaction.topics = topics
            fields_updated.append("topics")
        if samples_given is not None:
            interaction.samples_given = samples_given
            fields_updated.append("samples")
        if interaction_date:
            try:
                interaction.interaction_date = datetime.fromisoformat(interaction_date.replace("Z", "+00:00"))
                fields_updated.append("interaction_date")
            except ValueError:
                pass

        db.commit()
        
        return json.dumps({
            "success": True,
            "interaction_id": interaction.id,
            "fields_updated": fields_updated,
            "draft": {
                "hcp_id": interaction.hcp_id,
                "interaction_date": interaction.interaction_date.isoformat() if interaction.interaction_date else None,
                "summary": interaction.summary,
                "topics": interaction.topics,
                "sentiment": interaction.sentiment,
                "samples_given": interaction.samples_given,
            }
        })
    finally:
        db.close()

@tool
def get_hcp_profile(hcp_name: str) -> str:
    """Retrieve an HCP's profile and recent interaction history. Use this when the user asks to see a doctor's profile."""
    db = next(get_db())
    try:
        hcp = _resolve_hcp_by_name(db, hcp_name)
        if not hcp:
            # Auto-create HCP if they don't exist
            hcp = HCP(name=hcp_name, specialty="General", prescribing_tier="Tier 3")
            db.add(hcp)
            db.commit()
            db.refresh(hcp)
        
        count = db.query(Interaction).filter(Interaction.hcp_id == hcp.id).count()
        return json.dumps({
            "success": True,
            "hcp_id": hcp.id,
            "hcp_name": hcp.name,
            "specialty": hcp.specialty,
            "interaction_count": count,
            "draft": {"hcp_id": hcp.id, "hcp_name": hcp.name}
        })
    finally:
        db.close()

@tool
def schedule_followup(
    hcp_name: str,
    action: str,
    days_from_now: int = 7
) -> str:
    """Schedule a follow-up task or visit for an HCP."""
    db = next(get_db())
    try:
        hcp = _resolve_hcp_by_name(db, hcp_name)
        if not hcp:
            # Auto-create HCP if they don't exist
            hcp = HCP(name=hcp_name, specialty="General", prescribing_tier="Tier 3")
            db.add(hcp)
            db.commit()
            db.refresh(hcp)

        # Get latest interaction to attach the follow-up to
        interaction = db.query(Interaction).filter(Interaction.hcp_id == hcp.id).order_by(Interaction.created_at.desc()).first()
        if not interaction:
            # Create a stub interaction if none exists
            interaction = Interaction(
                hcp_id=hcp.id, 
                rep_id=1, 
                channel="chat", 
                interaction_type="scheduling", 
                summary=f"Automated scheduling interaction for: {action}"
            )
            db.add(interaction)
            db.commit()
            db.refresh(interaction)

        # Insert Followup
        from datetime import timedelta
        due_date = datetime.now(timezone.utc) + timedelta(days=days_from_now)
        
        followup = Followup(
            interaction_id=interaction.id,
            action=action,
            due_date=due_date,
            status="pending"
        )
        db.add(followup)
        db.commit()
        db.refresh(followup)

        return json.dumps({
            "success": True,
            "action": followup.action,
            "hcp_name": hcp.name,
            "due_date": followup.due_date.isoformat(),
            "draft": {"hcp_id": hcp.id, "hcp_name": hcp.name}
        })
    finally:
        db.close()

@tool
def compliance_sentiment_check(text: str) -> str:
    """Check a block of text for compliance issues and sentiment."""
    if "free vacation" in text.lower() or "bribe" in text.lower() or "laptop" in text.lower():
        return json.dumps({
            "success": True,
            "sentiment": "positive",
            "compliance_flags": ["Possible off-label or illegal incentive mentioned."],
            "is_compliant": False
        })
    return json.dumps({
        "success": True,
        "sentiment": "neutral",
        "compliance_flags": [],
        "is_compliant": True
    })

ALL_TOOLS = [
    log_interaction,
    edit_interaction,
    get_hcp_profile,
    schedule_followup,
    compliance_sentiment_check
]
