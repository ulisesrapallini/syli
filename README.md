# WebApp de Examen con Auditoría de Foco

Aplicación fullstack para evaluación en entornos institucionales. **No bloquea el sistema operativo**; detecta y audita eventos de foco/pestaña/fullscreen y aplica reglas de invalidación configurables.

> ⚠️ Para bloqueo fuerte real del equipo se requiere kiosk mode, Safe Exam Browser o una app nativa.

## Stack

- Frontend: React + TypeScript + Vite
- Backend: ASP.NET Core 8 Web API
- DB: SQLite + Entity Framework Core

## Estructura

- `client/`: app React
- `server/`: API .NET 8
- `docker-compose.yml`: ejecución opcional con contenedores

## Reglas configurables

En `server/appsettings.json` (`ExamSettings`):

- `DurationMinutes`
- `MaxInfractions`
- `InvalidateOnFirstBlur`
- `AllowCopyPaste`
- `AutoSaveIntervalSeconds`
- `ValidExamToken`

## Features implementadas

- Login de examen con nombre, identificador y token.
- Instrucciones previas + intento de fullscreen al iniciar.
- Examen con timer, navegación por preguntas, autosave con debounce y finalización manual/automática.
- Auditoría de `visibilitychange`, `blur`, `focus`, `fullscreenchange`, `beforeunload`, `copy`, `paste`, y atajos (`F12`, `Ctrl+C`, `Ctrl+V`, `Ctrl+Shift+I`, `Ctrl+U`).
- Registro de eventos de auditoría en backend con timestamp y tipo.
- Invalidación automática por exceso de infracciones o por primer blur (según config).
- Panel admin: lista sesiones, detalle de respuestas y eventos, exportación JSON de auditoría.
- Indicador visual de estado de conexión frontend-backend (online/offline del navegador).

## Ejecutar en desarrollo

### Backend

```bash
cd server
dotnet restore
dotnet run
```

API en `http://localhost:5000`.

### Frontend

```bash
cd client
npm install
npm run dev
```

Frontend en `http://localhost:5173` (usa `VITE_API_URL`, default `http://localhost:5000/api`).

## Endpoints principales

- `POST /api/exam/start`
- `GET /api/exam/{sessionId}`
- `POST /api/exam/{sessionId}/answer`
- `POST /api/exam/{sessionId}/autosave`
- `POST /api/exam/{sessionId}/audit-event`
- `POST /api/exam/{sessionId}/finish`
- `POST /api/exam/{sessionId}/invalidate`
- `GET /api/admin/sessions`
- `GET /api/admin/sessions/{sessionId}`

## Docker (opcional)

```bash
docker compose up --build
```

## Notas de seguridad

Esta solución implementa **detección y auditoría web**. En navegadores estándar no es posible garantizar control total del sistema operativo.
