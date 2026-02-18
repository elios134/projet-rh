import { PrismaClient } from "../generated/prisma/client.js";
import { adapter } from "../../prisma/adapter.js";

const prisma = new PrismaClient({ adapter });

// Ajouter un ordinateur
export async function postAddComputer(req, res) {
    try {
        const { macAddress } = req.body;
        const userId = req.session.user;

        const macRegex = /^([0-9a-f]{1,2}[.:-]){5}([0-9a-f]{1,2})$/i;
        if (!macRegex.test(macAddress)) {
            return res.redirect("/home?error=invalid_mac");
        }

        const existing = await prisma.computer.findFirst({
            where: { macAddress }
        });

        if (existing) {
            return res.redirect("/home?error=computer_exists");
        }

        await prisma.computer.create({
            data: { macAddress, userId }
        });

        res.redirect("/home?success=computer_added");
    } catch (error) {
        console.log(error);
        res.redirect("/home?error=invalid_mac");
    }
}

// Assigner un employé à un ordinateur
export async function postAssignComputer(req, res) {
    try {
        const computerId = parseInt(req.params.id);
        const employeId = req.body.employeId ? parseInt(req.body.employeId) : null;

        await prisma.computer.update({
            where: { id: computerId },
            data: { employeId }
        });

        res.redirect("/home?success=computer_assigned");
    } catch (error) {
        console.log(error);
        res.redirect("/home?error=assign_failed");
    }
}

// Supprimer un ordinateur
export async function postDeleteComputer(req, res) {
    try {
        const computerId = parseInt(req.params.id);
        const userId = req.session.user;

        await prisma.computer.delete({
            where: { id: computerId, userId }
        });

        res.redirect("/home?success=computer_deleted");
    } catch (error) {
        console.log(error);
        res.redirect("/home?error=delete_failed");
    }
}

// Déclarer un ordinateur en panne (employé)
export async function postReportBroken(req, res) {
    try {
        const employeId = req.session.employe;

        const computer = await prisma.computer.findFirst({
            where: { employeId }
        });

        if (!computer) throw new Error("Aucun ordinateur assigné");

        await prisma.computer.update({
            where: { id: computer.id },
            data: {
                isBroken: true,
                brokenAt: new Date()
            }
        });

        res.redirect("/employes/home?success=reported_broken");
    } catch (error) {
        console.log(error);
        res.redirect("/employes/home?error=report_failed");
    }
}

// Réparer un ordinateur (chef d'entreprise)
export async function postFixComputer(req, res) {
    try {
        const computerId = parseInt(req.params.id);

        await prisma.computer.update({
            where: { id: computerId },
            data: {
                isBroken: false,
                brokenAt: null
            }
        });

        res.redirect("/home?success=computer_fixed");
    } catch (error) {
        console.log(error);
        res.redirect("/home?error=fix_failed");
    }
}