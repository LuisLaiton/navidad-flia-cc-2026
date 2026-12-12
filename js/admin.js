
/* ==========================================
   PANEL ADMINISTRATIVO
========================================== */

import { db, auth } from "./firebase.js";

import {
    signInWithEmailAndPassword,
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

import {
    collection,
    getDocs,
    doc,
    getDoc,
    writeBatch,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

import {
    showMessage,
    toggleVisibility,
    formatDate
} from "./utils.js";

/* ==========================================
   CONFIGURACIÓN DEL ENTORNO
========================================== */

// true: utiliza exclusivamente colecciones de prueba.
// false: utiliza las colecciones reales del evento.

const TEST_MODE = false;

const COLLECTIONS = TEST_MODE
    ? {
        participants: "test_participants",
        assignments: "test_assignments",
        eventControl: "test_eventControl"
    }
    : {
        participants: "participants",
        assignments: "assignments",
        eventControl: "eventControl"
    };

// Colección pública para mostrar los nombres
// en el acordeón de listas de deseos.
const PUBLIC_PARTICIPANTS_COLLECTION = "public_participants";

const EVENT_ID = TEST_MODE
    ? "amigo-navideno-pruebas"
    : "amigo-navideno-2026";

// Cierre de inscripciones: 6 de diciembre,
// 11:59:59 p. m., hora de Colombia.
const REGISTRATION_CLOSE = new Date(
    "2026-12-07T00:00:00-05:00"
);

/* ==========================================
   ELEMENTOS DEL DOM
========================================== */

const loginForm = document.getElementById("adminLoginForm");
const emailInput = document.getElementById("adminEmail");
const passwordInput = document.getElementById("adminPassword");
const loginMessage = document.getElementById("loginMessage");

const dashboardSection = document.getElementById("dashboardSection");
const logoutButton = document.getElementById("logoutButton");

const totalParticipants = document.getElementById("totalParticipants");
const totalChristmas = document.getElementById("totalChristmas");
const totalMonopoly = document.getElementById("totalMonopoly");

const christmasTable = document.getElementById("christmasTable");
const monopolyTable = document.getElementById("monopolyTable");

const drawButton = document.getElementById("drawButton");
const drawStatus = document.getElementById("drawStatus");
const drawMessage = document.getElementById("drawMessage");
const assignmentsTable = document.getElementById("assignmentsTable");

/* ==========================================
   INICIAR SESIÓN
========================================== */

loginForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    loginMessage.classList.add("hidden");

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    try {

        await signInWithEmailAndPassword(
            auth,
            email,
            password
        );

    } catch (error) {

        console.error("Error de autenticación:", error);

        showMessage(
            loginMessage,
            "Correo electrónico o contraseña incorrectos.",
            "error"
        );

    }

});

/* ==========================================
   CERRAR SESIÓN
========================================== */

logoutButton.addEventListener("click", async (event) => {

    event.preventDefault();

    try {

        await signOut(auth);

    } catch (error) {

        console.error("Error al cerrar sesión:", error);

        alert("No fue posible cerrar la sesión: " + error.message);

    }

});

/* ==========================================
   CONTROLAR ESTADO DE AUTENTICACIÓN
========================================== */

onAuthStateChanged(auth, async (user) => {

    if (user) {

        toggleVisibility(loginForm, false);
        toggleVisibility(dashboardSection, true);

        await loadParticipants();
        await checkDrawStatus();

    } else {

        toggleVisibility(loginForm, true);
        toggleVisibility(dashboardSection, false);

    }

});

/* ==========================================
   CARGAR PARTICIPANTES
========================================== */

