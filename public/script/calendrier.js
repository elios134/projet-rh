let selectedAbsenceId = null;
let calendar = null;

document.addEventListener("DOMContentLoaded", () => {
    const el = document.querySelector("#calendrier");

    calendar = new FullCalendar.Calendar(el, {
        locale: "fr",
        initialView: "dayGridMonth",
        headerToolbar: {
            left: "prev,next today",
            center: "title",
            right: "dayGridMonth,timeGridWeek"
        },
        buttonText: {
            today: "Aujourd'hui",
            month: "Mois",
            week: "Semaine",
            day: "Jour",
        },

        events: "/absences",
        eventClick: (info) => {
            const props = info.event.extendedProps;
            selectedAbsenceId = info.event.id;

            document.querySelector("#absenceEmploye").textContent = props.employeNom;
            document.querySelector("#absenceType").textContent = props.type === "CONGE" ? "Congé payé" : "Télétravail";
            document.querySelector("#absenceStatut").textContent = formatStatut(props.statut);
            document.querySelector("#absenceDebut").textContent = formatDate(info.event.start);
            document.querySelector("#absenceFin").textContent = formatDate(info.event.end);

            // Affiche/cache les boutons selon le statut
            const btnApprouver = document.querySelector("#btnApprouver");
            const btnRefuser = document.querySelector("#btnRefuser");
            if (props.statut === "EN_ATTENTE") {
                btnApprouver.style.display = "block";
                btnRefuser.style.display = "block";
            } else {
                btnApprouver.style.display = "none";
                btnRefuser.style.display = "none";
            }

            document.querySelector("#modaleAbsence").classList.add("active");
        }
    });

    calendar.render();

    // Approuver
    document.querySelector("#btnApprouver").addEventListener("click", async () => {
        await fetch(`/absences/${selectedAbsenceId}/approuver`, { method: "POST" });
        calendar.refetchEvents();
        document.querySelector("#modaleAbsence").classList.remove("active");
    });

    // Refuser
    document.querySelector("#btnRefuser").addEventListener("click", async () => {
        await fetch(`/absences/${selectedAbsenceId}/refuser`, { method: "POST" });
        calendar.refetchEvents();
        document.querySelector("#modaleAbsence").classList.remove("active");
    });

    // Supprimer
    document.querySelector("#btnSupprimerAbsence").addEventListener("click", async () => {
        await fetch(`/absences/${selectedAbsenceId}/delete`, { method: "POST" });
        calendar.refetchEvents();
        document.querySelector("#modaleAbsence").classList.remove("active");
    });
});

function formatDate(date) {
    if (!date) return "";
    return new Date(date).toLocaleDateString("fr-FR");
}

function formatStatut(statut) {
    const map = {
        EN_ATTENTE: "En attente",
        APPROUVE: "Approuvé",
        REFUSE: "Refusé"
    };
    return map[statut] || statut;
}
