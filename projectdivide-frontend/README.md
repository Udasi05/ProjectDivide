# Project Divide — React Frontend

Modern React + Vite frontend for **Project Divide**, featuring a clean light, strictly flat (no-gradient) UI connected to the Spring Boot backend.

## Development

```bash
npm run dev
```

Runs Vite on `http://localhost:4200` and proxies `/employee`, `/sprint`, and `/tasks` requests to `http://localhost:8080`.

## Production Build

```bash
npm run build
npm run preview
```

Preview serves on `http://localhost:4300`. Override the backend URL if needed with `VITE_API_BASE`.
