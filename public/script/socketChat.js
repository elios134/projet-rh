// Connexion WebSocket native
const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
const ws = new WebSocket(`${protocol}//${window.location.host}`);

const chatMessages = document.querySelector("#chatMessages");
const messageInput = document.querySelector("#messageInput");
const sendBtn      = document.querySelector("#sendBtn");



// Scroll automatique en bas
function scrollToBottom() {
    chatMessages.scrollTop = chatMessages.scrollHeight;
}
scrollToBottom();

// Formater une date
function formatDate(isoString) {
    const d = new Date(isoString);
    const day     = String(d.getDate()).padStart(2, "0");
    const month   = String(d.getMonth() + 1).padStart(2, "0");
    const hours   = String(d.getHours()).padStart(2, "0");
    const minutes = String(d.getMinutes()).padStart(2, "0");
    return `${day}/${month} à ${hours}:${minutes}`;
}

// Ajouter un message dans le DOM
function appendMessage(content, createdAt, isOwn) {
    const div = document.createElement("div");
    div.classList.add("message", isOwn ? "message-right" : "message-left");
    div.innerHTML = `
        <div class="message-bubble">${content}</div>
        <div class="message-time">${formatDate(createdAt)}</div>
    `;
    chatMessages.appendChild(div);
    scrollToBottom();
}

// Une fois connecté au serveur WebSocket, rejoindre la conversation
ws.addEventListener("open", () => {
    ws.send(JSON.stringify({
        type: "join",
        conversationId: CONVERSATION_ID
    }));
});

// Réception d'un message en temps réel
ws.addEventListener("message", (event) => {
    const data = JSON.parse(event.data);

    if (data.type === "newMessage") {
        const isOwn = SENDER_USER_ID
            ? data.senderUserId === SENDER_USER_ID
            : data.senderEmployeId === SENDER_EMPLOYE_ID;

        appendMessage(data.content, data.createdAt, isOwn);
    }
});

// Envoyer un message
function sendMessage() {
    const content = messageInput.value.trim();
    if (!content || ws.readyState !== WebSocket.OPEN) return;

    ws.send(JSON.stringify({
        type:            "message",
        conversationId:  CONVERSATION_ID,
        content,
        senderEmployeId: SENDER_EMPLOYE_ID,
        senderUserId:    SENDER_USER_ID
    }));

    messageInput.value = "";
}

sendBtn.addEventListener("click", sendMessage);

// Envoyer avec la touche Entrée
messageInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
});

// Gestion des erreurs de connexion
ws.addEventListener("error", () => {
    console.error("Erreur WebSocket");
});

ws.addEventListener("close", () => {
    console.log("Connexion WebSocket fermée");
});
