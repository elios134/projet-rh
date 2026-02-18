import { Router } from "express";
import { getHome } from "../controllers/homeController.js";
import { authguard } from "../services/authguard.js";

export const homeRouter = Router();

homeRouter.get("/", authguard, getHome);