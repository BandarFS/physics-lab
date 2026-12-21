# physics-lab
Bilingual physics lab website | موقع مختبر فيزياء ثنائي اللغة

A free, static, installable (PWA) virtual physics lab in Arabic and English.
Live site: https://bandarfs.github.io/physics-lab/

## Who made it | من صنعه
- **Bandar Fahad S. Alsaleh (بندر بن فهد الصالح)**: idea, design, course content and physics review. A personal, independent project.
- **Programming** was done with the help of Claude (Anthropic), an AI assistant, under Bandar's direction. Every change is reviewed and merged by Bandar, and commits list Claude as co-author.
- **Inspired by** Omar Al-Tamimi (عمر التميمي), a student who built a general physics website with 7 experiments.

أنا صاحب الفكرة والتصميم والمحتوى، وراجعت الفيزياء بنفسي، واستعنت بالذكاء الاصطناعي (Claude) في البرمجة.

## Structure
| Path | What it is |
|------|------------|
| `index.html` | Home page |
| `about.html` | About page (who, why, credits, AI disclosure) |
| `css/site.css` | The one shared stylesheet. Every colour, font and size is a variable in `:root` |
| `js/strings.js` | All site words, Arabic and English |
| `js/i18n.js` | Shared language toggle (ع / EN) and right-to-left layout |
| `js/theme.js`, `js/glass.js` | Display picker: colours (auto, light, dark, jet black) and glass or basic look |
| `js/demo-decay.js` | Decay simulation (nuclear course page) |
| `js/lab/` | Shared lab tools used by every experiment: data table, graph with fit and error bars, uncertainty calculator, report (PDF), Test yourself |
| `lab/tools/` | Workshop page to try the shared lab tools |
| `js/pwa.js`, `sw.js`, `manifest.webmanifest` | Install and offline use. Raise `VERSION` in `sw.js` after any change |
| `fonts/` | IBM Plex Sans Arabic (SIL Open Font License, see `fonts/OFL.txt`) |
| `icons/` | App icons |

Plain HTML, CSS and JavaScript. No build step.