async function loadParticipants() {

    try {

        const participantsRef = collection(
            db,
            COLLECTIONS.participants
        );

        const snapshot = await getDocs(participantsRef);

        const participants = snapshot.docs.map(document => ({
            id: document.id,
            ...document.data()
        }));

        const christmasParticipants = participants.filter(
            participant =>
                participant.actividades?.includes("amigo_navideno")
        );

        const monopolyParticipants = participants.filter(
            participant =>
                participant.actividades?.includes("monopoly")
        );

        totalParticipants.textContent = participants.length;
        totalChristmas.textContent = christmasParticipants.length;
        totalMonopoly.textContent = monopolyParticipants.length;

        renderTable(christmasTable, christmasParticipants);
        renderTable(monopolyTable, monopolyParticipants);

        // Sincronizar nombres para el acordeón público.
        // Esta operación solo se ejecuta en el evento real.
        if (!TEST_MODE) {

            try {

                await syncPublicParticipants(participants);

            } catch (error) {

                console.error(
                    "Error sincronizando participantes públicos:",
                    error
                );

                alert(
                    "Los participantes se cargaron correctamente, " +
                    "pero no fue posible actualizar la colección pública. " +
                    "Verifique los permisos de Firestore."
                );

            }

        }

    } catch (error) {

        console.error("Error al cargar participantes:", error);

        alert(
            "No fue posible cargar los participantes. Verifique los permisos de Firestore."
        );

    }

}

/* ==========================================
   SINCRONIZAR PARTICIPANTES PÚBLICOS
========================================== */

async function syncPublicParticipants(participants) {

    const validParticipants = participants.filter(
        participant =>
            participant.id &&
            participant.nombre
    );

    if (validParticipants.length === 0) {
        console.log("No hay participantes para sincronizar.");
        return;
    }

    // Firestore admite un máximo de 500 operaciones
    // por lote. Se utilizan grupos de 450 para mantener
    // un margen de seguridad.
    const BATCH_LIMIT = 450;

    for (
        let start = 0;
        start < validParticipants.length;
        start += BATCH_LIMIT
    ) {

        const batch = writeBatch(db);

        const participantsGroup = validParticipants.slice(
            start,
            start + BATCH_LIMIT
        );

        participantsGroup.forEach(participant => {

            const publicParticipantRef = doc(
                db,
                PUBLIC_PARTICIPANTS_COLLECTION,
                participant.id
            );

            batch.set(
                publicParticipantRef,
                {
                    codigo: participant.id,
                    nombre: participant.nombre
                },
                { merge: true }
            );

        });

        await batch.commit();

    }

    console.log(
        `${validParticipants.length} participantes sincronizados en public_participants.`
    );

}

/* ==========================================
   MOSTRAR TABLAS
========================================== */


/* ==========================================
   MOSTRAR TABLAS
========================================== */

function renderTable(tableElement, participants) {

    const tbody = tableElement.tagName === "TBODY"
        ? tableElement
        : tableElement.querySelector("tbody");

    if (!tbody) {
        console.error("No se encontró el cuerpo de la tabla.");
        return;
    }

    tbody.replaceChildren();

    if (participants.length === 0) {

        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 4;
        cell.textContent = "No hay participantes registrados.";

        row.appendChild(cell);
        tbody.appendChild(row);

        return;
    }

    participants.forEach(participant => {

        const row = document.createElement("tr");

        // Nombre del participante
        const nameCell = document.createElement("td");
        nameCell.textContent = participant.nombre || "Sin nombre";

        // Celular
        const phoneCell = document.createElement("td");
        phoneCell.textContent = participant.celular || "Sin celular";

        // Código de participación
        const codeCell = document.createElement("td");
        codeCell.textContent = participant.codigo || participant.id || "Sin código";

        // Fecha de registro
        const dateCell = document.createElement("td");
        dateCell.textContent = formatDate(participant.fechaRegistro);

        row.append(
            nameCell,
            phoneCell,
            codeCell,
            dateCell
        );

        tbody.appendChild(row);

    });

}


/* ==========================================
   GENERAR ASIGNACIONES ALEATORIAS
========================================== */

