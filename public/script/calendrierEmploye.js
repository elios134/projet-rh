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
        // Chargement des événements depuis l'API
        events: "/employes/absences",

        // Clic sur une date vide = ouvrir modale nouvelle demande
        dateClick: (info) => {
            document.querySelector("#absenceDebut").value = info.dateStr;
            document.querySelector("#absenceFin").value = info.dateStr;
            document.querySelector("#modaleNouvelleAbsence").classList.add("active");
        },

        // Clic sur un événement existant = afficher détail
        eventClick: (info) => {
            const props = info.event.extendedProps;
            selectedAbsenceId = info.event.id;

            document.querySelector("#detailType").textContent = props.type === "CONGE" ? "Congé payé" : "Télétravail";
            document.querySelector("#detailStatut").textContent = formatStatut(props.statut);
            document.querySelector("#detailDebut").textContent = formatDate(info.event.start);
            document.querySelector("#detailFin").textContent = formatDate(info.event.end);

            // Cacher le bouton annuler si déjà approuvé ou refusé
            const btnSupprimer = document.querySelector("#btnSupprimerDemande");
            btnSupprimer.style.display = props.statut === "EN_ATTENTE" ? "block" : "none";

            document.querySelector("#modaleDetailAbsence").classList.add("active");
        }
    });

    calendar.render();

    // Soumettre une nouvelle demande
    document.querySelector("#btnSoumettreAbsence").addEventListener("click", async () => {
        const type = document.querySelector("#absenceType").value;
        const dateDebut = document.querySelector("#absenceDebut").value;
        const dateFin = document.querySelector("#absenceFin").value;

        if (!dateDebut || !dateFin) return;
        if (new Date(dateFin) < new Date(dateDebut)) {
            alert("La date de fin doit être après la date de début.");
            return;
        }

        const res = await fetch("/employes/absences", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ type, dateDebut, dateFin })
        });

        const data = await res.json();
        if (data.success) {
            calendar.refetchEvents();
            document.querySelector("#modaleNouvelleAbsence").classList.remove("active");
        }
    });

    // Annuler une demande EN_ATTENTE
    document.querySelector("#btnSupprimerDemande").addEventListener("click", async () => {
        await fetch(`/employes/absences/${selectedAbsenceId}/delete`, { method: "POST" });
        calendar.refetchEvents();
        document.querySelector("#modaleDetailAbsence").classList.remove("active");
    });

    // Ouvrir modale nouvelle demande via le bouton
    document.querySelector("#btnNouvelleAbsence").addEventListener("click", () => {
        document.querySelector("#modaleNouvelleAbsence").classList.add("active");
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