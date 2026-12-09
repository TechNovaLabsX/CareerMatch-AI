# CareerMatch AI

## Live site and project report

- [Open the live Vercel website](https://careermatch-ai-mocha.vercel.app/)
- [Download the Word project report](./docs/Project-Documentation.docx?raw=true)

Developed by Mr E HEMANATHAN

Local résumé-to-job keyword comparison with prioritized skills, matching excerpts, a gap checklist, and baseline comparison.

[Open the GitHub Pages preview](https://technovalabsx.github.io/CareerMatch-AI/)

## Modules and functionality

- **Input and matching:** Compare pasted résumé and job text; add extra requirements and normalize matching aliases.
- **Advanced review:** Weight selected skills, inspect excerpts, mark reviewed gaps, and compare against a pinned baseline.
- **Export:** Download an optional local review report.

## Stack and tools

- HTML5 (page structure), CSS3 (responsive design), and vanilla JavaScript (behavior).
- Browser DOM, JavaScript matching rules, in-memory results, and Blob text export.
- GitHub for source control and GitHub Pages for this preview. No package installation or build is needed for the main frontend.

## Source files

| File | Purpose |
| --- | --- |
| `index.html` | Page structure and accessible controls |
| `style.css` | Layout, component styles, and responsive rules |
| `script.js` | Input handling, user interface logic, and feature modules |

## Functions and classes

| Key function | Responsibility |
| --- | --- |
| `norm()` | Normalizes input for term matching. |
| `includesTerm()` | Checks known terms or aliases. |
| `compare()` | Builds covered and missing results. |
| `weightReport()` | Calculates coverage with selected weights. |
| `changes()` | Compares active results against a pinned baseline. |
| `buildAdvanced()` | Renders evidence and gap controls. |

**CSS classes:** `.grid`, `.card`. **JavaScript:** the main app uses functions and browser events, not custom JavaScript classes.

<details>
<summary>Named functions in script.js</summary>

`norm()`, `includesTerm()`, `compare()`, `renderList()`, `weightReport()`, `coverageRows()`, `changes()`, `checkRow()`, `showWeights()`, `showBaseline()`, `buildAdvanced()`

</details>

## Flow diagram

```mermaid
flowchart TD
    A["Paste résumé and job text"] --> B
    B["Normalize terms and compare"] --> C
    C["Review matched evidence and gaps"] --> D
    D["Compare to a baseline"] --> E
    E["Optionally export report"]
```

## Run locally

1. Clone this repository or use **Code → Download ZIP** and extract it.
2. Open the folder in VS Code. Serve it with a local static server (for example, VS Code Live Server or Python's built-in server if Python is installed).
3. Open the local address in a modern browser; no API key is required for the main frontend.

```bash
git clone https://github.com/TechNovaLabsX/CareerMatch-AI.git
cd CareerMatch-AI
python3 -m http.server 8000
```

For the Python command, open `http://localhost:8000`. Python serves the files only; it is not an application backend.

## How to use

1. Load the optional fictional sample or paste a résumé and job description; add optional relevant requirements.
2. Compare skills and review excerpts or gaps. Prioritize important terms and pin a baseline if helpful.
3. Update genuine résumé evidence and rerun the comparison; save a report only if wanted.

## Tests

Run `node --test app.test.js` with a current Node.js version. These tests cover regression logic and simulated DOM events; they do not replace browser testing.

## Scope and data notes

Keyword coverage is not an ATS certification, a hiring score, or an AI judgment. The page does not send the pasted text to an AI service.
