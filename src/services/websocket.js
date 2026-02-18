import { WebSocketServer } from "ws"
import { PrismaClient } from "../generated/prisma/client.js"
import { adapter } from "../../prisma/adapter.js"

const prisma = new PrismaClient({ adapter })

// Map des rooms : { conversationId: Set<WebSocket> }
const rooms = new Map()

export function initWebSocket(httpServer) {
    const wss = new WebSocketServer({ server: httpServer })

    wss.on("connection", (ws) => {
        console.log("Nouvelle connexion WebSocket")

        let currentConversationId = null

        ws.on("message", async (rawData) => {
            try {
                const data = JSON.parse(rawData)

                // Rejoindre une conversation
                if (data.type === "join") {
                    currentConversationId = String(data.conversationId)

                    if (!rooms.has(currentConversationId)) {
                        rooms.set(currentConversationId, new Set())
                    }
                    rooms.get(currentConversationId).add(ws)
                }

                // Envoyer un message
                if (data.type === "message") {
                    await handleMessage(data)
                }

            } catch (error) {
                console.error("Erreur WebSocket :", error)
            }
        })

        ws.on("close", () => {
            if (currentConversationId && rooms.has(currentConversationId)) {
                rooms.get(currentConversationId).delete(ws)
                if (rooms.get(currentConversationId).size === 0) {
                    rooms.delete(currentConversationId)
                }
            }
            console.log("Déconnexion WebSocket")
        })
    })
}

async function handleMessage(data) {
    const { conversationId, content, senderEmployeId, senderUserId } = data

    const message = await prisma.message.create({
        data: {
            content,
            conversationId: parseInt(conversationId),
            senderEmployeId: senderEmployeId ? parseInt(senderEmployeId) : null,
            senderUserId: senderUserId ? parseInt(senderUserId) : null
        }
    })

    await prisma.conversation.update({
        where: { id: parseInt(conversationId) },
        data: { updatedAt: new Date() }
    })

    // Diffuse à tous les clients de la room
    const roomKey = String(conversationId)
    if (rooms.has(roomKey)) {
        const payload = JSON.stringify({
            type: "newMessage",
            id: message.id,
            content: message.content,
            createdAt: message.createdAt,
            senderEmployeId: message.senderEmployeId,
            senderUserId: message.senderUserId
        })

        rooms.get(roomKey).forEach((client) => {
            if (client.readyState === 1) {
                client.send(payload)
            }
        })
    }
}