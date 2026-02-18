import { PrismaClient } from "../generated/prisma/client.js";
import { adapter } from "../../prisma/adapter.js";

const prisma = new PrismaClient({ adapter });

export async function getHome(req, res) {
    try {
        const userId = req.session.user;

        const employes = await prisma.employe.findMany({
            where: { userId }
        });

        const computers = await prisma.computer.findMany({
            where: { userId },
            include: { employe: true }
        });

        const availableEmployes = await prisma.employe.findMany({
            where: {
                userId,
                computer: null
            }
        });

        const user = await prisma.user.findUnique({
            where: { id: userId }
        });

        // Récupération des conversations avec le dernier message
        const conversations = await prisma.conversation.findMany({
            where: { userId },
            include: {
                employe: true,
                messages: {
                    orderBy: { createdAt: "desc" },
                    take: 1
                }
            },
            orderBy: { updatedAt: "desc" }
        });

        // Ajout du nombre de messages non lus par conversation
        const conversationsWithUnread = await Promise.all(
            conversations.map(async (conv) => {
                const unreadCount = await prisma.message.count({
                    where: {
                        conversationId: conv.id,
                        senderEmployeId: { not: null },
                        read: false
                    }
                });
                return { ...conv, unreadCount };
            })
        );

        res.render("pages/home.twig", {
            title: "Accueil",
            user,
            employes,
            computers,
            availableEmployes,
            conversations: conversationsWithUnread
        });

    } catch (error) {
        console.log(error);
        res.render("pages/home.twig", {
            title: "Accueil",
            error: "Erreur lors du chargement de la page."
        });
    }
}