import { PrismaClient } from "../generated/prisma/client.js";
import { adapter } from "../../prisma/adapter.js";

const prisma = new PrismaClient({ adapter });

export async function authguardEmploye(req, res, next) {
    try {
        if (req.session.employe) {
            const employe = await prisma.employe.findUnique({
                select: { id: true },
                where: { id: req.session.employe }
            });

            if (employe) {
                return next();
            } else {
                throw new Error("L'employé a été supprimé de la base de données");
            }
        }
        throw new Error("Aucun employé en session");
    } catch (error) {
        console.log(error);
        req.session.employe = null;
        res.redirect("/employes/login");
    }
}