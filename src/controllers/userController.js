import { PrismaClient } from "../generated/prisma/client.js";
import { adapter } from "../../prisma/adapter.js";
import { hashPasswordExtension } from "../../prisma/extensions/hashPassword.js";
import bcrypt from "bcrypt";
import nodemailer from "nodemailer";
import crypto from "crypto";

const prisma = new PrismaClient({ adapter }).$extends(hashPasswordExtension);

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

export function getRegister(req, res) {
    res.render("pages/register.twig", {
        title: "Inscription"
    });
}

export async function postRegister(req, res) {
    try {
        const { socialReason, siret, mail, password, directorName } = req.body;

        const siretRegex = /^\d{14}$/;
        if (!siretRegex.test(siret)) {
            return res.render("pages/register.twig", {
                title: "Inscription",
                error: "Le SIRET doit contenir exactement 14 chiffres."
            });
        }

        const user = await prisma.user.create({
            data: {
                socialReason,
                siret,
                mail,
                password,
                directorName
            }
        });

        try {
            await transporter.sendMail({
                from: `"Espace RH" <${process.env.EMAIL_USER}>`,
                to: user.mail,
                subject: "Vos identifiants de connexion",
                text: `Bonjour ${user.directorName},\n\nVotre compte a été créé avec succès.\n\nVoici vos identifiants pour vous connecter à votre espace personnel :\n\n  Siret        : ${user.siret}\n  Mot de passe : ${password}\n\nConnectez-vous ici : http://localhost:${process.env.PORT}/login\n\nNous vous conseillons de conserver ces informations en lieu sûr.\n\n---\nCet email a été envoyé automatiquement, merci de ne pas y répondre.`
            });
            console.log(`Mail envoyé à ${user.mail}`);
        } catch (mailError) {
            console.error("Erreur envoi mail :", mailError.message);
        }

        res.redirect("/login");
    } catch (error) {
        console.log(error);
        res.render("pages/register.twig", {
            title: "Inscription",
            error: "Erreur lors de l'inscription..."
        });
    }
}

export function getLogin(req, res) {
    res.render("pages/login.twig", {
        title: "Connexion"
    });
}

export async function postLogin(req, res) {
    try {
        const siretRegex = /^\d{14}$/;
        if (!siretRegex.test(req.body.siret)) {
            return res.render("pages/login.twig", {
                error: "Le SIRET doit contenir exactement 14 chiffres."
            });
        }

        const user = await prisma.user.findUnique({
            where: { siret: req.body.siret }
        });

        if (user) {
            if (await bcrypt.compare(req.body.password, user.password)) {
                req.session.user = user.id;
                res.redirect("/home");
            } else {
                throw new Error("Mot de passe invalide");
            }
        } else {
            throw new Error("Siret invalide");
        }
    } catch (error) {
        console.log(error);
        res.render("pages/login.twig", {
            error: "Identifiants invalides"
        });
    }
}

export async function getLogout(req, res) {
    req.session.user = null;
    res.redirect("/login");
}

// Affiche le formulaire mot de passe oublié
export async function getForgotPwd(req, res) {
    res.render("pages/pwdForgot.twig", {
        title: "Mot de passe oublié"
    });
}

// Envoie le mail de réinitialisation
export async function postForgotPwd(req, res) {
    try {
        const { mail } = req.body;

        const user = await prisma.user.findFirst({ where: { mail } });

        if (!user) {
            return res.render("pages/pwdForgot.twig", {
                title: "Mot de passe oublié",
                success: "Si cet email existe, un lien vous a été envoyé."
            });
        }

        const token = crypto.randomBytes(32).toString("hex");
        const expiry = new Date(Date.now() + 1000 * 60 * 30); // 30 minutes

        await prisma.user.update({
            where: { id: user.id },
            data: {
                resetToken: token,
                resetTokenExpiry: expiry
            }
        });

        const resetLink = `http://localhost:${process.env.PORT}/reset-password/${token}`;

        try {
            await transporter.sendMail({
                from: `"Espace RH" <${process.env.EMAIL_USER}>`,
                to: user.mail,
                subject: "Réinitialisation de votre mot de passe",
                text: `Bonjour ${user.directorName},\n\nCliquez sur ce lien pour réinitialiser votre mot de passe (valable 30 minutes) :\n\n${resetLink}\n\n---\nSi vous n'avez pas demandé cette réinitialisation, ignorez cet email.`
            });
        } catch (mailError) {
            console.error("Erreur envoi mail :", mailError.message);
        }

        res.render("pages/pwdForgot.twig", {
            title: "Mot de passe oublié",
            success: "Si cet email existe, un lien vous a été envoyé."
        });

    } catch (error) {
        console.log(error);
        res.render("pages/pwdForgot.twig", {
            title: "Mot de passe oublié",
            error: "Une erreur est survenue."
        });
    }
}

// Affiche le formulaire de nouveau mot de passe
export async function getResetPassword(req, res) {
    try {
        const { token } = req.params;

        const user = await prisma.user.findFirst({
            where: {
                resetToken: token,
                resetTokenExpiry: { gt: new Date() }
            }
        });

        if (!user) {
            return res.render("pages/resetPassword.twig", {
                title: "Réinitialisation",
                error: "Lien invalide ou expiré."
            });
        }

        res.render("pages/resetPassword.twig", {
            title: "Nouveau mot de passe",
            token
        });

    } catch (error) {
        console.log(error);
        res.redirect("/login");
    }
}

// Enregistre le nouveau mot de passe et envoie un mail de confirmation
export async function postResetPassword(req, res) {
    try {
        const { token } = req.params;
        const { password } = req.body;

        const user = await prisma.user.findFirst({
            where: {
                resetToken: token,
                resetTokenExpiry: { gt: new Date() }
            }
        });

        if (!user) {
            return res.render("pages/resetPassword.twig", {
                title: "Réinitialisation",
                error: "Lien invalide ou expiré."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await prisma.user.update({
            where: { id: user.id },
            data: {
                password: hashedPassword,
                resetToken: null,
                resetTokenExpiry: null
            }
        });

        try {
            await transporter.sendMail({
                from: `"Espace RH" <${process.env.EMAIL_USER}>`,
                to: user.mail,
                subject: "Votre mot de passe a été modifié",
                text: `Bonjour ${user.directorName},\n\nVotre mot de passe a bien été réinitialisé.\n\nVoici vos nouveaux identifiants :\n\n  Siret        : ${user.siret}\n  Mot de passe : ${password}\n\nConnectez-vous ici : http://localhost:${process.env.PORT}/login\n\nSi vous n'êtes pas à l'origine de ce changement, contactez immédiatement votre administrateur.\n\n---\nCet email a été envoyé automatiquement, merci de ne pas y répondre.`
            });
            console.log(`Mail de confirmation envoyé à ${user.mail}`);
        } catch (mailError) {
            console.error("Erreur envoi mail :", mailError.message);
        }

        res.redirect("/login?success=password_reset");

    } catch (error) {
        console.log(error);
        res.redirect("/login");
    }
}