function generateDraw(participants) {

    const receivers = [...participants];

    // Algoritmo de Sattolo:
    // genera un ciclo aleatorio sin autoasignaciones.

    for (let i = receivers.length - 1; i > 0; i--) {

        const j = Math.floor(Math.random() * i);

        [receivers[i], receivers[j]] =
            [receivers[j], receivers[i]];

    }

    return participants.map((participant, index) => ({
        participant,
        receiver: receivers[index]
    }));

}

/* ==========================================
   VERIFICAR ESTADO DEL SORTEO
========================================== */

async function checkDrawStatus() {

    try {

        const eventRef = doc(
            db,
            COLLECTIONS.eventControl,
            EVENT_ID
        );

        const eventSnapshot = await getDoc(eventRef);

        if (eventSnapshot.exists()) {

            const event = eventSnapshot.data();

            if (event.estado === "sorteo_realizado") {

                drawStatus.textContent = TEST_MODE
                    ? "Sorteo de prueba realizado"
                    : "Sorteo realizado";

                drawButton.disabled = true;

                await loadAssignments();

                return;
            }

        }

        drawStatus.textContent = TEST_MODE
            ? "Modo de pruebas: sorteo pendiente"
            : "Sorteo pendiente";

        // En pruebas no se valida la fecha de cierre.
        if (TEST_MODE) {

            drawButton.disabled = false;
            drawMessage.classList.add("hidden");

            return;
        }

        // En el evento real sí se valida la fecha.
        if (new Date() < REGISTRATION_CLOSE) {

            drawButton.disabled = true;

            showMessage(
                drawMessage,
                "El sorteo estará disponible después del cierre de inscripciones: 6 de diciembre de 2026 a las 11:59 p. m.",
                "error"
            );

        } else {

            drawButton.disabled = false;
            drawMessage.classList.add("hidden");

        }

    } catch (error) {

        console.error("Error verificando sorteo:", error);

        showMessage(
            drawMessage,
            "No fue posible verificar el estado del sorteo.",
            "error"
        );

    }

}

/* ==========================================
   EJECUTAR SORTEO
========================================== */

