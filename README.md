# Navidad Flia_CC 2026

Aplicación web para gestionar las actividades de integración familiar de Navidad 2026. Permite registrar participantes, administrar las inscripciones, realizar el sorteo de Amigo Navideño y consultar individualmente las asignaciones.

---

## Descripción del proyecto

**Navidad Flia_CC 2026** es una aplicación web desarrollada para organizar las actividades navideñas de la familia, centralizando el registro de participantes y facilitando la administración de las actividades programadas.

La plataforma contempla dos actividades principales:

- **Amigo Navideño:** inscripción de participantes, asignación aleatoria de destinatarios mediante un sorteo manual y consulta individual de resultados.
- **Monopoly:** inscripción voluntaria de participantes y consulta del listado desde el panel administrativo.

El proyecto utiliza Firebase como servicio de persistencia de datos y autenticación administrativa, y GitHub Pages como plataforma de alojamiento web.

## Funcionalidades

### Participantes

- Registro mediante nombre completo y número de celular.
- Selección de una o ambas actividades disponibles.
- Generación de un código único de participación.
- Confirmación del registro.
- Copia del código de participación.
- Consulta individual del destinatario asignado en Amigo Navideño.

### Amigo Navideño

- Registro de participantes interesados en la actividad.
- Sorteo aleatorio ejecutado manualmente por el administrador.
- Prevención de autoasignaciones.
- Asignación de una persona diferente a cada participante.
- Consulta privada del resultado mediante el código de participación.
- Restricción para impedir la ejecución de un segundo sorteo.

**Condiciones del regalo:**

- Valor mínimo: $100.000 COP.
- Valor máximo: $150.000 COP.
- Entrega durante la celebración familiar de Navidad.

### Monopoly

- Inscripción voluntaria en la actividad.
- Posibilidad de inscribirse únicamente en Monopoly o en ambas actividades.
- Consulta administrativa del listado de participantes inscritos.

La aplicación no procesa pagos ni administra dinero relacionado con esta actividad.

### Panel administrativo

- Inicio de sesión mediante Firebase Authentication.
- Consulta del total de participantes registrados.
- Consulta de inscritos en Amigo Navideño.
- Consulta de inscritos en Monopoly.
- Visualización de nombres, celulares y fechas de registro.
- Ejecución manual del sorteo.
- Consulta general de las asignaciones.
- Control del estado del sorteo.

### Cierre de inscripciones

La fecha límite de inscripción es el **6 de diciembre de 2026 a las 11:59 p. m.**, hora de Colombia.

El cierre se controla desde el formulario de registro y mediante las reglas de seguridad de Cloud Firestore.

---

## Tecnologías utilizadas

| Tecnología | Uso |
|---|---|
| HTML5 | Estructura de las páginas |
| CSS3 | Diseño y estilos visuales |
| JavaScript ES Modules | Lógica de la aplicación |
| Firebase Authentication | Autenticación del administrador |
| Cloud Firestore | Almacenamiento de participantes y asignaciones |
| Git | Control de versiones |
| GitHub | Repositorio del proyecto |
| GitHub Pages | Alojamiento de la aplicación |

**Versión del SDK de Firebase:** 12.6.0.

No se requiere Node.js, frameworks frontend, servidor propio ni procesos de compilación.

---

## Estructura del proyecto

```text
navidad-flia-cc-2026/
│
├── assets/
│   └── img/
│
├── css/
│   └── styles.css
│
├── html/
│   ├── admin.html
│   └── consultar.html
│
├── js/
│   ├── admin.js
│   ├── consulta.js
│   ├── firebase.js
│   ├── registro.js
│   └── utils.js
│
├── firestore.rules
├── index.html
├── README.md
└── .gitignore
```

### Descripción de los directorios

- `assets/img/`: imágenes y recursos gráficos.
- `css/`: hojas de estilo de la aplicación.
- `html/`: páginas de consulta y administración.
- `js/`: módulos JavaScript encargados de la lógica del sistema.
- `firestore.rules`: reglas de acceso y seguridad de Cloud Firestore.
- `index.html`: página principal y formulario de inscripción.

---

## Configuración del proyecto

### 1. Clonar el repositorio

```bash
git clone https://github.com/LuisLaiton/navidad-flia-cc-2026.git
```

Ingresar al directorio:

```bash
cd navidad-flia-cc-2026
```

### 2. Configurar Firebase

