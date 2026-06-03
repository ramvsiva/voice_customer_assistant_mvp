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
        normalized_message = user_message.lower().strip()

        if normalized_message in ["thank you", "thanks", "thank you very much", "thanks a lot"]:
            assistant_response = "You're welcome. Is there anything else I can help you with today?"

        elif normalized_message in ["bye", "goodbye", "see you", "see you later"]:
            assistant_response = "Goodbye. Have a nice day."

        elif normalized_message in ["hello", "hi", "hey"]:
            assistant_response = "Hello. How can I help you today?"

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