drawButton.addEventListener("click", async () => {

    try {

        drawButton.disabled = true;

        // Validar fecha únicamente en el evento real.
        if (!TEST_MODE && new Date() < REGISTRATION_CLOSE) {

            showMessage(
                drawMessage,
                "Todavía no se ha cerrado el periodo de inscripciones.",
                "error"
            );

            return;
        }

        const confirmationMessage = TEST_MODE
            ? "MODO DE PRUEBAS\n\nSe generarán asignaciones utilizando únicamente los participantes de prueba.\n\nNo se modificarán los datos reales del evento.\n\n¿Desea continuar?"
            : "AMIGO NAVIDEÑO 2026\n\nSe generarán las asignaciones definitivas.\nCada participante recibirá una persona diferente.\n\n¿Desea realizar el sorteo?";

        const confirmed = confirm(confirmationMessage);

        if (!confirmed) {
            return;
        }

        // Verificar si ya existe un sorteo.
        const eventRef = doc(
            db,
            COLLECTIONS.eventControl,
            EVENT_ID
        );

        const eventSnapshot = await getDoc(eventRef);

        if (
            eventSnapshot.exists() &&
            eventSnapshot.data().estado === "sorteo_realizado"
        ) {

            showMessage(
                drawMessage,
                "El sorteo ya fue realizado. No se puede ejecutar nuevamente.",
                "error"
            );

            await checkDrawStatus();
            return;
        }

        // Consultar participantes del entorno seleccionado.
        const participantsSnapshot = await getDocs(
            collection(db, COLLECTIONS.participants)
        );

        const participants = participantsSnapshot.docs
            .map(document => ({
                id: document.id,
                ...document.data()
            }))
            .filter(participant =>
                participant.actividades?.includes("amigo_navideno")
            );

        if (participants.length < 2) {

            showMessage(
                drawMessage,
                "Se necesitan al menos dos participantes para realizar el sorteo.",
                "error"
            );

            return;
        }

        // Verificar que no existan asignaciones anteriores.
        const assignmentsSnapshot = await getDocs(
            collection(db, COLLECTIONS.assignments)
        );

        if (!assignmentsSnapshot.empty) {

            showMessage(
                drawMessage,
                "Ya existen asignaciones registradas. No se realizará un nuevo sorteo.",
                "error"
            );

            await checkDrawStatus();
            return;
        }

        // Generar asignaciones.
        const assignments = generateDraw(participants);

        // Verificar que nadie se asigne a sí mismo.
        const valid = assignments.every(item =>
            item.participant.id !== item.receiver.id
        );

        if (!valid) {
            throw new Error("Se detectó una autoasignación.");
        }

        // Verificar que cada destinatario sea único.
        const receiverIds = assignments.map(
            item => item.receiver.id
        );

        if (new Set(receiverIds).size !== participants.length) {
            throw new Error("Se detectaron destinatarios repetidos.");
        }

        // Guardar asignaciones mediante una operación por lotes.
        const batch = writeBatch(db);
        const drawDate = serverTimestamp();

        assignments.forEach(({ participant, receiver }) => {

            const assignmentRef = doc(
                db,
                COLLECTIONS.assignments,
                participant.id
            );

            batch.set(assignmentRef, {
                codigo: participant.id,
                nombreParticipante: participant.nombre,
                nombreAsignado: receiver.nombre,
                fechaSorteo: drawDate,
                estado: "activo"
            });

        });

        // Registrar el estado del evento.
        batch.set(eventRef, {
            eventId: EVENT_ID,
            nombre: TEST_MODE
                ? "Pruebas Amigo Navideño"
                : "Navidad Flia_CC 2026",
            estado: "sorteo_realizado",
            totalParticipantes: participants.length,
            fechaEjecucion: drawDate,
            ejecutadoPor: auth.currentUser.uid
        });

        await batch.commit();

        showMessage(
            drawMessage,
            TEST_MODE
                ? "¡Sorteo de prueba realizado correctamente! Se generaron " +
                assignments.length + " asignaciones."
                : "¡Sorteo realizado correctamente! Se generaron " +
                assignments.length + " asignaciones.",
            "success"
        );

        drawStatus.textContent = TEST_MODE
            ? "Sorteo de prueba realizado"
            : "Sorteo realizado";

        await loadAssignments();

    } catch (error) {

        console.error("Error ejecutando sorteo:", error);

        showMessage(
            drawMessage,
            "No fue posible completar el sorteo: " + error.message,
            "error"
        );

    } finally {

        await checkDrawStatus();

    }

});

/* ==========================================
   CONSULTAR ASIGNACIONES
========================================== */

async function loadAssignments() {

    try {

        const snapshot = await getDocs(
            collection(db, COLLECTIONS.assignments)
        );

        const assignments = snapshot.docs.map(document => ({
            id: document.id,
            ...document.data()
        }));

        const tbody = assignmentsTable.tagName === "TBODY"
            ? assignmentsTable
            : assignmentsTable.querySelector("tbody");

        if (!tbody) return;

        tbody.replaceChildren();

        if (assignments.length === 0) {

            const row = document.createElement("tr");
            const cell = document.createElement("td");

            cell.colSpan = 2;
            cell.textContent = "Todavía no hay asignaciones.";

            row.appendChild(cell);
            tbody.appendChild(row);

            return;
        }

        assignments.sort((a, b) =>
            (a.nombreParticipante || "").localeCompare(
                b.nombreParticipante || "",
                "es"
            )
        );

        assignments.forEach(assignment => {

            const row = document.createElement("tr");

            const participantCell = document.createElement("td");
            participantCell.textContent =
                assignment.nombreParticipante || "Sin nombre";

            const receiverCell = document.createElement("td");
            receiverCell.textContent =
                assignment.nombreAsignado || "Sin asignación";

            row.append(participantCell, receiverCell);
            tbody.appendChild(row);

        });

    } catch (error) {

        console.error("Error cargando asignaciones:", error);

    }

}
