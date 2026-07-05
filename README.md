# Creator Founder — Onboarding

Formulario de onboarding estilo Typeform (una pregunta por pantalla) para
nuevos miembros de Creator Founder. Proyecto **independiente** del diagnóstico,
pero con el mismo branding (comparte `styles.css` y `assets/`).

## Estructura
- `index.html` — página de entrada (barra con logo + progreso).
- `onboarding.js` — motor del formulario: 22 preguntas, validación, navegación,
  guardado de borrador y pantalla final con accesos. La lista `QUESTIONS` es la
  única fuente de verdad; `ACCESSES` define los accesos que se revelan al final.
- `styles.css` — sistema de diseño (copiado del diagnóstico) + bloque ONBOARDING.
- `assets/` — logo.

## Levantar en local
```bash
cd creator-founder-onboarding
python3 -m http.server 4322
# abre http://localhost:4322
```
Para compartir un enlace temporal: túnel cloudflared *quick* apuntando a 4322
(la URL cambia en cada reinicio).

## Tipos de pregunta (en `QUESTIONS`)
`text` · una línea — `textarea` · libre larga — `fields` · varios campos en una
pantalla (cada campo admite `required` propio y tipos `text/email/tel/url/number`
o `select` con `options`) — `choice` · opción múltiple (auto-avanza) — `scale` · 1–10.

## Datos
- `cf_onboarding_draft` (localStorage): borrador, se restaura al recargar.
- `cf_onboarding` (localStorage): envíos completados.

> ⚠️ Placeholder: los envíos solo se guardan en el navegador. Falta conectar un
> backend/CRM (webhook, Make/Zapier, Google Sheets…) en la función `submit()`.

## Notas
- P5 (relación) y P6 (facturación) incluyen el caso "todavía no he empezado /
  aún no facturo" para no excluir a operadores ni a quien aún no ha lanzado su
  marca personal.
