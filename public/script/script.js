function showToast(message, isError = false) {
    Toastify({
        text: message,
        duration: 3000,
        close: true,
        gravity: "bottom",
        position: "right",
        stopOnFocus: true,
        style: {
            background: isError ? "#e74c3c" : "#2ecc71",
        },
    }).showToast();
}

// Ajouter un employé
const btnAddEmploye = document.querySelector("#btnAddEmploye");
if (btnAddEmploye) {
    btnAddEmploye.addEventListener("click", () => {
        document.querySelector("#modaleEmployeTitle").textContent = "Ajouter un employé";
        document.querySelector("#formEmploye").action = "/employes/add";
        document.querySelector("#formEmploye").reset();
        document.querySelector("#modaleEmploye").classList.add("active");
    });
}

// Ajouter un ordinateur
const btnAddComputer = document.querySelector("#btnAddComputer");
if (btnAddComputer) {
    btnAddComputer.addEventListener("click", () => {
        document.querySelector("#modaleComputer").classList.add("active");
    });
}

// Fermeture des modales en cliquant en dehors
document.querySelectorAll(".modale").forEach(modale => {
    modale.addEventListener("click", (e) => {
        if (e.target === modale) {
            modale.classList.remove("active");
        }
    });
});

// Modifier un employé
document.querySelectorAll(".btn-edit-employe").forEach(btn => {
    btn.addEventListener("click", (e) => {
        const d = e.currentTarget.dataset;
        document.querySelector("#modaleEmployeTitle").textContent = "Modifier un employé";
        document.querySelector("#formEmploye").action = `/employes/${d.id}/update`;
        document.querySelector("#lastName").value = d.lastname;
        document.querySelector("#firstName").value = d.firstname;
        document.querySelector("#employeMail").value = d.mail;
        document.querySelector("#employePassword").value = "";
        document.querySelector("#modaleEmploye").classList.add("active");
    });
});

// Assigner un employé à un ordinateur
document.querySelectorAll(".btn-assign-computer").forEach(btn => {
    btn.addEventListener("click", (e) => {
        const d = e.currentTarget.dataset;
        document.querySelector("#formAssign").action = `/computers/${d.id}/assign`;
        document.querySelector("#modaleAssign").classList.add("active");
    });
});

// Fermeture des modales via bouton
document.querySelectorAll(".btn-close-modale").forEach(btn => {
    btn.addEventListener("click", (e) => {
        const target = e.currentTarget.dataset.target;
        document.querySelector(`#${target}`).classList.remove("active");
    });
});

// Affichage des toasts selon les paramètres d'URL
const urlParams = new URLSearchParams(window.location.search);

const errorMessages = {
    invalid_mac:     "Adresse MAC invalide",
    employe_exists:  "Cet employé existe déjà",
    computer_exists: "Cet ordinateur existe déjà",
    assign_failed:   "Échec de l'assignation",
    update_failed:   "Échec de la modification",
    delete_failed:   "Échec de la suppression",
    report_failed:   "Échec du signalement",
    fix_failed:      "Échec de la réparation",
};

const successMessages = {
    employe_added:     "Employé ajouté avec succès",
    employe_updated:   "Employé modifié avec succès",
    employe_deleted:   "Employé supprimé avec succès",
    computer_added:    "Ordinateur ajouté avec succès",
    computer_assigned: "Ordinateur assigné avec succès",
    computer_deleted:  "Ordinateur supprimé avec succès",
    computer_fixed:    "Ordinateur réparé avec succès",
    reported_broken:   "Panne signalée avec succès",
    password_reset: "Mot de passe réinitialisé avec succès"
};

const errorKey   = urlParams.get("error");
const successKey = urlParams.get("success");

if (errorKey && errorMessages[errorKey]) {
    showToast(errorMessages[errorKey], true);
}

if (successKey && successMessages[successKey]) {
    showToast(successMessages[successKey], false);
}

if (errorKey || successKey) {
    window.history.replaceState({}, document.title, window.location.pathname);
}

const btnOpenChat  = document.querySelector("#btnOpenChat");
const btnCloseChat = document.querySelector("#btnCloseChat");
const chatWindow   = document.querySelector("#chatWindow");

if (btnOpenChat && chatWindow) {
    btnOpenChat.addEventListener("click", () => {
        chatWindow.classList.toggle("open");
    });
}

if (btnCloseChat && chatWindow) {
    btnCloseChat.addEventListener("click", () => {
        chatWindow.classList.remove("open");
    });
}

// Fermer si on clique en dehors
document.addEventListener("click", (e) => {
    if (chatWindow && chatWindow.classList.contains("open")) {
        if (!chatWindow.contains(e.target) && !btnOpenChat.contains(e.target)) {
            chatWindow.classList.remove("open");
        }
    }
});