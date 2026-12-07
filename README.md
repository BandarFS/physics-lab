# physics-lab
Bilingual physics lab website | موقع مختبر فيزياء ثنائي اللغة

A free, static, installable (PWA) virtual physics lab in Arabic and English.
Live site: https://bandarfs.github.io/physics-lab/

## Structure
| Path | What it is |
|------|------------|
| `index.html` | Home page |
| `about.html` | About page (who, why, credits, AI disclosure) |
| `css/site.css` | The one shared stylesheet. Every colour, font and size is a variable in `:root` |
| `js/strings.js` | All site words, Arabic and English |
| `js/i18n.js` | Shared language toggle (ع / EN) and right-to-left layout |
| `js/demo-decay.js` | Home-page decay simulation |
| `js/pwa.js`, `sw.js`, `manifest.webmanifest` | Install and offline use. Raise `VERSION` in `sw.js` after any change |
| `fonts/` | IBM Plex Sans Arabic (SIL Open Font License, see `fonts/OFL.txt`) |
| `icons/` | App icons |

Plain HTML, CSS and JavaScript. No build step.
