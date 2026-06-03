from pydantic import BaseModel
from typing import Optional


class ChatRequest(BaseModel):
    user_message: str
    session_id: Optional[str] = "demo-session"


class ChatResponse(BaseModel):
    user_message: str
    assistant_response: str