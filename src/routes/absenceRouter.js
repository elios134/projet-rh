import { Router } from "express";
import { authguard } from "../services/authguard.js";
import { authguardEmploye } from "../services/authguardEmployes.js";
import {
    getCalendrier,
    getAbsences,
    postApprouverAbsence,
    postRefuserAbsence,
    deleteAbsence,
    getCalendrierEmploye,
    getAbsencesEmploye,
    postDemandeAbsence,
    deleteAbsenceEmploye
} from "../controllers/absenceController.js";

export const absenceRouter = Router();

// Côté employé
absenceRouter.get("/employes/calendrier", authguardEmploye, getCalendrierEmploye);
absenceRouter.get("/employes/absences", authguardEmploye, getAbsencesEmploye);
absenceRouter.post("/employes/absences", authguardEmploye, postDemandeAbsence);
absenceRouter.post("/employes/absences/:id/delete", authguardEmploye, deleteAbsenceEmploye);

// Côté chef
absenceRouter.get("/calendrier", authguard, getCalendrier);
absenceRouter.get("/absences", authguard, getAbsences);
absenceRouter.post("/absences/:id/approuver", authguard, postApprouverAbsence);
absenceRouter.post("/absences/:id/refuser", authguard, postRefuserAbsence);
absenceRouter.post("/absences/:id/delete", authguard, deleteAbsence);