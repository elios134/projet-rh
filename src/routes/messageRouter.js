import { Router } from "express";
import { authguard } from "../services/authguard.js";
import { authguardEmploye } from "../services/authguardEmployes.js";
import {
    getEmployeConversation,
    getUserConversation,
    getUnreadCount
} from "../controllers/messageController.js";

export const messageRouter = Router();

// Côté employé
messageRouter.get("/employes/messages", authguardEmploye, getEmployeConversation);

// Côté chef
messageRouter.get("/messages/unread-count", authguard, getUnreadCount);
messageRouter.get("/messages/:id", authguard, getUserConversation);