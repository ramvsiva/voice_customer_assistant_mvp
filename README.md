# Local Voice Customer Assistant MVP

A small local-first English voice-based customer support assistant.

The user speaks in English, the browser converts speech to text, sends the text to a Python FastAPI backend, the backend calls a local Ollama LLM, returns a customer-support-style answer, and the browser speaks the answer back.

## Demo Goal

This MVP demonstrates the complete voice assistant loop:

```text
Voice input
→ browser speech recognition
→ FastAPI backend
→ local Ollama LLM
→ assistant response
→ browser speech output
→ local conversation log
```

The project is intentionally simple and demo-ready.

## Use Case

Natural-language speech-based customer assistant for property maintenance and service request scenarios.

Example questions:

```text
How can I report water damage?
How do I create a maintenance request?
What information should I include in a service ticket?
How can I update my contact details?
Can you summarize my issue?
```

## Features

```text
- English voice input in the browser
- Time-based welcome greeting
- Browser text-to-speech response
- FastAPI backend
- Local Ollama LLM integration
- Local JSON conversation logging
- Simple rule-based replies for greetings, thanks, and goodbye
- Stop button to stop the voice loop
- No paid APIs
- No AWS or cloud deployment
- No custom model training
```

## Tech Stack

```text
Frontend: HTML, CSS, JavaScript
Voice input: Browser Web Speech API
Voice output: Browser speechSynthesis
Backend: Python FastAPI
LLM: Ollama with llama3.2:3b
Storage: Local JSON file
```

## Project Structure

```text
voice_customer_assistant_mvp/
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── models.py
│   │   ├── ollama_client.py
│   │   ├── prompts.py
│   │   └── storage.py
│   ├── data/
│   │   └── conversations.json
│   └── requirements.txt
│
├── frontend/
│   ├── index.html
│   ├── script.js
│   └── style.css
│
├── .gitignore
└── README.md
```

## Backend Files

```text
main.py
Central FastAPI controller. It exposes the health check route and the /chat route.

models.py
Defines the request and response data structure using Pydantic.

ollama_client.py
Sends the user question to the local Ollama model and returns the generated answer.

prompts.py
Defines the assistant behavior, domain rules, and response style.

storage.py
Saves every user message and assistant response into a local JSON file.
```

## Frontend Files

```text
index.html
Defines the browser UI structure.

style.css
Adds simple professional styling for the demo page.

script.js
Handles browser speech recognition, backend calls, speech output, welcome greeting, and stop/start behavior.
```

## Setup

### 1. Install Ollama

Install Ollama and confirm it works:

```bash
ollama --version
```

Pull the model:

```bash
ollama pull llama3.2:3b
```

Test the model:

```bash
ollama run llama3.2:3b
```

### 2. Create Python Environment

From the project root:

```bash
cd backend
python -m venv ../.venv
source ../.venv/bin/activate
```

On Windows PowerShell:

```powershell
cd backend
python -m venv ../.venv
..\.venv\Scripts\activate
```

### 3. Install Backend Dependencies

```bash
pip install -r requirements.txt
```

### 4. Run Backend

From the `backend` folder:

```bash
uvicorn app.main:app --reload --port 8000
```

Backend health check:

```text
http://localhost:8000
```

Expected response:

```json
{
  "status": "running",
  "message": "Local Voice Customer Assistant backend is active"
}
```

### 5. Run Frontend

Open a new terminal and run:

```bash
cd frontend
python -m http.server 5500 --bind 127.0.0.1
```

Open in Chrome or Edge:

```text
http://localhost:5500
```

## Demo Flow

```text
1. Start Ollama.
2. Start the FastAPI backend.
3. Start the frontend server.
4. Open the browser UI.
5. The assistant greets the user based on local time.
6. The user speaks a maintenance-related question.
7. The transcript appears in the UI.
8. The backend sends the text to Ollama.
9. The assistant answer appears in the UI.
10. The browser speaks the answer.
11. The conversation is saved locally.
```

## Example Demo Question

```text
How can I report water damage?
```

Example answer:

```text
To report water damage, please gather the following information:
1. Your property's address or location.
2. A description of the water damage.
3. Any relevant photos or videos.
You can report the issue through your usual maintenance or support channel.
```

## Conversation Log

Conversations are saved locally in:

```text
backend/data/conversations.json
```

This file acts as a simple local audit trail for the MVP.

In a production version, this could be replaced with MongoDB, PostgreSQL, or a ticketing system.

## Current MVP Scope

Included:

```text
- Local browser UI
- Speech-to-text
- Text-to-speech
- FastAPI backend
- Local Ollama LLM
- Local JSON logging
- Simple maintenance support domain
```

Not included:

```text
- Cloud deployment
- Authentication
- Realtime streaming
- Custom model training
- Real ticket creation
- CRM or ERP integration
- Company-specific RAG knowledge base
```

## Future Improvements

```text
- Add RAG over company FAQs or maintenance documents
- Add MongoDB for structured conversation storage
- Add ticket creation workflow
- Add intent classification
- Add multilingual support
- Add monitoring for latency, hallucination risk, and cost
- Add integration with CRM, ERP, or service desk systems
```

## Interview Explanation

This MVP was built to demonstrate the end-to-end architecture of a local voice-based customer assistant.

The focus is not on building a full production system immediately. The focus is to prove the core workflow:

```text
speech input
→ backend processing
→ local LLM response
→ speech output
→ conversation logging
```

The design is intentionally simple, local-first, and extendable.
