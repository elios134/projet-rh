import { PrismaClient } from "../generated/prisma/client.js";
import { adapter } from "../../prisma/adapter.js";

const prisma = new PrismaClient({ adapter });

// CÔTÉ EMPLOYÉ
// Page conversation de l'employé avec son chef
export async function getEmployeConversation(req, res) {
    try {
        const employeId = req.session.employe;

        const employe = await prisma.employe.findUnique({
            where: { id: employeId }
        });

        // Récupère ou crée la conversation avec son chef
        let conversation = await prisma.conversation.findFirst({
            where: { employeId, userId: employe.userId },
            include: {
                messages: {
                    orderBy: { createdAt: "asc" },
                    include: {
                        senderEmploye: true,
                        senderUser: true
                    }
                }
            }
        });

        if (!conversation) {
            conversation = await prisma.conversation.create({
                data: { employeId, userId: employe.userId },
                include: {
                    messages: {
                        orderBy: { createdAt: "asc" },
                        include: {
                            senderEmploye: true,
                            senderUser: true
                        }
                    }
                }
            });
        }

        // Marquer les messages du chef comme lus
        await prisma.message.updateMany({
            where: {
                conversationId: conversation.id,
                senderUserId: { not: null },
                read: false
            },
            data: { read: true }
        });

        res.render("pages/employeConversation.twig", {
            title: "Messagerie",
            conversation,
            currentEmployeId: employeId
        });

    } catch (error) {
        console.log(error);
        res.redirect("/employes/home");
    }
}


// CÔTÉ CHEf
// Chef ouvre une conversation
export async function getUserConversation(req, res) {
    try {
        const userId = req.session.user;
        const conversationId = parseInt(req.params.id);

        const conversation = await prisma.conversation.findFirst({
            where: { id: conversationId, userId },
            include: {
                employe: true,
                messages: {
                    orderBy: { createdAt: "asc" },
                    include: {
                        senderEmploye: true,
                        senderUser: true
                    }
                }
            }
        });

        if (!conversation) return res.redirect("/home");

        // Marquer les messages de l'employé comme lus
        await prisma.message.updateMany({
            where: {
                conversationId,
                senderEmployeId: { not: null },
                read: false
            },
            data: { read: true }
        });

        res.render("pages/userConversation.twig", {
            title: `Conversation avec ${conversation.employe.firstName}`,
            conversation,
            currentUserId: userId
        });

    } catch (error) {
        console.log(error);
        res.redirect("/home");
    }
}

// Nombre total de messages non lus pour le badge header
export async function getUnreadCount(req, res) {
    try {
        const userId = req.session.user;
        const count = await prisma.message.count({
            where: {
                conversation: { userId },
                senderEmployeId: { not: null },
                read: false
            }
        });
        res.json({ count });
    } catch (error) {
        res.json({ count: 0 });
    }
}