
import { db } from "./firebase.js";

import {
    collection,
    getDocs
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

import {
    showMessage,
    hideMessage
} from "./utils.js";

// ------------------------------------
// CONFIGURACIÓN
// ------------------------------------

const PUBLIC_PARTICIPANTS_COLLECTION = "public_participants";
const WISHLISTS_COLLECTION = "wishlists";

// ------------------------------------
// ELEMENTOS DEL DOM
// ------------------------------------

const publicWishlistMessage = document.getElementById(
    "publicWishlistMessage"
);

const publicWishlistAccordion = document.getElementById(
    "publicWishlistAccordion"
);

// ------------------------------------
// CARGAR INFORMACIÓN PÚBLICA
// ------------------------------------

async function loadPublicWishlists() {
    try {
        hideMessage(publicWishlistMessage);

        publicWishlistAccordion.innerHTML =
            '<p class="form-note">Cargando listas de deseos...</p>';

        // Consultar participantes públicos
        const participantsSnapshot = await getDocs(
            collection(db, PUBLIC_PARTICIPANTS_COLLECTION)
        );

        // Consultar listas de deseos
        const wishlistsSnapshot = await getDocs(
            collection(db, WISHLISTS_COLLECTION)
        );

        if (participantsSnapshot.empty) {
            publicWishlistAccordion.innerHTML =
                '<p class="form-note">Todavía no hay participantes registrados para consultar.</p>';
            return;
        }

        // Organizar listas por código de participante
        const wishlistsByCode = new Map();

        wishlistsSnapshot.forEach((documentSnapshot) => {
            const wishlist = documentSnapshot.data();

            if (wishlist.codigo) {
                wishlistsByCode.set(
                    wishlist.codigo,
                    wishlist
                );
            }
        });

        // Obtener y ordenar participantes alfabéticamente
        const participants = participantsSnapshot.docs
            .map((documentSnapshot) => ({
                id: documentSnapshot.id,
                ...documentSnapshot.data()
            }))
            .filter((participant) => participant.nombre)
            .sort((a, b) =>
                a.nombre.localeCompare(b.nombre, "es", {
                    sensitivity: "base"
                })
            );

        renderPublicWishlists(participants, wishlistsByCode);

    } catch (error) {
        console.error(
            "Error al cargar las listas públicas:",
            error
        );

        publicWishlistAccordion.innerHTML = "";

        showMessage(
            publicWishlistMessage,
            "No fue posible cargar las listas de deseos. Inténtelo nuevamente."
        );
    }
}

// ------------------------------------
// MOSTRAR ACORDEÓN PÚBLICO
// ------------------------------------

function renderPublicWishlists(participants, wishlistsByCode) {
    publicWishlistAccordion.innerHTML = "";

    if (participants.length === 0) {
        publicWishlistAccordion.innerHTML =
            '<p class="form-note">No hay participantes disponibles para mostrar.</p>';
        return;
    }

    participants.forEach((participant) => {
        const wishlist = wishlistsByCode.get(participant.codigo);

        const gifts = wishlist?.regalos || [];

        // Contenedor del participante
        const details = document.createElement("details");
        details.className = "wishlist-accordion-item";

        // Encabezado desplegable
        const summary = document.createElement("summary");
        summary.className = "wishlist-accordion-header";

        const name = document.createElement("span");
        name.textContent = participant.nombre;

        const giftCount = document.createElement("span");
        giftCount.className = "wishlist-count";

        giftCount.textContent =
            gifts.length === 1
                ? "1 regalo"
                : `${gifts.length} regalos`;

        summary.append(name, giftCount);

        // Contenido desplegable
        const content = document.createElement("div");
        content.className = "wishlist-accordion-content";

        if (gifts.length === 0) {
            const emptyMessage = document.createElement("p");
            emptyMessage.className = "form-note";
            emptyMessage.textContent =
                "Este participante todavía no ha registrado regalos en su lista.";

            content.appendChild(emptyMessage);

        } else {
            gifts.forEach((gift) => {
                const giftItem = document.createElement("div");
                giftItem.className = "wishlist-item";

                const giftTitle = document.createElement("h3");
                giftTitle.textContent = gift.titulo || "Regalo sin nombre";

                giftItem.appendChild(giftTitle);

                // Mostrar enlace si existe y es válido
                if (gift.enlace && isValidUrl(gift.enlace)) {
                    const link = document.createElement("a");

                    link.href = gift.enlace;
                    link.target = "_blank";
                    link.rel = "noopener noreferrer";
                    link.textContent = "Ver referencia";

                    giftItem.appendChild(link);
                }

                content.appendChild(giftItem);
            });
        }

        details.append(summary, content);

        publicWishlistAccordion.appendChild(details);
    });
}

// ------------------------------------
// VALIDAR ENLACES
// ------------------------------------

function isValidUrl(value) {
    try {
        const url = new URL(value);

        return ["http:", "https:"].includes(url.protocol);

    } catch {
        return false;
    }
}

// ------------------------------------
// INICIAR
// ------------------------------------

loadPublicWishlists();
