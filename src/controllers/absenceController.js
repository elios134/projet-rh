import { PrismaClient } from "../generated/prisma/client.js";
import { adapter } from "../../prisma/adapter.js";

const prisma = new PrismaClient({ adapter });

// Page calendrier employé
export async function getCalendrierEmploye(req, res) {
    try {
        const employeId = req.session.employe;

        const employe = await prisma.employe.findUnique({
            where: { id: employeId }
        });

        res.render("pages/calendrierEmploye.twig", {
            title: "Mon calendrier",
            employe
        });

    } catch (error) {
        console.log(error);
        res.redirect("/employes/home");
    }
}

// Récupérer les absences de l'employé (pour FullCalendar)
export async function getAbsencesEmploye(req, res) {
    try {
        const employeId = req.session.employe;

        const absences = await prisma.absence.findMany({
            where: { employeId }
        });

        // Formatage pour FullCalendar
        const events = absences.map((a) => ({
            id: a.id,
            title: a.type === "CONGE" ? "Congé payé" : "Télétravail",
            start: a.dateDebut,
            end: a.dateFin,
            color: getColor(a.type, a.statut),
            extendedProps: {
                type: a.type,
                statut: a.statut
            }
        }));

        res.json(events);

    } catch (error) {
        res.json([]);
    }
}

// Créer une demande d'absence (employé)
export async function postDemandeAbsence(req, res) {
    try {
        const employeId = req.session.employe;
        const { type, dateDebut, dateFin } = req.body;

        const employe = await prisma.employe.findUnique({
            where: { id: employeId }
        });

        await prisma.absence.create({
            data: {
                type,
                dateDebut: new Date(dateDebut),
                dateFin: new Date(dateFin),
                statut: "EN_ATTENTE",
                employeId,
                userId: employe.userId
            }
        });

        res.json({ success: true });

    } catch (error) {
        console.log(error);
        res.json({ success: false });
    }
}

// Supprimer une absence (employé — uniquement si EN_ATTENTE)
export async function deleteAbsenceEmploye(req, res) {
    try {
        const employeId = req.session.employe;
        const absenceId = parseInt(req.params.id);

        const absence = await prisma.absence.findFirst({
            where: { id: absenceId, employeId, statut: "EN_ATTENTE" }
        });

        if (!absence) return res.json({ success: false });

        await prisma.absence.delete({ where: { id: absenceId } });

        res.json({ success: true });

    } catch (error) {
        console.log(error);
        res.json({ success: false });
    }
}




// Page calendrier chef
export async function getCalendrier(req, res) {
    try {
        const userId = req.session.user;

        const employes = await prisma.employe.findMany({
            where: { userId }
        });

        res.render("pages/calendrier.twig", {
            title: "Calendrier",
            employes
        });

    } catch (error) {
        console.log(error);
        res.redirect("/home");
    }
}

// Récupérer toutes les absences des employés (pour FullCalendar)
export async function getAbsences(req, res) {
    try {
        const userId = req.session.user;

        const absences = await prisma.absence.findMany({
            where: { userId },
            include: { employe: true }
        });

        const events = absences.map((a) => ({
            id: a.id,
            title: `${a.employe.firstName} — ${a.type === "CONGE" ? "Congé" : "Télétravail"}`,
            start: a.dateDebut,
            end: a.dateFin,
            color: getColor(a.type, a.statut),
            extendedProps: {
                type: a.type,
                statut: a.statut,
                employeId: a.employeId,
                employeNom: `${a.employe.firstName} ${a.employe.lastName}`
            }
        }));

        res.json(events);

    } catch (error) {
        res.json([]);
    }
}

// Approuver une absence
export async function postApprouverAbsence(req, res) {
    try {
        const userId = req.session.user;
        const absenceId = parseInt(req.params.id);

        await prisma.absence.update({
            where: { id: absenceId, userId },
            data: { statut: "APPROUVE" }
        });

        res.json({ success: true });

    } catch (error) {
        console.log(error);
        res.json({ success: false });
    }
}

// Refuser une absence
export async function postRefuserAbsence(req, res) {
    try {
        const userId = req.session.user;
        const absenceId = parseInt(req.params.id);

        await prisma.absence.update({
            where: { id: absenceId, userId },
            data: { statut: "REFUSE" }
        });

        res.json({ success: true });

    } catch (error) {
        console.log(error);
        res.json({ success: false });
    }
}

// Supprimer une absence (chef)
export async function deleteAbsence(req, res) {
    try {
        const userId = req.session.user;
        const absenceId = parseInt(req.params.id);

        await prisma.absence.delete({
            where: { id: absenceId, userId }
        });

        res.json({ success: true });

    } catch (error) {
        console.log(error);
        res.json({ success: false });
    }
}

// UTILITAIRE
function getColor(type, statut) {
    if (statut === "REFUSE") return "#ff4f6b";
    if (statut === "EN_ATTENTE") return "#f0a500";
    if (type === "CONGE") return "#4f8aff";
    if (type === "TELETRAVAIL") return "#3dd68c";
    return "#6b7290";
}