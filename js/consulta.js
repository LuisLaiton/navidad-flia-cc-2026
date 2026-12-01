
/* ==========================================
   CONSULTA DE RESULTADO - AMIGO NAVIDEÑO
========================================== */

import { db } from "./firebase.js";

import {
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

import {
    showMessage,
    hideMessage,
    toggleVisibility,
    normalizeCode
} from "./utils.js";

/* ==========================================
   CONFIGURACIÓN DEL ENTORNO
========================================== */

// true: consulta resultados de prueba.
// false: consulta resultados reales.

const TEST_MODE = false;

const ASSIGNMENTS_COLLECTION = TEST_MODE
    ? "test_assignments"
    : "assignments";

/* ==========================================
   ELEMENTOS DE LA PÁGINA
========================================== */

const consultForm = document.getElementById("consultForm");
const codigoInput = document.getElementById("codigo");
const consultMessage = document.getElementById("consultMessage");
const consultButton = document.getElementById("consultButton");

const resultPanel = document.getElementById("resultPanel");
const assignedName = document.getElementById("assignedName");

/* ==========================================
   VALIDAR CÓDIGO
========================================== */

function isValidCode(code) {

    if (TEST_MODE) {
        return /^TEST-\d{3}$/.test(code);
    }

    return /^NV26-[A-HJ-NP-Z2-9]{8}$/.test(code);

}

/* ==========================================
   CONSULTAR RESULTADO
========================================== */

consultForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    hideMessage(consultMessage);
    toggleVisibility(resultPanel, false);

    const code = normalizeCode(codigoInput.value);

    if (!isValidCode(code)) {

        showMessage(
            consultMessage,
            "Ingrese un código de participación válido.",
            "error"
        );

        return;
    }

    try {

        consultButton.disabled = true;
        consultButton.textContent = "Consultando...";

        // Buscar asignación en la colección seleccionada.
        const assignmentRef = doc(
            db,
            ASSIGNMENTS_COLLECTION,
            code
        );

        const assignmentSnapshot = await getDoc(assignmentRef);

        if (!assignmentSnapshot.exists()) {

            showMessage(
                consultMessage,
                "No encontramos un resultado asociado a este código. Verifique el código o consulte nuevamente después de que se realice el sorteo.",
                "error"
            );

            return;
        }

        const assignment = assignmentSnapshot.data();

        if (!assignment.nombreAsignado) {

            showMessage(
                consultMessage,
                "El resultado todavía no está disponible.",
                "error"
            );

            return;
        }

        // Mostrar resultado.
        assignedName.textContent = assignment.nombreAsignado;

        toggleVisibility(resultPanel, true);

        resultPanel.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

    } catch (error) {

        console.error("Error al consultar resultado:", error);
        console.error("Código del error:", error.code);

        let message = "No fue posible consultar el resultado. Intente nuevamente.";

        if (error.code === "permission-denied") {
            message = "No tiene permisos para consultar este resultado. Revise las reglas de Firestore.";
        } else if (error.code === "unavailable") {
            message = "No hay conexión con Firebase. Intente nuevamente.";
        }

        showMessage(
            consultMessage,
            message,
            "error"
        );

    } finally {

        consultButton.disabled = false;
        consultButton.textContent = "Consultar resultado";

    }

});
