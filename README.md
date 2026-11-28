# Mix (sinapsis-v2)

**IA que enseña a pensar.** App web para aprender matemáticas de 1.º de primaria a 3.º de secundaria (programa SEP 2024). La guía es Mix, un ajolote que **no piensa por ti: piensa contigo**. El alumno resuelve en su cuaderno, le toma foto y Mix lo guía con pistas hasta que encuentra la respuesta. Nunca se la da.

Equipo Sinapsis · UniconHub Hack / Claude Build Day (28 de noviembre de 2026).

- **App publicada:** https://mix-sinapsis.foundathyon.dev
- **Ficha técnica:** [docs/ficha-tecnica.md](docs/ficha-tecnica.md)

## Lo principal en 1 minuto

| Qué | Cómo |
|---|---|
| **Tutor socrático con Claude** | Pistas por "pasitos" sobre el ejercicio del alumno. Un filtro del código bloquea cualquier respuesta que traiga el resultado, aunque sea una fracción equivalente. Las cuentas de cada pasito las escribe el código, ya verificadas ([`tutor.py`](backend/app/tutor.py), [`estrategia.py`](backend/app/estrategia.py), [`pasitos.py`](backend/app/pasitos.py)). |
| **Escáner de cuaderno** | Claude transcribe la foto **sin corregirla**; el alumno confirma antes de cualquier diagnóstico. También lee una página completa de tarea ([`lector.py`](backend/app/lector.py)). |
| **Diagnóstico del error** | Reglas que detectan errores típicos: sumó en vez de multiplicar, no llevó la decena, sumó numeradores y denominadores… ([`operaciones.py`](backend/app/operaciones.py)). |
| **Examen diagnóstico por grado** | 8 preguntas según el grado; con el resultado, el alumno empieza en el mundo que le toca ([`diagnostico.py`](backend/app/diagnostico.py)). |
| **Memoria de aprendizaje** | Por alumno y por tema, solo conteos y etiquetas (nunca el texto del chat). Mix la recibe en cada mensaje para adaptar sus pistas ([`aprendizaje.py`](backend/app/aprendizaje.py)). |
| **Aula para el profesor** | Tareas por módulo que el alumno resuelve en papel y escanea; gráfica por tema y "Tutor sugiere" con lo que domina y lo que no. |
| **5 mundos jugables** | Xochimilco (1.º), Centro de la CDMX (2.º), FES Aragón (3.º), Nevado de Toluca (4.º) y Grutas de Tolantongo (5.º): 12 niveles cada uno, método concreto → pictórico → abstracto. |
| **Funciona sin IA** | Sin clave, sin internet o al llegar al límite por alumno, Mix sigue ayudando con pistas por reglas. |

**Calidad:** 279 pruebas de backend (pytest), 42 de frontend (Vitest) y una evaluación pedagógica de 30 escenarios con un juez de IA (4.8 de 5 en "guía sin dar la respuesta"; [reporte completo](docs/evaluacion-tutor-2026-11-24.md), código en [`backend/evaluacion/`](backend/evaluacion)).

**Menores de edad:** solo apodos (sin correo ni nombre real), la foto no se guarda y a Claude no le llegan ni el apodo ni el id.

---

## Índice

