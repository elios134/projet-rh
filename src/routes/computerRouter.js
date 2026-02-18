import { Router } from "express";
import { postAddComputer, postAssignComputer, postDeleteComputer, postReportBroken, postFixComputer } from "../controllers/computerController.js";
import { authguard } from "../services/authguard.js";
import { authguardEmploye } from "../services/authguardEmployes.js";

export const computerRouter = Router();

computerRouter.post("/add", authguard, postAddComputer);
computerRouter.post("/:id/assign", authguard, postAssignComputer);
computerRouter.post("/:id/delete", authguard, postDeleteComputer);
computerRouter.post("/:id/fix", authguard, postFixComputer);
computerRouter.post("/report-broken", authguardEmploye, postReportBroken);