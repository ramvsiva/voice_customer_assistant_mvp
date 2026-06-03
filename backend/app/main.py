from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.models import ChatRequest, ChatResponse
from app.ollama_client import ask_local_llm
from app.storage import save_conversation


app = FastAPI(title="Local Voice Customer Assistant MVP")


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def health_check():
    return {
        "status": "running",
        "message": "Local Voice Customer Assistant backend is active"
    }


@app.post("/chat", response_model=ChatResponse)
def chat(request: ChatRequest):
    user_message = request.user_message.strip()

    if not user_message:
        assistant_response = "Please say your question again."
    else:
        assistant_response = ask_local_llm(user_message)

    save_conversation(
        session_id=request.session_id or "demo-session",
        user_message=user_message,
        assistant_response=assistant_response
    )

    print("User:", user_message)
    print("Assistant:", assistant_response)

    return ChatResponse(
        user_message=user_message,
        assistant_response=assistant_response
    )