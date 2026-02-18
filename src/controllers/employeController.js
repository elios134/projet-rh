import { PrismaClient } from "../generated/prisma/client.js";
import { adapter } from "../../prisma/adapter.js";
import bcrypt from "bcrypt";
import nodemailer from "nodemailer";

const prisma = new PrismaClient({ adapter });

// Configuration nodemailer
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// Ajouter un employé + envoi du mail
export async function postAddEmploye(req, res) {
    try {
        const { lastName, firstName, mail, password } = req.body;
        const userId = req.session.user;

        const existing = await prisma.employe.findFirst({
            where: { mail }
        });

        if (existing) {
            return res.redirect("/home?error=employe_exists");
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const employe = await prisma.employe.create({
            data: {
                lastName,
                firstName,
                mail,
                password: hashedPassword,
                userId
            }
        });

        try {
            await transporter.sendMail({
                from: `"Espace RH" <${process.env.EMAIL_USER}>`,
                to: employe.mail,
                subject: "Vos identifiants de connexion",
                text: `Bonjour ${employe.firstName} ${employe.lastName},\n\nVotre compte a été créé par votre entreprise.\n\nVoici vos identifiants pour vous connecter à votre espace personnel :\n\n  Email        : ${employe.mail}\n  Mot de passe : ${password}\n\nConnectez-vous ici : http://localhost:${process.env.PORT}/employes/login\n\nNous vous conseillons de conserver ces informations en lieu sûr.\n\n---\nCet email a été envoyé automatiquement, merci de ne pas y répondre.`
            });
            console.log(`Mail envoyé à ${employe.mail}`);
        } catch (mailError) {
            console.error("Erreur envoi mail :", mailError.message);
        }

        res.redirect("/home?success=employe_added");
    } catch (error) {
        console.log(error);
        res.redirect("/home?error=employe_exists");
    }
}

// Modifier un employé
export async function postUpdateEmploye(req, res) {
    try {
        const { lastName, firstName, mail, password } = req.body;
        const employeId = parseInt(req.params.id);
        const userId = req.session.user;

        const data = { lastName, firstName, mail };

        // Mise à jour mot de passe + mail uniquement si un nouveau mot de passe est fourni
        if (password && password.trim() !== "") {
            data.password = await bcrypt.hash(password, 10);

            const employe = await prisma.employe.update({
                where: { id: employeId, userId },
                data
            });

            try {
                await transporter.sendMail({
                    from: `"Espace RH" <${process.env.EMAIL_USER}>`,
                    to: employe.mail,
                    subject: "Vos identifiants de connexion mis à jour",
                    text: `Bonjour ${employe.firstName} ${employe.lastName},\n\nVotre mot de passe a été modifié.\n\nVoici vos nouveaux identifiants pour vous connecter à votre espace personnel :\n\n  Email        : ${employe.mail}\n  Mot de passe : ${password}\n\nConnectez-vous ici : http://localhost:${process.env.PORT}/employes/login\n\nNous vous conseillons de conserver ces informations en lieu sûr.\n\n---\nCet email a été envoyé automatiquement, merci de ne pas y répondre.`
                });
                console.log(`Mail envoyé à ${employe.mail}`);
            } catch (mailError) {
                console.error("Erreur envoi mail :", mailError.message);
            }

        } else {
            // Pas de changement de mot de passe
            await prisma.employe.update({
                where: { id: employeId, userId },
                data
            });
        }

        res.redirect("/home?success=employe_updated");
    } catch (error) {
        console.log(error);
        res.redirect("/home?error=update_failed");
    }
}

// Supprimer un employé
export async function postDeleteEmploye(req, res) {
    try {
        const employeId = parseInt(req.params.id);
        const userId = req.session.user;

        await prisma.computer.updateMany({
            where: { employeId },
            data: { employeId: null }
        });

        await prisma.employe.delete({
            where: { id: employeId, userId }
        });

        res.redirect("/home?success=employe_deleted");
    } catch (error) {
        console.log(error);
        res.redirect("/home?error=delete_failed");
    }
}

// Login employé
export async function getLoginEmploye(req, res) {
    res.render("pages/loginEmploye.twig", {
        title: "Espace Employé"
    });
}

export async function postLoginEmploye(req, res) {
    try {
        const { mail, password } = req.body;

        const employe = await prisma.employe.findFirst({
            where: { mail }
        });

        if (!employe) throw new Error("Mail invalide");

        if (!await bcrypt.compare(password, employe.password)) {
            throw new Error("Mot de passe invalide");
        }

        req.session.employe = employe.id;
        res.redirect("/employes/home");

    } catch (error) {
        console.log(error);
        res.render("pages/loginEmploye.twig", {
            title: "Espace Employé",
            error: "Identifiants invalides"
        });
    }
}

// Page d'accueil employé
export async function getHomeEmploye(req, res) {
    try {
        const employeId = req.session.employe;

        const employe = await prisma.employe.findUnique({
            where: { id: employeId },
            include: { computer: true }
        });

        if (!employe) throw new Error("Employé introuvable");

        res.render("pages/homeEmploye.twig", {
            title: "Mon espace",
            employe
        });

    } catch (error) {
        console.log(error);
        res.redirect("/employes/login");
    }
}

// Déconnexion employé
export async function getLogoutEmploye(req, res) {
    req.session.employe = null;
    res.redirect("/employes/login");
}