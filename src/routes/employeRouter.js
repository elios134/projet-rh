import { Router } from "express";
import {
    postAddEmploye,
    postUpdateEmploye,
    postDeleteEmploye,
    getLoginEmploye,
    postLoginEmploye,
    getHomeEmploye,
    getLogoutEmploye
} from "../controllers/employeController.js";
import { authguard } from "../services/authguard.js";
import { authguardEmploye } from "../services/authguardEmployes.js";

export const employeRouter = Router();

// Routes CRUD (chef d'entreprise)
employeRouter.post("/add", authguard, postAddEmploye);
employeRouter.post("/:id/update", authguard, postUpdateEmploye);
employeRouter.post("/:id/delete", authguard, postDeleteEmploye);

// Routes espace employé
employeRouter.get("/login", getLoginEmploye);
employeRouter.post("/login", postLoginEmploye);
employeRouter.get("/home", authguardEmploye, getHomeEmploye);
employeRouter.get("/logout", getLogoutEmploye);