1. [Qué necesitas instalar (una sola vez)](#1-qué-necesitas-instalar-una-sola-vez)
2. [Descargar el proyecto](#2-descargar-el-proyecto)
3. [Preparar el backend (una sola vez)](#3-preparar-el-backend-una-sola-vez)
4. [Preparar el frontend (una sola vez)](#4-preparar-el-frontend-una-sola-vez)
5. [Prender la app (cada vez que trabajes)](#5-prender-la-app-cada-vez-que-trabajes)
6. [Cómo trabajamos con Git](#6-cómo-trabajamos-con-git)
7. [Problemas comunes](#7-problemas-comunes)
8. [Qué hay en la app](#8-qué-hay-en-la-app)
9. [Estructura del código](#9-estructura-del-código)
10. [Reglas que no se rompen](#10-reglas-que-no-se-rompen)
11. [Pendiente](#11-pendiente)

---

## Cómo está armado (en 10 segundos)

La app tiene **dos partes que deben estar prendidas AL MISMO TIEMPO**, cada una en su propia terminal:

```
  Navegador  ──►  FRONTEND (React + Vite)  ──/api──►  BACKEND (FastAPI + SQLite)
                  http://localhost:5173               http://localhost:8000
                  lo que se ve                        cuentas, retos, progreso, aulas
```

> ⚠️ Si solo prendes el frontend, la página abre pero **nada funciona** (no puedes entrar ni crear cuenta).

---

## 1. Qué necesitas instalar (una sola vez)

| Programa | Para qué | Cómo revisar si ya lo tienes |
|---|---|---|
| **Git** | Descargar y subir el código | `git --version` |
| **Node.js 20 o más nuevo** | Correr el frontend (trae `npm`) | `node -v` |
| **uv** | Correr el backend de Python (instala Python y las librerías por ti) | `uv --version` |
| **VS Code** (recomendado) | Editor | — |

**Instalar uv:**

```bash
# Linux / Mac
curl -LsSf https://astral.sh/uv/install.sh | sh

# Windows (PowerShell)
powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
```

Después de instalarlo **cierra y vuelve a abrir la terminal** para que reconozca el comando `uv`.

**Node.js:** descárgalo de https://nodejs.org (versión LTS).

**Extensiones recomendadas de VS Code:** "Python" (Microsoft) y "ES7+ React snippets" (opcional). Para que VS Code entienda el backend: `Ctrl+Shift+P` → *Python: Select Interpreter* → elige `backend/.venv` (aparece después del paso 3).

> **uv** es como `npm` pero para Python: `uv sync` ≈ `npm install`, `uv run ...` ≈ `npm run ...`. No es una extensión de VS Code; es un programa de terminal.curl -LsSf https://astral.sh/uv/install.sh | sh


---

## 2. Descargar el proyecto

```bash
git clone https://github.com/Vichitore7/sinapsis-v2.git
cd sinapsis-v2
git checkout TU-RAMA          # victor, gera, zulu, samuel o katia
```

Si ya lo tenías clonado:

```bash
cd sinapsis-v2
git checkout TU-RAMA
git pull
```

---

## 3. Preparar el backend (una sola vez)

Todos estos comandos van **dentro de la carpeta `backend`**:

```bash
cd backend
```

**a) Crear tu archivo `.env`** (configuración local; nunca se sube a Git):

```bash
# Linux / Mac
cp .env.example .env

# Windows (PowerShell)
copy .env.example .env
```

**b) Poner una clave secreta.** Genera una:

```bash
uv run python -c "import secrets; print(secrets.token_urlsafe(48))"
```

Abre `backend/.env` y pega el resultado después de `SECRET_KEY=` (sin espacios ni comillas). Si la dejas vacía la app funciona igual, pero se cierra tu sesión cada vez que reinicias el backend.

**c) Instalar dependencias y crear la base de datos con usuarios de prueba:**

```bash
uv sync
uv run python -m app.semilla --demo
```

La última línea imprime algo como:

```
Demo listo. Profesor: profe_demo · Alumnos: luna_demo, teo_demo, sol_demo · Contraseña: selva123 · Código del aula: KVV-7SH
```

---

## 4. Preparar el frontend (una sola vez)

En **otra terminal**, desde la carpeta principal del proyecto:

```bash
cd frontend
npm install
```

> Cada vez que hagas `git pull` y alguien haya agregado librerías, vuelve a correr `npm install` (frontend) y `uv sync` (backend). No pasa nada si lo corres de más.

---

## 5. Prender la app (cada vez que trabajes)

Necesitas **dos terminales abiertas** (en VS Code: botón **+** del panel de terminal, o `Ctrl+Shift+ñ`).

**Terminal 1 — backend:**

```bash
cd backend
uv run uvicorn app.main:app --reload
```

Listo cuando dice: `Uvicorn running on http://127.0.0.1:8000`

**Terminal 2 — frontend:**

```bash
cd frontend
npm run dev
```

Listo cuando dice: `Local: http://localhost:5173/`

**Abre http://localhost:5173** y entra con un usuario de prueba (contraseña `selva123`):

| Usuario | Rol | Qué ves |
|---|---|---|
| `profe_demo` | Maestro | Mis aulas (con "5.º B" y su código), panel del grupo, Modo Aula |
| `luna_demo`, `teo_demo`, `sol_demo` | Alumno | Mapa, retos, ajolote, logros |

O crea tu propia cuenta con "Crear cuenta".

**Revisar que todo está bien:**

- http://localhost:8000/docs → documentación interactiva de la API (Swagger). Si abre, el backend está prendido.
- http://localhost:5173 → la app.

**Probar en tu celular:** conecta el celular a la misma red Wi-Fi y abre la dirección `Network:` que muestra `npm run dev` (por ejemplo `http://192.168.1.20:5173`).

**Para apagar:** `Ctrl+C` en cada terminal.

**Correr las pruebas:**

```bash
cd backend && uv run pytest        # backend
cd frontend && npm test            # frontend
```

---

## 6. Cómo trabajamos con Git

- Cada quien trabaja en **su rama**: `victor`, `gera`, `zulu`, `samuel`, `katia`.
- **Nadie sube directo a `main` ni a `dev`.** Para juntar tu trabajo, abre un Pull Request de tu rama a `dev`.
- Backend: Victor y Samuel.

Flujo de cada día:

```bash
git checkout TU-RAMA
git pull                           # traer lo último
# ... trabajas ...
git add .
git commit -m "Qué cambiaste, en una frase"
git push
```

Para traer a tu rama lo que ya se juntó en `dev`:

```bash
git fetch
git merge origin/dev
```

**Nunca subas:** `backend/.env` (tiene tu clave secreta), `backend/selva.db` (tu base de datos local), `node_modules/` ni `.venv/`. El `.gitignore` ya los excluye; si `git status` los muestra, avisa.

---

## 7. Problemas comunes

| Lo que ves | Causa probable | Solución |
|---|---|---|
| La app abre pero dice "Algo salió mal", "problemas con el servidor" o no deja entrar | **El backend no está prendido** | Prende la Terminal 1 (paso 5). Revisa que http://localhost:8000/docs abra. |
| `uv: command not found` / "uv no se reconoce" | uv no está instalado o la terminal es vieja | Instálalo (paso 1) y **abre una terminal nueva**. |
| `npm: command not found` | Falta Node.js | Instálalo de nodejs.org y abre una terminal nueva. |
| `No module named 'app'` o `ModuleNotFoundError` | Corriste el comando fuera de `backend/` | `cd backend` y repite. |
| `Address already in use` (puerto 8000 o 5173) | Ya hay otro servidor prendido | Ciérralo (`Ctrl+C` en su terminal) o reinicia la compu. |
| Error rojo de Vite: `Failed to resolve import ...` | Faltan librerías del frontend | `cd frontend && npm install` |
| La sesión se cierra cada vez que reinicias el backend | `SECRET_KEY` vacía en `.env` | Pon una clave (paso 3b). |
| "Usuario o contraseña incorrectos" con los usuarios demo | No se creó el demo | `cd backend && uv run python -m app.semilla --demo` |
| Quiero borrar todo y empezar de cero | — | Apaga el backend, borra `backend/selva.db` y corre otra vez `uv run python -m app.semilla --demo`. |
| "Demasiados intentos. Espera unos minutos." | Freno de seguridad tras 5 contraseñas mal | Espera 10 minutos o reinicia el backend. |
| Cambié contenido en `contenido.py` y no aparece | La base de datos ya tenía el contenido viejo | `cd backend && uv run python -m app.semilla` |

Si nada de esto funciona: copia **el error de la terminal del backend** (ahí aparece el error real) y mándalo al grupo.

---

## 8. Qué hay en la app

| | Alumno | Profesor |
|---|---|---|
| **Cuenta** | Apodo + contraseña + código de recuperación (sin correo). Elige su grado al registrarse. | Igual. |
| **Diagnóstico** | Examen de entrada de 8 preguntas según su grado. Lo pone en el mundo que le toca y le da el traje de ese mundo. | Gráfica por tema (dificultad / comprende / domina), filtros por alumno y "Tutor sugiere". Exporta a CSV. |
| **Mapa** | 5 mundos temáticos de 12 niveles; cada uno termina con un examen general, certificado y trajes que abren el mundo siguiente. | — |
| **Escáner + IA Tutor** | Foto (cámara o galería) → Mix lee la operación → el alumno confirma → chat con pistas y dibujos. | — |
| **Aula** | Se une con un código. Ve sus tareas por módulo, las resuelve en el cuaderno y las escanea (una por una o la página completa). | Crea aulas y tareas por módulo (del banco por grado o propias) y ve cada respuesta explicada en palabras. |
| **Habitación** | Acuario de Mix con stickers, tienda, trajes y cuidados sin costo (la mascota nunca se deteriora). | — |
| **Perfil** | Logros, medallas, stickers, diplomas, tema Día/Noche. | Perfil. |

En **celular** el menú va abajo y en **computadora** (1024 px o más) va a la izquierda.

### Seguridad

- Contraseñas con **argon2**. El código de recuperación se guarda solo como hash (HMAC).
- Sesión con **JWT en una cookie httpOnly**. Recuperar la cuenta o cambiar la contraseña cierra las demás sesiones.
- **Freno a intentos** en el inicio de sesión y en la recuperación.
- **Las respuestas nunca llegan al navegador**: el servidor valida cada intento.
- **Autorización por recurso**: un profesor solo ve sus aulas (las demás dan 404) y un alumno solo su progreso.
- **Límite de IA por alumno** (40 mensajes por hora y 150 al día); después, pistas por reglas.
- Validación con **Pydantic**, ORM (**SQLAlchemy**) y `.env` fuera de Git.

---

## 9. Estructura del código

```
backend/app/
  main.py, config.py, db.py   Arranque, configuración y migración de columnas al arrancar
  modelos.py, esquemas.py     Tablas y validación de lo que llega del navegador
  seguridad.py                Contraseñas, sesión, freno a intentos, roles
  tutor.py, agente.md         Tutor con Claude: manual del tutor, filtro anti-respuesta, límites
  estrategia.py, pasitos.py   Escalera de pistas: el ejercicio partido en pasitos verificados
  lector.py                   Lectura de la foto del cuaderno con Claude (visión)
  operaciones.py              Revisión de operaciones y diagnóstico de errores típicos
  dibujos.py                  Dibujos que Mix puede pedir (grupos, recta, fracciones…)
  aprendizaje.py              Memoria de aprendizaje por alumno y tema
  diagnostico.py              Examen de entrada por grado y mundo de inicio
  actividades.py              Tareas del aula por módulo y banco de ejercicios por grado
  servicio.py, juego.py       Mapa, intentos, exámenes de mundo, trajes, cuidados
  contenido*.py               Mundos: Canal (1.º), Centro (2.º), FES (3.º), Nevado (4.º), Grutas (5.º)
  demo.py, semilla.py         Cuentas demo
  rutas/                      Endpoints (auth, juego, aulas, actividades, tutor, escaner, diagnostico, habitacion…)
backend/tests/                Pruebas (pytest)
backend/evaluacion/           Evaluación pedagógica del tutor con juez de IA
frontend/src/
  api.js, ruta.js             Llamadas al backend y router por hash
  estado/store.jsx            Sesión y estado (el servidor es la fuente de verdad)
  pantallas/                  Inicio, Mapa, Reto, Escaner, EscanerTarea, MiAula, Habitacion, Perfil,
                              ExamenDiagnostico, ExamenMundo, Aulas, ActividadesAula, DiagnosticoProfe…
  componentes/                Mix (Ajolote), mundos (Canal, CDMX, FES, Nevado, Tolantongo), DibujoTutor…
  logica/                     Operaciones (espejo de operaciones.py), imagen, juego
  habitacion/                 Acuario de Mix
docs/
  ficha-tecnica.md            Ficha técnica de la entrega
  material-de-estudio/        Temas SEP 2024 por grado y fuentes (texto propio)
Dockerfile                    Construye el frontend y lo sirve con FastAPI (deploy en Foundathyon)
```

**Tareas frecuentes:**

- **Cambiar cómo se comporta Mix:** edita `backend/app/agente.md`.
- **Agregar un endpoint:** crea la función en `backend/app/rutas/`, valida la entrada en `esquemas.py`, agrega su llamada en `frontend/src/api.js` y escribe una prueba en `backend/tests/`.
- **Evaluar al tutor:** `cd backend && uv run python -m evaluacion.evaluar` (con `--juez` agrega la calificación de un juez de IA).
- **Ver y probar la API sin frontend:** http://localhost:8000/docs (solo en desarrollo).

---

## 10. Reglas que no se rompen (del sistema de diseño)

- **El error nunca es rojo** ni quita vidas, puntos o estrellas. Por eso no hay vidas ni corazones.
- **Sin rankings ni tabla de posiciones.** Las listas del maestro van en orden alfabético.
- **El ajolote es la única mascota.** Sus medidores **solo bajan al jugar**: si la app no se usa, nada baja y nada se rompe.
- **Nunca se muestra la respuesta del mismo reto** en las pistas. Después de 3 pistas viene un ejemplo con otros números.
- **Apodos, nunca nombres completos.** Colores solo con los tokens de `tokens.css`. Español de México, sin emojis en la interfaz.

---

## 11. Pendiente

- [ ] Revisión pedagógica del contenido por una maestra o un maestro (hoy es borrador).
- [ ] Probar la lectura con más fotos reales de cuaderno.
- [ ] Mundos de 6.º de primaria y de secundaria.
- [ ] Piloto en una escuela para medir el avance con el diagnóstico de entrada.
- [ ] Aviso de privacidad y consentimiento de madres, padres o tutores.

---

## Licencia

© 2026 Equipo Sinapsis. **Todos los derechos reservados.** El código es visible para la evaluación del UniconHub Hack 2026, pero no se permite copiarlo, modificarlo ni publicarlo sin nuestro permiso por escrito. Ver [LICENSE](LICENSE).
