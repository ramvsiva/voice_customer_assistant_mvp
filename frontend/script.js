const startButton = document.getElementById("startButton");
const stopButton = document.getElementById("stopButton");
const transcriptElement = document.getElementById("transcript");
const answerElement = document.getElementById("answer");
const statusElement = document.getElementById("status");

const API_URL = "http://localhost:8000/chat";

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

let recognition = null;

if (!SpeechRecognition) {
    statusElement.textContent = "Speech recognition is not supported in this browser. Use Chrome or Edge.";
    startButton.disabled = true;
} else {
    recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
        statusElement.textContent = "Listening...";
    };

    recognition.onresult = async (event) => {
        const transcript = event.results[0][0].transcript;
        transcriptElement.textContent = transcript;
        statusElement.textContent = "Processing with local AI...";

        await sendToBackend(transcript);
    };

    recognition.onerror = (event) => {
        statusElement.textContent = `Speech recognition error: ${event.error}`;
    };

    recognition.onend = () => {
        if (statusElement.textContent === "Listening...") {
            statusElement.textContent = "Stopped listening.";
        }
    };
}

startButton.addEventListener("click", () => {
    if (recognition) {
        recognition.start();
    }
});

stopButton.addEventListener("click", () => {
    if (recognition) {
        recognition.stop();
        statusElement.textContent = "Stopped.";
    }
});

async function sendToBackend(userMessage) {
    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                user_message: userMessage,
                session_id: "demo-session"
            })
        });

        if (!response.ok) {
            throw new Error("Backend request failed.");
        }

        const data = await response.json();

        answerElement.textContent = data.assistant_response;
        statusElement.textContent = "Answer received.";

        speakAnswer(data.assistant_response);

    } catch (error) {
        const message = "Could not contact the backend. Please check if FastAPI is running.";
        answerElement.textContent = message;
        statusElement.textContent = error.message;
        speakAnswer(message);
    }
}

function speakAnswer(text) {
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    utterance.rate = 1.0;
    utterance.pitch = 1.0;

    window.speechSynthesis.speak(utterance);
}