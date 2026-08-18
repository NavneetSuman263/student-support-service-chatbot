// =====================================================
// ELEMENTS
// =====================================================
console.log("app.js loaded");
const input = document.getElementById("messageInput");
const sendButton = document.getElementById("sendButton");
const chatBox = document.getElementById("chatBox");
const orb = document.querySelector(".ai-orb");


// =====================================================
// FORMAT AI RESPONSE
// =====================================================

function formatAIResponse(text) {

    if (!text) return "";

    let formatted = String(text);

    // Escape HTML first
    formatted = formatted
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");

    // Bold: **text**
    formatted = formatted.replace(
        /\*\*(.*?)\*\*/g,
        "<strong>$1</strong>"
    );

    // Heading: ### text
    formatted = formatted.replace(
        /^###\s*(.*?)$/gm,
        "<h4>$1</h4>"
    );

    // Heading: ## text
    formatted = formatted.replace(
        /^##\s*(.*?)$/gm,
        "<h3>$1</h3>"
    );

    // Heading: # text
    formatted = formatted.replace(
        /^#\s*(.*?)$/gm,
        "<h3>$1</h3>"
    );

    // Bullet points
    formatted = formatted.replace(
        /^[•*-]\s+(.*?)$/gm,
        "<li>$1</li>"
    );

    // Numbered points
    formatted = formatted.replace(
        /^\d+\.\s+(.*?)$/gm,
        "<li>$1</li>"
    );

    // Wrap consecutive list items
    formatted = formatted.replace(
        /((?:<li>.*?<\/li>\s*)+)/gs,
        "<ul>$1</ul>"
    );

    // Paragraph breaks
    formatted = formatted.replace(
        /\n\s*\n/g,
        "</p><p>"
    );

    // Normal line breaks
    formatted = formatted.replace(
        /\n/g,
        "<br>"
    );

    return `<p>${formatted}</p>`;
}


// =====================================================
// SEND MESSAGE
// =====================================================

async function sendMessage(message = null) {

    const text = message || input.value.trim();

    if (!text) return;


    // Add user message
    addMessage(text, "user");

    // Clear input
    input.value = "";


    // AI thinking
    const thinkingMessage = addThinkingMessage();


    // Orb animation
    if (orb) {
        orb.classList.add("thinking");
    }


    try {

        const response = await fetch(
            "http://127.0.0.1:8000/chat",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    message: text
                })
            }
        );


        // Check server response
        if (!response.ok) {
            throw new Error(
                `Server error: ${response.status}`
            );
        }


        const data = await response.json();


        // Remove thinking bubble
        if (thinkingMessage) {
            thinkingMessage.remove();
        }


        // AI response
        if (data.reply) {

            addMessage(
                data.reply,
                "bot"
            );

        }

        // Backend error
        else if (data.error) {

            addMessage(
                "⚠️ " + data.error,
                "bot"
            );

        }

        // Unexpected response
        else {

            addMessage(
                "⚠️ AI returned an unexpected response.",
                "bot"
            );

        }


    } catch (error) {

        console.error("Chat error:", error);


        // Remove thinking bubble
        if (thinkingMessage) {
            thinkingMessage.remove();
        }


        // Show connection error
        addMessage(
            "⚠️ I'm unable to connect to the AI server right now. Please make sure the backend is running.",
            "bot"
        );

    }


    // Stop orb animation
    if (orb) {
        orb.classList.remove("thinking");
    }
}


// =====================================================
// ADD MESSAGE
// =====================================================

function addMessage(text, type) {

    const message = document.createElement("div");


    // Message class
    message.classList.add(
        "message",
        type === "user"
            ? "user-message"
            : "bot-message"
    );


    // Avatar
    const avatar = document.createElement("div");

    avatar.classList.add("avatar");

    avatar.textContent =
        type === "user"
            ? "👤"
            : "🤖";


    // Message content
    const content = document.createElement("div");

    content.classList.add(
        "message-content"
    );


    // Format AI response
    if (type === "bot") {

        content.innerHTML =
            formatAIResponse(text);

    }

    // User message
    else {

        content.textContent = text;

    }


    // Build message
    message.appendChild(avatar);

    message.appendChild(content);

    chatBox.appendChild(message);


    // Scroll
    scrollToBottom();
}


// =====================================================
// AI THINKING MESSAGE
// =====================================================

function addThinkingMessage() {

    const message =
        document.createElement("div");


    message.classList.add(
        "message",
        "bot-message",
        "thinking-message"
    );


    // Avatar
    const avatar =
        document.createElement("div");

    avatar.classList.add("avatar");

    avatar.textContent = "🤖";


    // Content
    const content =
        document.createElement("div");

    content.classList.add(
        "message-content"
    );


    content.innerHTML = `
        <span class="thinking-text">
            AI is thinking
            <span class="dots">
                <span>.</span>
                <span>.</span>
                <span>.</span>
            </span>
        </span>
    `;


    message.appendChild(avatar);

    message.appendChild(content);

    chatBox.appendChild(message);


    scrollToBottom();


    return message;
}


// =====================================================
// AUTO SCROLL
// =====================================================

function scrollToBottom() {

    setTimeout(() => {

        chatBox.scrollTo({
            top: chatBox.scrollHeight,
            behavior: "smooth"
        });

    }, 50);
}


// =====================================================
// SEND BUTTON
// =====================================================

sendButton.addEventListener(
    "click",
    () => {

        sendMessage();

    }
);


// =====================================================
// ENTER KEY
// =====================================================

input.addEventListener(
    "keydown",
    (event) => {

        if (event.key === "Enter") {

            event.preventDefault();

            sendMessage();

        }

    }
);


// =====================================================
// QUICK ACTION BUTTONS
// =====================================================

const actionCards =
    document.querySelectorAll(".action-card");


actionCards.forEach(card => {

    card.addEventListener(
        "click",
        () => {

            const message =
                card.dataset.message;


            if (message) {

                sendMessage(message);

            }

        }
    );

});