Crear o utilizar un proyecto en [Firebase Console](https://console.firebase.google.com/).

Habilitar los siguientes servicios:

- Firebase Authentication.
- Cloud Firestore.

En Firebase, registrar una aplicación web y obtener los datos de configuración.

Abrir el archivo:

```text
js/firebase.js
```

Reemplazar los valores de configuración por los correspondientes al proyecto:

```javascript
const firebaseConfig = {
    apiKey: "SU_API_KEY",
    authDomain: "SU_AUTH_DOMAIN",
    projectId: "SU_PROJECT_ID",
    storageBucket: "SU_STORAGE_BUCKET",
    messagingSenderId: "SU_MESSAGING_SENDER_ID",
    appId: "SU_APP_ID"
};
```

### 3. Configurar el administrador

En Firebase Authentication:

1. Habilitar el proveedor de autenticación por correo electrónico y contraseña.
2. Crear la cuenta correspondiente al administrador.
3. Verificar el UID de la cuenta creada.
4. Configurar las reglas de Firestore con el UID autorizado para las operaciones administrativas.

La aplicación no contempla un formulario público de creación de administradores.

### 4. Configurar las reglas de Firestore

Abrir el archivo:

```text
firestore.rules
```

Copiar su contenido en:

**Firebase Console → Firestore Database → Reglas**

Publicar las reglas para habilitar los permisos correspondientes a participantes, consultas y administración.

---

## Ejecución local

La aplicación utiliza módulos JavaScript y recursos de Firebase, por lo que debe ejecutarse desde un servidor HTTP local y no directamente mediante `file://`.

Puede utilizar la extensión **Live Server** de Visual Studio Code:

1. Abrir la carpeta del proyecto.
2. Instalar la extensión Live Server.
3. Abrir `index.html`.
4. Seleccionar **Open with Live Server**.

La aplicación estará disponible en una dirección local similar a:

```text
http://127.0.0.1:5500/
```

---

## Publicación en GitHub Pages

El proyecto puede alojarse directamente desde GitHub Pages.

1. Ingresar al repositorio de GitHub.
2. Abrir **Settings**.
3. Seleccionar **Pages**.
4. En la sección **Build and deployment**, seleccionar `Deploy from a branch`.
5. Seleccionar la rama `main`.
6. Seleccionar la carpeta `/ (root)`.
7. Guardar los cambios.

Una vez finalizado el proceso de publicación, GitHub proporcionará la dirección pública de la aplicación.

**Nota:** el repositorio es privado, pero la aplicación publicada en GitHub Pages puede ser accesible públicamente. La visibilidad del repositorio no convierte la aplicación en privada.

---

## Base de datos

La información se almacena en Cloud Firestore.

Colecciones principales:

| Colección | Descripción |
|---|---|
| `participants` | Participantes inscritos en las actividades |
| `assignments` | Resultados del sorteo de Amigo Navideño |
| `eventControl` | Estado y control de ejecución del sorteo |

Colecciones utilizadas para pruebas:

| Colección | Descripción |
|---|---|
| `test_participants` | Participantes ficticios |
| `test_assignments` | Asignaciones de prueba |
| `test_eventControl` | Control del sorteo de prueba |

La separación de colecciones permite realizar pruebas sin modificar los registros reales del evento.

---

## Seguridad y consideraciones

- La autenticación administrativa se gestiona mediante Firebase Authentication.
- Las reglas de Cloud Firestore controlan los permisos de lectura y escritura.
- Los participantes no tienen acceso al listado general de inscritos.
- La consulta de resultados se realiza mediante el código único de participación.
- Las asignaciones no permiten modificaciones desde el acceso público.
- El cierre de inscripciones se valida tanto en el frontend como en Firestore.
- La configuración web de Firebase contiene identificadores públicos; las credenciales privadas y claves administrativas no deben almacenarse en el repositorio.

---

## Información del evento

| Característica | Detalle |
|---|---|
| Evento | Navidad Flia_CC 2026 |
| Actividades | Amigo Navideño y Monopoly |
| Cierre de inscripciones | 6 de diciembre de 2026 |
| Fecha prevista del sorteo | 7 de diciembre de 2026 |
| Ejecución del sorteo | Manual, desde el panel administrativo |
| Moneda | Pesos colombianos (COP) |

---

## Autor

**Luis Felipe Laiton Cortés**

Proyecto desarrollado para la organización de las actividades de integración familiar de Navidad 2026.

**Repositorio:** [navidad-flia-cc-2026](https://github.com/LuisLaiton/navidad-flia-cc-2026)

---

*Navidad Flia_CC 2026 — Compartiendo la alegría de la Navidad en familia.*