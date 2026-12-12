# DESARROLLO — Super (Góndola)

> Se carga solo en cada chat (lo importa `CLAUDE.md`). Corto: solo lo vigente. Historial en `CHANGELOG.md`.

## 1. Ficha rápida
| Campo | Valor |
|---|---|
| App | Super (Góndola) — comparador de precios de supermercado |
| Repo | luchorcompartidos/super |
| URL publicada | https://luchorcompartidos.github.io/super/ |
| Tipo | Web + PWA (un solo `index.html` + `sw.js`) |
| Estado | Prototipo |
| Última versión (Release) | v0.11.0 — 2026-12-12 |
| Se conecta con | Google Sheets (Apps Script, opcional; ver `apps-script/LEEME.md`), catálogo SEPA (rama `catalogo`) |
| Dispositivos viejos (Android 5/6) | No aplica (sin APK) |
| Guías del repo home que aplican | ESTANDAR-VERSIONES.md |

## 2. Etapa actual
**Actualización por plataforma (ESTANDAR-VERSIONES.md, etapa 5)** — hecha en v0.11.0: bloque nuevo y `sw.js` con la regla de `plantilla/sw.js`.
- En curso: prueba del usuario.

## 3. Pendientes (en orden: el primero es la próxima tarea)
1. Prueba del usuario de v0.11.0 — listo cuando: con la app abierta (pestaña o instalada) aparece el aviso al salir una Release y al abrirla después carga sola la última.

## 4. Decisiones vigentes
- 2026-12-12 `sw.js`: lo propio (página, manifest, íconos) primero de la red revalidando; copia solo sin conexión. Se registra como `sw.js?v=<app-version>` (cada Release lo reinstala y borra la copia vieja). Tipografías, ZXing y catálogo SEPA en una caché aparte (`gondola-runtime-v1`) que no se borra en cada versión; el catálogo SEPA sigue "primero la copia, actualiza en segundo plano".

## 5. Datos técnicos de esta app
- Archivos principales: `index.html`, `sw.js`, `manifest.webmanifest`, `icons/`, `apps-script/`, `tests/` (lector de tickets).
- Cómo se publica: push a main → GitHub Pages; `release.yml` crea tag y Release; `pruebas.yml` corre `tests/run_tests.py` cuando cambia `index.html`.
- Cómo se prueba: `python3 tests/run_tests.py` y navegador (Playwright con las Releases simuladas).
- Releases: según `ESTANDAR-VERSIONES.md` del repo home (`[major]` / `[minor]` / `[patch]` / `[skip release]` en el commit).
