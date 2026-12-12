
import { db } from "./firebase.js";

import {
    doc,
    getDoc,
    setDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

import {
    showMessage,
    hideMessage,
    normalizeCode
} from "./utils.js";

// ------------------------------------
// CONFIGURACIÓN
// ------------------------------------

const SESSION_DURATION = 60 * 60 * 1000;
const SESSION_KEY = "navidadWishlistSession";

const ASSIGNMENTS_COLLECTION = "assignments";
const WISHLISTS_COLLECTION = "wishlists";

// ------------------------------------
// ELEMENTOS DEL DOM
// ------------------------------------

const loginSection = document.getElementById("loginSection");
const wishlistPanel = document.getElementById("wishlistPanel");

const loginForm = document.getElementById("wishlistLoginForm");
const wishlistCodeInput = document.getElementById("wishlistCode");
const loginButton = document.getElementById("loginButton");
const loginMessage = document.getElementById("loginMessage");

const participantName = document.getElementById("participantName");
const logoutButton = document.getElementById("logoutButton");

const wishlistForm = document.getElementById("wishlistForm");
const giftTitleInput = document.getElementById("giftTitle");
const giftLinkInput = document.getElementById("giftLink");
const saveGiftButton = document.getElementById("saveGiftButton");
const cancelEditButton = document.getElementById("cancelEditButton");
const wishlistMessage = document.getElementById("wishlistMessage");

const myWishlist = document.getElementById("myWishlist");

// ------------------------------------
// DETECTAR ACTIVIDAD DEL PARTICIPANTE
// ------------------------------------

wishlistPanel.addEventListener("pointerdown", refreshSession);
wishlistPanel.addEventListener("keydown", refreshSession);
wishlistPanel.addEventListener("input", refreshSession);
wishlistPanel.addEventListener("change", refreshSession);

// ------------------------------------
// ESTADO
// ------------------------------------

let currentCode = null;
let currentName = null;
let gifts = [];
let editingIndex = null;
let sessionTimer = null;

// ------------------------------------
// VALIDACIÓN DE CÓDIGOS
// ------------------------------------

function isValidCode(code) {
    return /^NV26-[A-HJ-NP-Z2-9]{8}$/.test(code);
}

// ------------------------------------
// SESIÓN
// ------------------------------------

function saveSession(code, expiresAt) {
    const session = {
        code,
        expiresAt: expiresAt || Date.now() + SESSION_DURATION
    };

    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));

    startSessionTimer(session.expiresAt);
}

function refreshSession() {
    const session = getSession();

    if (!session || session.code !== currentCode) {
        closeSession();
        return;
    }

    const newExpiration = Date.now() + SESSION_DURATION;

    saveSession(currentCode, newExpiration);
}

function startSessionTimer(expiresAt) {
    clearTimeout(sessionTimer);

    const remainingTime = expiresAt - Date.now();

    if (remainingTime <= 0) {
        closeSession();
        alert("Su sesión ha expirado. Ingrese nuevamente su código.");
        return;
    }

    sessionTimer = setTimeout(() => {
        closeSession();
        alert("Su sesión ha finalizado. Ingrese nuevamente su código.");
    }, remainingTime);
}

function getSession() {
    const storedSession = sessionStorage.getItem(SESSION_KEY);

    if (!storedSession) return null;

    try {
        const session = JSON.parse(storedSession);

        if (
            !session.code ||
            !session.expiresAt ||
            Date.now() >= session.expiresAt
        ) {
            sessionStorage.removeItem(SESSION_KEY);
            return null;
        }

        return session;

    } catch {
        sessionStorage.removeItem(SESSION_KEY);
        return null;
    }
}

function checkSession() {
    const session = getSession();

    if (!session || session.code !== currentCode) {
        return false;
    }

    return true;
}

function closeSession() {
    clearTimeout(sessionTimer);

    sessionStorage.removeItem(SESSION_KEY);

    currentCode = null;
    currentName = null;
    gifts = [];
    editingIndex = null;

    loginSection.classList.remove("hidden");
    wishlistPanel.classList.add("hidden");

    loginForm.reset();
    wishlistForm.reset();

    participantName.textContent = "Mi lista";
    myWishlist.innerHTML = "";

    resetEditForm();
    hideMessage(loginMessage);
    hideMessage(wishlistMessage);
}

