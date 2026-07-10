import traceback
from app.agent.graph import run_agent
from app.database import SessionLocal

db = SessionLocal()
try:
    res = run_agent('hi', db=db)
    with open('out.txt', 'w', encoding='utf-8') as f:
        f.write(str(res))
except Exception:
    with open('out.txt', 'w', encoding='utf-8') as f:
        f.write(traceback.format_exc())
