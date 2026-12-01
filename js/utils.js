
// ========================================
// FUNCIONES UTILITARIAS
// ========================================

// Mostrar mensajes en pantalla
export function showMessage(element, message, type = "error") {

    if (!element) return;

    element.textContent = message;
    element.className = `message ${type}`;
}

// Ocultar mensajes
export function hideMessage(element) {

    if (!element) return;

    element.classList.add("hidden");
    element.textContent = "";
}

// Normalizar códigos de participación
export function normalizeCode(code) {

    return code
        .trim()
        .toUpperCase()
        .replace(/\s/g, "");
}

// Formatear fechas
export function formatDate(date) {

    if (!date) return "Sin fecha";

    const value = date.toDate
        ? date.toDate()
        : new Date(date);

    return new Intl.DateTimeFormat("es-CO", {
        dateStyle: "short",
        timeStyle: "short",
        timeZone: "America/Bogota"
    }).format(value);
}

// Mostrar u ocultar elementos
export function toggleVisibility(element, visible) {

    if (!element) return;

    element.classList.toggle("hidden", !visible);
}
