import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

// Configuración obtenida desde Firebase Console
const firebaseConfig = {
    apiKey: "AIzaSyDRFVMgqzb5whby-YsSa4kDLA0kbhvn9YQ",
    authDomain: "navidad-flia-cc-2026.firebaseapp.com",
    projectId: "navidad-flia-cc-2026",
    storageBucket: "navidad-flia-cc-2026.firebasestorage.app",
    messagingSenderId: "157738712701",
    appId: "1:157738712701:web:4cc52dbbfb064f5a3dfb14"
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);

// Servicios
const db = getFirestore(app);
const auth = getAuth(app);

// Exportar servicios
export { app, db, auth };
