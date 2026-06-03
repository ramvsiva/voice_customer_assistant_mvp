const startButton = document.getElementById("startButton");
const stopButton = document.getElementById("stopButton");
const transcriptElement = document.getElementById("transcript");
const answerElement = document.getElementById("answer");
const statusElement = document.getElementById("status");

const API_URL = "http://localhost:8000/chat";

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

let recognition = null;
let botActive = true;
let isSpeaking = false;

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

        if (botActive && !isSpeaking) {
            restartListeningWithDelay();
        }
    };

    recognition.onend = () => {
        if (botActive && !isSpeaking) {
            restartListeningWithDelay();
        }
    };
}

startButton.addEventListener("click", () => {
    botActive = true;
    startListening();
});

stopButton.addEventListener("click", stopAssistant);

function stopAssistant() {
    botActive = false;
    isSpeaking = false;

    if (recognition) {
        try {
            recognition.stop();
        } catch (error) {
            // Ignore if recognition is already stopped.
        }
    }

    if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
    }

    statusElement.textContent = "Voice assistant stopped. Click Start Speaking to continue.";
}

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

        speakAnswer(data.assistant_response, true);

    } catch (error) {
        const message = "Could not contact the backend. Please check if FastAPI is running.";
        answerElement.textContent = message;
        statusElement.textContent = error.message;
        speakAnswer(message, true);
    }
}

function speakAnswer(text, listenAfterSpeaking = false) {
    if (!("speechSynthesis" in window)) {
        statusElement.textContent = "Speech output is not supported in this browser.";
        return;
    }

    isSpeaking = true;

    if (recognition) {
        try {
            recognition.stop();
        } catch (error) {
            // Ignore if recognition is already stopped.
        }
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    utterance.rate = 0.95;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;

    const voices = window.speechSynthesis.getVoices();

    const englishVoice = voices.find(voice =>
        voice.lang && voice.lang.toLowerCase().startsWith("en")
    );

    if (englishVoice) {
        utterance.voice = englishVoice;
    }

    utterance.onstart = () => {
        statusElement.textContent = "Speaking answer...";
    };

    utterance.onend = () => {
        isSpeaking = false;

        if (botActive && listenAfterSpeaking) {
            statusElement.textContent = "Ready to listen again.";
            restartListeningWithDelay();
        } else {
            statusElement.textContent = "Ready.";
        }
    };

    utterance.onerror = (event) => {
        isSpeaking = false;
        statusElement.textContent = `Speech output error: ${event.error}`;

        if (botActive && listenAfterSpeaking) {
            restartListeningWithDelay();
        }
    };

    window.speechSynthesis.speak(utterance);
}

function startListening() {
    if (!recognition || isSpeaking || !botActive) {
        return;
    }

    try {
        recognition.start();
    } catch (error) {
        statusElement.textContent = "Listening is already active.";
    }
}

function restartListeningWithDelay() {
    setTimeout(() => {
        startListening();
    }, 700);
}

function getTimeBasedGreeting() {
    const currentHour = new Date().getHours();

    if (currentHour < 12) {
        return "Good morning";
    }

    if (currentHour < 18) {
        return "Good afternoon";
    }

    return "Good evening";
}

function startWelcomeMessage() {
    const greeting = getTimeBasedGreeting();
    const welcomeMessage = `${greeting}. Welcome to the local customer support assistant. What can I do for you today?`;

    answerElement.textContent = welcomeMessage;
    statusElement.textContent = "Starting voice assistant...";

    speakAnswer(welcomeMessage, true);
}

window.addEventListener("load", () => {
    botActive = true;

    setTimeout(() => {
        startWelcomeMessage();
    }, 800);
});