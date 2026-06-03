import json
from pathlib import Path
from datetime import datetime


DATA_FILE = Path(__file__).resolve().parent.parent / "data" / "conversations.json"


def save_conversation(session_id: str, user_message: str, assistant_response: str) -> None:
    DATA_FILE.parent.mkdir(parents=True, exist_ok=True)

    if not DATA_FILE.exists():
        DATA_FILE.write_text("[]", encoding="utf-8")

    conversations = json.loads(DATA_FILE.read_text(encoding="utf-8"))

    conversations.append({
        "timestamp": datetime.utcnow().isoformat(),
        "session_id": session_id,
        "user_message": user_message,
        "assistant_response": assistant_response
    })

    DATA_FILE.write_text(
        json.dumps(conversations, indent=2, ensure_ascii=False),
        encoding="utf-8"
    )