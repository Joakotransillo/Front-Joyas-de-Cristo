# Front-Joyas-de-Cristo
Interfaz web interactiva para el Club de Conquistadores-Joyas de Cristo: seguimiento de clases progresivas, checklist de cuadernillo, catálogo de especialidades y panel de evaluación para consejeros.

## Desarrollo

1. Copiá `.env.example` como `.env` (por defecto apunta al back local en `http://localhost:5000/api`).
2. `npm ci` y `npm run dev`.

## Publicación (Vercel)

El front se publica en Vercel; `vercel.json` ya tiene la configuración (compila con Vite y manda todas las rutas a `index.html`).
La única variable que hace falta es `VITE_API_URL`, con la dirección del back publicado terminada en `/api`.
La guía completa, con el back y la base, está en el repo del back: `DESPLIEGUE.md`.
