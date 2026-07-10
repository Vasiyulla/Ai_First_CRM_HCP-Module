"""
Seed demo data — loads sample HCPs, reps, and interactions for the demo.
Run with: python scripts/seed_demo_data.py
"""

import sys
import os

# Add parent directory to path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from datetime import datetime, timezone, timedelta
from app.database import SessionLocal, init_db
from app.models.hcp import HCP
from app.models.rep import Rep
from app.models.interaction import Interaction
from app.models.followup import Followup


def seed():
    """Seed the database with demo data."""
    init_db()
    db = SessionLocal()

    try:
        # Check if data already exists
        if db.query(HCP).count() > 0:
            print("⚠️  Database already has data. Skipping seed.")
            print(f"   HCPs: {db.query(HCP).count()}")
            print(f"   Reps: {db.query(Rep).count()}")
            print(f"   Interactions: {db.query(Interaction).count()}")
            return

        # --- Reps ---
        rep1 = Rep(
            name="Rahul Verma",
            email="rahul.verma@pharma.com",
            role="Senior Field Representative",
            territory="Mumbai - Western Region",
        )
        rep2 = Rep(
            name="Priya Singh",
            email="priya.singh@pharma.com",
            role="Field Representative",
            territory="Delhi - Northern Region",
        )
        db.add_all([rep1, rep2])
        db.flush()

        # --- HCPs ---
        hcp1 = HCP(
            name="Dr. Ananya Sharma",
            specialty="Cardiology",
            hospital="City Heart Institute, Mumbai",
            phone="+91-98765-43210",
            email="a.sharma@cityheart.in",
            prescribing_tier="high",
        )
        hcp2 = HCP(
            name="Dr. Vikram Mehta",
            specialty="Neurology",
            hospital="National Brain Research Centre, Delhi",
            phone="+91-98765-43211",
            email="v.mehta@nbrc.in",
            prescribing_tier="high",
        )
        hcp3 = HCP(
            name="Dr. Riya Patel",
            specialty="Oncology",
            hospital="Tata Memorial Hospital, Mumbai",
            phone="+91-98765-43212",
            email="r.patel@tatamemorial.in",
            prescribing_tier="medium",
        )
        hcp4 = HCP(
            name="Dr. Sanjay Gupta",
            specialty="Endocrinology",
            hospital="AIIMS, Delhi",
            phone="+91-98765-43213",
            email="s.gupta@aiims.in",
            prescribing_tier="medium",
        )
        db.add_all([hcp1, hcp2, hcp3, hcp4])
        db.flush()

        # --- Interactions ---
        now = datetime.now(timezone.utc)

        interaction1 = Interaction(
            hcp_id=hcp1.id,
            rep_id=rep1.id,
            channel="form",
            interaction_type="visit",
            interaction_date=now - timedelta(days=3),
            summary="Discussed the new Phase III cardiology trial results for Atorvastatin XR. Dr. Sharma was highly receptive and requested detailed efficacy data. Provided 20-unit sample pack.",
            raw_notes="Met Dr. Sharma at City Heart Institute. Showed her the Phase III trial results for Atorvastatin XR — she was very interested in the LDL reduction data. She asked for more samples and wants to try it with 5 patients first. Left a 20-unit sample pack.",
            topics=["Atorvastatin XR", "Phase III trial", "LDL reduction", "cardiology"],
            sentiment="positive",
            samples_given=["Atorvastatin XR 10mg x20"],
            compliance_flags=[],
        )

        interaction2 = Interaction(
            hcp_id=hcp2.id,
            rep_id=rep2.id,
            channel="chat",
            interaction_type="call",
            interaction_date=now - timedelta(days=1),
            summary="Phone call with Dr. Mehta regarding Gabapentin dosage guidelines for neuropathic pain. Doctor had concerns about side effects in elderly patients.",
            raw_notes="Called Dr. Mehta to follow up on Gabapentin. He's been using it for neuropathic pain patients but is concerned about dizziness in elderly patients. I shared the latest safety data from the Phase IV study. He seemed neutral — wants to see more real-world evidence before changing his prescribing pattern.",
            topics=["Gabapentin", "neuropathic pain", "elderly safety", "Phase IV study"],
            sentiment="neutral",
            samples_given=[],
            compliance_flags=[],
        )

        interaction3 = Interaction(
            hcp_id=hcp3.id,
            rep_id=rep1.id,
            channel="form",
            interaction_type="visit",
            interaction_date=now - timedelta(days=5),
            summary="Presented new oncology drug Pembrolizumab data to Dr. Patel. She highlighted concerns about cost accessibility for patients at government-funded hospitals.",
            raw_notes="Visited Dr. Patel at Tata Memorial. Presented Pembrolizumab data for non-small cell lung cancer. She was impressed by survival data but frustrated about pricing. Said most of her patients can't afford it. She suggested a patient assistance program would help. Overall impression was mixed.",
            topics=["Pembrolizumab", "NSCLC", "drug pricing", "patient access"],
            sentiment="neutral",
            samples_given=["Pembrolizumab info kit"],
            compliance_flags=[],
        )

        interaction4 = Interaction(
            hcp_id=hcp4.id,
            rep_id=rep2.id,
            channel="chat",
            interaction_type="email",
            interaction_date=now - timedelta(hours=12),
            summary="Email exchange with Dr. Gupta about Metformin ER prescribing patterns. He requested the latest comparative efficacy study vs Sitagliptin.",
            raw_notes="Dr. Gupta emailed asking about our Metformin ER extended-release formulation. Wants to compare it with Sitagliptin for Type 2 diabetes management. I sent him the Chen et al. 2024 comparative study. He replied saying he'll review it before our next meeting.",
            topics=["Metformin ER", "Sitagliptin", "Type 2 diabetes", "comparative efficacy"],
            sentiment="positive",
            samples_given=[],
            compliance_flags=[],
        )

        db.add_all([interaction1, interaction2, interaction3, interaction4])
        db.flush()

        # --- Followups ---
        followup1 = Followup(
            interaction_id=interaction1.id,
            action="Deliver additional Atorvastatin XR samples and collect feedback from Dr. Sharma on initial patient trials",
            due_date=now + timedelta(days=4),
            status="pending",
        )

        followup2 = Followup(
            interaction_id=interaction3.id,
            action="Share patient assistance program details with Dr. Patel for Pembrolizumab",
            due_date=now + timedelta(days=2),
            status="pending",
        )

        followup3 = Followup(
            interaction_id=interaction4.id,
            action="Schedule in-person meeting with Dr. Gupta to discuss Metformin ER study results",
            due_date=now + timedelta(days=7),
            status="pending",
        )

        db.add_all([followup1, followup2, followup3])

        db.commit()
        print("Demo data seeded successfully!")
        print(f"   [HCPs] {db.query(HCP).count()} created")
        print(f"   [Reps] {db.query(Rep).count()} created")
        print(f"   [Interactions] {db.query(Interaction).count()} created")
        print(f"   [Followups] {db.query(Followup).count()} created")

    except Exception as e:
        db.rollback()
        print(f"Error seeding data: {e}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    seed()
