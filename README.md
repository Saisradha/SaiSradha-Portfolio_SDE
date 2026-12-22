# SaiSradha OS 2.0

SaiSradha Chennuri’s interactive engineering portfolio. Explore seven case studies, run four browser demos, or switch to a one-page recruiter overview.

[View the portfolio](https://saisradha.vercel.app/) · [Recruiter Mode](https://saisradha.vercel.app/?mode=recruiter) · [GitHub](https://github.com/Saisradha) · [LinkedIn](https://linkedin.com/in/saisradha)

![SaiSradha Chennuri, Software Engineer](assets/images/share.jpg)

## Run locally

Use Node.js 22 or newer. The website and its build use browser APIs and Node’s standard library. The npm dependencies support development tests.

```sh
npm ci
npm run dev
```

Open [localhost on port 4173](http://127.0.0.1:4173/). Set `PORT` to use another port. The project uses ES modules, so serve it over HTTP.

| Command | Purpose |
| --- | --- |
| `npm run render` | Regenerate the checked-in HTML, favicon, sitemap and robots file |
| `npm start` | Serve the source tree using the local HTTP server |
| `npm run build` | Regenerate the site and export the static files to `dist/` |
| `node tools/serve.js --dist` | Preview the same assets and security policy used for deployment |
| `npm test` | Test project metadata, links, local answers, search, GitHub projections and demo logic |
| `npm run test:browser` | Build and run the full interaction, layout, fallback and accessibility suite in installed Chrome |
| `npm run test:compatibility` | Run the portable browser checks at 32 viewport sizes |

The Playwright tests open a temporary loopback server and close it after the run. They intercept GitHub calls with isolated test fixtures, verify clipboard text in memory and leave mail and phone handlers unopened. For Firefox and WebKit, install their Playwright binaries with `npx playwright-core install firefox webkit` and set `TEST_ENGINE` to `firefox` or `webkit` before running `npm run test:compatibility`. Chrome is the default. Set `CHROME_CHANNEL=msedge` to use installed Microsoft Edge.

## Explore

| Action | How to use it |
| --- | --- |
| Search | Press Ctrl K or ⌘ K. Type a project, technology, section or action. Use ↑ and ↓ to select, Enter to open and Escape to close. |
| Dock | Use ←, →, Home and End when a dock item has focus. The compact menu includes all sections and tools. |
| Glass sculpture | Drag, tap, use the arrow keys or press Home to reset its orientation. The WebGL scene has dark and light WebP fallbacks. |
| Case studies | Select a project, enlarge its preview, swipe or use ← and → to change images. The link button copies the current project or demo URL. |
| JARVIS | Ask about a project, study programme, skill or contact method. The local keyword guide uses the same public data as the website. |
| Terminal | Type `help`, complete a command with Tab and recall commands with ↑ and ↓. Only predefined portfolio actions run. |
| Recruiter Mode | Open `?mode=recruiter` for a compact overview. Print it or copy its URL. |
| Motion | Use the footer or command palette. The OS setting for reduced motion takes priority. Press Escape or use Skip Intro during the opening animation. |

The original Matrix shortcut and Konami sequence are still available.

### Verify the 3D opening and project chapters

For a focused check that does not run the entire browser suite, build the portfolio and run the flight tests:

```sh
npm run build
node tests/browser.mjs flight
```

Use `CHROME_EXECUTABLE` to point the harness at a Chromium-compatible executable if Chrome is not installed. The test covers the opening portrait, chapter navigation, alternating desktop layouts, stacked mobile layouts, reduced motion and the still-image fallback when WebGL is unavailable. The fallback should update the selected chapter even if its artwork has not finished loading; a late image must not replace a newer chapter. No real GitHub requests or external contact actions are performed by this test.

## Projects

| Case study | Public source | Interactive preview |
| --- | --- | --- |
| [AutoGenesis](https://saisradha.vercel.app/#project/autogenesis) | In development, no public repository | [Illustrative agent workflow](https://saisradha.vercel.app/#project/autogenesis/demo) |
| [AssessFlow](https://saisradha.vercel.app/#project/assessflow) | [Repository](https://github.com/Saisradha/AssessFlow) · [Live site](https://assessflow-eight.vercel.app/) | [Mini assessment](https://saisradha.vercel.app/#project/assessflow/demo) |
| [AgriSense AI](https://saisradha.vercel.app/#project/agrisense) | [Repository](https://github.com/Saisradha/AgriSense) | [Irrigation simulation](https://saisradha.vercel.app/#project/agrisense/demo) |
| [TrailTab](https://saisradha.vercel.app/#project/trailtab) | [Standalone](https://github.com/Saisradha/TrailTab) · [Team edition](https://github.com/Archer7788/trial-tab) | [Expense split](https://saisradha.vercel.app/#project/trailtab/demo) |
| [APKSecure](https://saisradha.vercel.app/#project/apksecure) | [Repository](https://github.com/Saisradha/APKSecure) | Permission analysis interface |
| [BugBridge](https://saisradha.vercel.app/#project/bugbridge) | [Repository](https://github.com/Saisradha/BugBridge) | Web reporting form |
| [CleanOS](https://saisradha.vercel.app/#project/cleanos) | [Repository](https://github.com/Saisradha/CleanOS) | webOS launcher interface |

All four demos use local inputs or sample data. The agent workflow illustrates responsibilities. Irrigation uses a threshold rule, the ledger reconciles integer paise, and the assessment scores three questions. No demo runs a model, activates a pump, moves money or submits a real exam.

## Update content

| File | What to edit |
| --- | --- |
| `data/profile.js` | Name, roles, biography, contact links, location, current build, canonical URL and resume path |
| `data/projects.js` | Project order, filters, summaries, contributions, architecture, stack, media and public URLs |
| `data/skills.js` | Technology names, groups and details. Matching project stack entries generate links automatically. |
| `data/experience.js` | Education, roles, leadership, courses, events and optional certificate images |
| `data/brand.js` | Shared SC monogram |
| `templates/` | Public sections and recruiter overview |
| `scripts/` | Navigation, animation, WebGL, project views, demos, assistant, search and terminal |
| `styles/` | Design tokens, layout, controls, motion, responsive rules and print styles |

Run `npm run render` after content or template changes. Commit the generated files with the source changes. Keep media paths relative to the site root.

To publish a resume, put the approved PDF in `assets/resume/` and set `profile.resume` to its relative path. Until then **Request Resume** opens a prefilled email draft. The email and phone actions use the visitor’s own apps. Certificate entries with no `asset` show factual summaries. To add a scan, supply its public image path in the corresponding credential.

## Privacy and data sources

- JARVIS matches questions in `scripts/knowledge.js`. Chat and terminal history stay in the current page. A future server-side provider can implement the same `{ text, cards }` return type and keep its credentials on the server.
- Theme, motion and recent commands use local storage. The introductory animation uses session storage. Both are optional.
- The hero starts from a responsive WebP image. Once the intro clears on desktop, a dedicated worker renders WebGL2 on an OffscreenCanvas where supported. If workers are unavailable, the page can render the same scene directly. If WebGL is unavailable, the image remains visible. Touch devices wait for input before starting the renderer.
- GitHub activity loads on approach to its section. The site requests up to 100 owned public repositories and 100 recent public events. It filters events against the public repository list and stores only display fields. A 30-minute cache and a 24-hour fallback limit API traffic. The chart counts events on active days. Language counts use the primary language of non-fork repositories.
- The hero is an original procedural WebGL2 scene. WebP stills are rendered from the same geometry. The portrait comes from [SaiSradha’s creative portfolio](https://github.com/Saisradha/Sradha_Portfolio). The AutoGenesis cover is a labelled conceptual illustration. AssessFlow images show its public site. Other images are captured from project interfaces rendered locally, including Android layouts, sample trip data and isolated web components. Captions identify the context.
- Fonts are Geist, Space Grotesk and JetBrains Mono. The SVG sprite uses Lucide, Simple Icons and custom marks. The map uses Natural Earth land data via world-atlas. See [asset licences](assets/licenses/).

## Deploy

The connected Vercel project uses the repository’s `main` branch for production. `vercel.json` sets the build command to `npm run build`, the output directory to `dist` and the response headers. No API token or environment variable is required for the site.

For another static host, set `profile.origin` to its public HTTPS URL with a trailing slash. Run `npm run build`, then publish the contents of `dist/`. Serve JavaScript with the correct MIME type. Project links use URL fragments and recruiter links use a query string, so the web server only needs to serve the root HTML document and static assets. Check the canonical URL, sharing image, sitemap and robots file after changing domains.
