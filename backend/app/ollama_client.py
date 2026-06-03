import requests
from app.prompts import SYSTEM_PROMPT


OLLAMA_URL = "http://localhost:11434/api/generate"
MODEL_NAME = "llama3.2:3b"


def ask_local_llm(user_message: str) -> str:
    prompt = f"""
{SYSTEM_PROMPT}

Customer question:
{user_message}

Assistant answer:
"""

    payload = {
        "model": MODEL_NAME,
        "prompt": prompt,
        "stream": False,
        "options": {
            "temperature": 0.1,
            "top_p": 0.8
        }
    }

    try:
        response = requests.post(OLLAMA_URL, json=payload, timeout=60)
        response.raise_for_status()

        data = response.json()
        answer = data.get("response", "").strip()

        if not answer:
            return "Sorry, I could not generate an answer. Please try again."

        return answer

    except requests.exceptions.ConnectionError:
        return "The local AI model is not running. Please start Ollama and try again."

    except requests.exceptions.Timeout:
        return "The local AI model took too long to respond. Please try again."

    except Exception as error:
        return f"Something went wrong while contacting the local AI model: {str(error)}"