// ------------------------------------
// INGRESO DEL PARTICIPANTE
// ------------------------------------

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const code = normalizeCode(wishlistCodeInput.value);

    if (!isValidCode(code)) {
        showMessage(
            loginMessage,
            "Ingrese un código de participación válido."
        );
        return;
    }

    loginButton.disabled = true;
    loginButton.textContent = "Verificando...";

    hideMessage(loginMessage);

    try {
        // Consultar la asignación mediante el código
        const assignmentRef = doc(
            db,
            ASSIGNMENTS_COLLECTION,
            code
        );

        const assignmentSnapshot = await getDoc(assignmentRef);

        if (!assignmentSnapshot.exists()) {
            showMessage(
                loginMessage,
                "El código no existe o no se encuentra registrado en el sorteo."
            );
            return;
        }

        const assignment = assignmentSnapshot.data();

        // Verificar que el código corresponda al documento
        if (assignment.codigo !== code) {
            showMessage(
                loginMessage,
                "No fue posible validar la información del participante."
            );
            return;
        }

        // Recuperar el nombre del participante
        // Recuperar el nombre del participante
        if (!assignment.nombreParticipante) {
            showMessage(
                loginMessage,
                "No se encontró el nombre asociado al código."
            );
            return;
        }

        currentCode = code;
        currentName = assignment.nombreParticipante;

        // Crear sesión de 20 minutos
        saveSession(code);

        // Mostrar panel personal
        participantName.textContent = currentName;

        loginSection.classList.add("hidden");
        wishlistPanel.classList.remove("hidden");

        // Cargar deseos registrados
        await loadMyWishlist();

    } catch (error) {
        console.error("Error al ingresar:", error);

        closeSession();

        showMessage(
            loginMessage,
            "No fue posible validar el código. Inténtelo nuevamente."
        );

    } finally {
        loginButton.disabled = false;
        loginButton.textContent = "Ingresar";
    }
});

// ------------------------------------
// CARGAR MI LISTA
// ------------------------------------

async function loadMyWishlist() {
    if (!checkSession()) {
        closeSession();
        return;
    }

    const wishlistRef = doc(
        db,
        WISHLISTS_COLLECTION,
        currentCode
    );

    const snapshot = await getDoc(wishlistRef);

    if (snapshot.exists()) {
        gifts = snapshot.data().regalos || [];
    } else {
        gifts = [];
    }

    renderMyWishlist();
}

// ------------------------------------
// MOSTRAR MI LISTA
// ------------------------------------

function renderMyWishlist() {
    myWishlist.innerHTML = "";

    if (gifts.length === 0) {
        myWishlist.innerHTML =
            '<p class="form-note">Todavía no ha agregado regalos a su lista.</p>';
        return;
    }

    gifts.forEach((gift, index) => {
        const item = document.createElement("div");
        item.className = "wishlist-item";

        // Nombre del regalo
        const title = document.createElement("h3");
        title.textContent = gift.titulo;

        item.appendChild(title);

        // Enlace de referencia
        if (gift.enlace) {
            const link = document.createElement("a");

            link.href = gift.enlace;
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            link.textContent = "Ver referencia";

            item.appendChild(link);
        }

        // Botones de acciones
        const actions = document.createElement("div");
        actions.className = "wishlist-actions";

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.className = "btn btn-secondary";
        editButton.textContent = "Editar";

        editButton.addEventListener("click", () => {
            editGift(index);
        });

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "btn btn-secondary";
        deleteButton.textContent = "Eliminar";

        deleteButton.addEventListener("click", () => {
            deleteGift(index);
        });

        actions.append(editButton, deleteButton);
        item.appendChild(actions);

        myWishlist.appendChild(item);
    });
}

// ------------------------------------
// AGREGAR O EDITAR REGALO
// ------------------------------------

wishlistForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!checkSession()) {
        closeSession();

        alert("La sesión ha expirado. Ingrese nuevamente su código.");
        return;
    }

    const titulo = giftTitleInput.value.trim();
    const enlace = giftLinkInput.value.trim();

    if (!titulo) {
        showMessage(
            wishlistMessage,
            "Ingrese el nombre del regalo."
        );
        return;
    }

    // Validar enlace opcional
    if (enlace) {
        try {
            const url = new URL(enlace);

            if (!["http:", "https:"].includes(url.protocol)) {
                throw new Error("URL no válida");
            }

        } catch {
            showMessage(
                wishlistMessage,
                "Ingrese un enlace válido que comience con https:// o http://."
            );
            return;
        }
    }

    const gift = {
        titulo,
        enlace
    };

    saveGiftButton.disabled = true;

    try {
        if (editingIndex !== null) {
            gifts[editingIndex] = gift;
        } else {
            gifts.push(gift);
        }

        await saveWishlist();

        renderMyWishlist();

        wishlistForm.reset();
        resetEditForm();

        showMessage(
            wishlistMessage,
            "La lista de deseos se actualizó correctamente.",
            "success"
        );

    } catch (error) {
        console.error("Error al guardar el regalo:", error);

        showMessage(
            wishlistMessage,
            "No fue posible guardar el regalo. Inténtelo nuevamente."
        );

    } finally {
        saveGiftButton.disabled = false;
    }
});

// ------------------------------------
// GUARDAR LISTA EN FIRESTORE
// ------------------------------------

async function saveWishlist() {
    if (!checkSession()) {
        throw new Error("La sesión ha expirado.");
    }

    const wishlistRef = doc(
        db,
        WISHLISTS_COLLECTION,
        currentCode
    );

    await setDoc(wishlistRef, {
        codigo: currentCode,
        nombre: currentName,
        regalos: gifts,
        actualizadoEn: serverTimestamp()
    });
}

// ------------------------------------
// EDITAR REGALO
// ------------------------------------

function editGift(index) {
    if (!checkSession()) {
        closeSession();

        alert("La sesión ha expirado. Ingrese nuevamente su código.");
        return;
    }

    const gift = gifts[index];

    editingIndex = index;

    giftTitleInput.value = gift.titulo;
    giftLinkInput.value = gift.enlace || "";

    saveGiftButton.textContent = "Guardar cambios";

    cancelEditButton.classList.remove("hidden");

    giftTitleInput.focus();
}

// ------------------------------------
// ELIMINAR REGALO
// ------------------------------------

async function deleteGift(index) {
    if (!checkSession()) {
        closeSession();

        alert("La sesión ha expirado. Ingrese nuevamente su código.");
        return;
    }

    const confirmed = confirm(
        "¿Está seguro de eliminar este regalo?"
    );

    if (!confirmed) return;

    const previousGifts = [...gifts];

    try {
        gifts.splice(index, 1);

        await saveWishlist();

        renderMyWishlist();

        showMessage(
            wishlistMessage,
            "El regalo fue eliminado correctamente.",
            "success"
        );

    } catch (error) {
        gifts = previousGifts;

        renderMyWishlist();

        console.error("Error al eliminar el regalo:", error);

        showMessage(
            wishlistMessage,
            "No fue posible eliminar el regalo."
        );
    }
}

// ------------------------------------
// CANCELAR EDICIÓN
// ------------------------------------

function resetEditForm() {
    editingIndex = null;

    saveGiftButton.textContent = "Agregar regalo";

    cancelEditButton.classList.add("hidden");
}

cancelEditButton.addEventListener("click", () => {
    wishlistForm.reset();

    resetEditForm();

    hideMessage(wishlistMessage);
});

// ------------------------------------
// CERRAR SESIÓN
// ------------------------------------

logoutButton.addEventListener("click", () => {
    closeSession();
});

// ------------------------------------
// RECUPERAR SESIÓN ACTIVA
// ------------------------------------

async function initializeWishlist() {
    const session = getSession();

    if (!session) return;

    currentCode = session.code;

    startSessionTimer(session.expiresAt);

    try {
        if (!isValidCode(currentCode)) {
            closeSession();
            return;
        }

        // Consultar nuevamente el código en assignments
        const assignmentRef = doc(
            db,
            ASSIGNMENTS_COLLECTION,
            currentCode
        );

        const snapshot = await getDoc(assignmentRef);

        if (!snapshot.exists()) {
            closeSession();
            return;
        }

        const assignment = snapshot.data();

        if (
            assignment.codigo !== currentCode ||
            !assignment.nombreParticipante
        ) {
            closeSession();
            return;
        }

        currentName = assignment.nombreParticipante;

        participantName.textContent = currentName;

        loginSection.classList.add("hidden");
        wishlistPanel.classList.remove("hidden");

        await loadMyWishlist();

    } catch (error) {
        console.error("Error al recuperar la sesión:", error);

        closeSession();
    }
}

// ------------------------------------
// INICIAR
// ------------------------------------

initializeWishlist();
