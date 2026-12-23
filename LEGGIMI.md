# Puntual — sito di strumenti gratuiti (beta)

Preparato il 23/12/2026. Sito statico (HTML, CSS, JavaScript), solo spagnolo latinoamericano.
Idea del cugino di Jose (banco di idee «Micro Apps»): primo prodotto = sito web gratuito con calcolatori e calendario.

- `src/` contiene tutto: pagine (`src/pages/*.html`), grafica (`src/assets/css/site.css`), calcoli (`src/assets/js/calc.js`), festivi (`src/assets/js/holidays.js`).
- `docs/` è il sito pubblicato da GitHub Pages. **Non modificarlo a mano**: si rigenera con `python3 build.py`.

## Come aggiornare
1. Modifica i file in `src/`.
2. `python3 build.py` (rigenera `docs/`).
3. Prove dei calcoli: `/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc -m tests/calc.test.js`
4. Commit + push: GitHub Pages pubblica da solo in 1–2 minuti.

| Cosa | Dove |
|---|---|
| Stipendio minimo, UMA, SBU… | `VALUES` in `src/assets/js/calc.js` |
| Festivi per paese e anno | `HOLIDAYS` in `src/assets/js/holidays.js` (stato: confermato / falta decreto / en evaluación) |
| Data «Revisado el…» | `SITE["updated"]` in `build.py` |
| Comparire su Google | `SITE["index"] = True` in `build.py` (ora è spento: beta privata) |
| Dominio proprio | `SITE["base"] = "/"` e `SITE["url"]` in `build.py`, più file `docs/CNAME` |

Anteprima sul Mac: crea una cartella con un collegamento `puntual` → `docs`, poi `python3 -m http.server 8765` e apri `http://localhost:8765/puntual/`.
