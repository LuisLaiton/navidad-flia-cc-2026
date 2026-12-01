
/* ==========================================
   REGISTRO DE PARTICIPANTES
========================================== */

import { db } from "./firebase.js";

import {
    doc,
    setDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

import {
    showMessage,
    hideMessage,
    toggleVisibility
} from "./utils.js";

// ==========================================
// CONFIGURACIÓN DEL CIERRE DE INSCRIPCIONES
// ==========================================

// 7 de diciembre de 2026 a las 00:00,
// hora de Colombia (UTC-5).
const REGISTRATION_CLOSE = new Date("2026-12-07T00:00:00-05:00");

// Elementos del formulario
const form = document.getElementById("registrationForm");
const formMessage = document.getElementById("formMessage");
const submitButton = document.getElementById("submitButton");

const successPanel = document.getElementById("successPanel");
const participantCode = document.getElementById("participantCode");
const copyCodeButton = document.getElementById("copyCodeButton");

// ==========================================
// CONTROL DEL CIERRE
// ==========================================

function isRegistrationClosed() {
    return new Date() >= REGISTRATION_CLOSE;
}

function closeRegistration() {

    // Deshabilitar todos los campos y botones del formulario.
    const fields = form.querySelectorAll(
        "input, button, select, textarea"
    );

    fields.forEach(field => {
        field.disabled = true;
    });

    showMessage(
        formMessage,
        "Las inscripciones han finalizado. Gracias por participar en Navidad Flia_CC 2026.",
        "error"
    );
}

// Verificar el cierre al cargar la página.
if (isRegistrationClosed()) {
    closeRegistration();
}

// ==========================================
// GENERAR CÓDIGO DE PARTICIPACIÓN
// ==========================================

function generateCode() {

    const characters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const randomValues = new Uint8Array(8);

    crypto.getRandomValues(randomValues);

    let code = "";

    for (const value of randomValues) {
        code += characters[value % characters.length];
    }

    return `NV26-${code}`;
}

// ==========================================
// VALIDAR DATOS
// ==========================================

function validateForm(nombre, celular, actividades) {

    if (nombre.trim().length < 3) {
        return "Ingrese un nombre válido.";
    }

    if (celular.trim().length < 7) {
        return "Ingrese un número de celular válido.";
    }

    if (actividades.length === 0) {
        return "Seleccione al menos una actividad.";
    }

    return null;
}

// ==========================================
// REGISTRAR PARTICIPANTE
// ==========================================

form.addEventListener("submit", async (event) => {

    event.preventDefault();

    hideMessage(formMessage);

    // Verificar nuevamente la fecha antes de registrar.
    if (isRegistrationClosed()) {
        closeRegistration();
        return;
    }

    const nombre = document.getElementById("nombre").value.trim();
    const celular = document.getElementById("celular").value.trim();

    const actividades = Array.from(
        document.querySelectorAll(
            'input[name="actividades"]:checked'
        )
    ).map(input => input.value);

    // Validar formulario
    const error = validateForm(nombre, celular, actividades);

    if (error) {
        showMessage(formMessage, error, "error");
        return;
    }

    try {

        submitButton.disabled = true;
        submitButton.textContent = "Registrando...";

        // Generar código
        const code = generateCode();

        const participantRef = doc(
            db,
            "participants",
            code
        );

        // Guardar participante en Firestore
        await setDoc(participantRef, {
            nombre,
            celular,
            codigo: code,
            actividades,
            fechaRegistro: serverTimestamp()
        });

        // Mostrar confirmación
        participantCode.textContent = code;

        toggleVisibility(form, false);
        toggleVisibility(successPanel, true);

        successPanel.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

    } catch (error) {

        console.error("Error de registro:", error);
        console.error("Código del error:", error.code);
        console.error("Mensaje:", error.message);

        let message = "No fue posible completar el registro.";

        if (error.code === "permission-denied") {
            message = "Firebase rechazó el registro por permisos o porque las inscripciones han finalizado.";
        } else if (error.code === "unavailable") {
            message = "No hay conexión con Firebase. Intente nuevamente.";
        } else if (error.code === "invalid-argument") {
            message = "Los datos enviados no cumplen el formato esperado.";
        }

        showMessage(formMessage, message, "error");

    } finally {

        // No habilitar nuevamente el formulario si ya cerraron
        // las inscripciones.
        if (isRegistrationClosed()) {
            closeRegistration();
        } else {
            submitButton.disabled = false;
            submitButton.textContent = "Confirmar inscripción";
        }

    }

});

// ==========================================
// COPIAR CÓDIGO
// ==========================================

copyCodeButton.addEventListener("click", async () => {

    const code = participantCode.textContent;

    try {

        await navigator.clipboard.writeText(code);

        copyCodeButton.textContent = "¡Código copiado!";

    } catch (error) {

        showMessage(
            formMessage,
            "No fue posible copiar el código. Selecciónelo manualmente.",
            "error"
        );

    }

});

// Modal informativo de Monopoly
const monopolyCheckbox = document.querySelector(
    'input[name="actividades"][value="monopoly"]'
);

const monopolyModal = document.getElementById("monopolyModal");
const closeMonopolyModal = document.getElementById("closeMonopolyModal");
const acceptMonopolyModal = document.getElementById("acceptMonopolyModal");

function openMonopolyModal() {
    monopolyModal.classList.remove("hidden");
}

function closeModal() {
    monopolyModal.classList.add("hidden");
}

// Mostrar mensaje cuando se seleccione Monopoly
monopolyCheckbox.addEventListener("change", () => {
    if (monopolyCheckbox.checked) {
        openMonopolyModal();
    }
});

// Cerrar mediante los botones
closeMonopolyModal.addEventListener("click", closeModal);
acceptMonopolyModal.addEventListener("click", closeModal);

// Cerrar al hacer clic fuera del modal
monopolyModal.addEventListener("click", (event) => {
    if (event.target === monopolyModal) {
        closeModal();
    }
});