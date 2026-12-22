# Abhilash R · Portfolio

Open `Portfolio.html` in a browser for the standalone single-file version. The page embeds the React app, prerendered HTML, styles, vector artwork, WebP graphics, and local Inter font. It starts with a saved snapshot of curated projects and can refresh from GitHub without a server.

## Run the full app

In this folder, run `npm start` and visit [localhost:5173](http://localhost:5173). Stop the process with Ctrl+C. The local server serves the frontend (with Brotli/Gzip compression and security headers) and API together. Node.js 22.14 was used to build and test this copy.

For a clean installation use `npm ci`, then `npm run setup`. After editing, `npm run build` creates the production client under `client/dist`, injects prerendered HTML (`scripts/prerender.mjs`), and exports the standalone `Portfolio.html` (`scripts/standalone.mjs`). `npm run dev` runs Vite with an API proxy to the development server on port 5000. Run `npm run lint` and `npm test` after building.

## Content, SEO, and features

- **Projects & profile**: Edit `client/src/constants/projects.js` to update social links, education, languages, skills, case-study architectures, and the curated project snapshot.
- **UI & UX**: Includes a `Ctrl+K` / `⌘K` command palette, live stack/text project filtering, interactive case-study modals with system flow diagrams, a built-in printable Resume/CV view, dark/light themes, and a portfolio guide assistant.
- **SEO & Lighthouse**: Includes Open Graph and Twitter Cards (`client/public/og-cover.png`), Schema.org JSON-LD (`Person`, `ProfilePage`, `WebSite`, `ItemList`), `robots.txt`, `sitemap.xml`, `manifest.webmanifest`, and `llms.txt`. Optionally set `SITE_URL` (for example `https://your-domain.com`) to emit matching canonical tags and absolute sitemap/OG URLs from the Express server.
- **GitHub feed**: Checks public repositories for `Abhilash777gowda` on load and hourly while open, excluding private, empty, disabled, archived, and profile repositories while labeling forks.

## Contact inbox and project guide

Submitted contact messages are stored in the private SQLite inbox (`.private/inbox.sqlite`) with idempotent receipt tracking. To also forward an email copy or enable AI-backed answers in the project guide (`Abhibot`), configure `EMAIL_USER` / `EMAIL_PASS` (Gmail) and `OPENAI_API_KEY` (with optional `OPENAI_MODEL` and `OPENAI_BASE_URL`) before starting the server. Keep secrets out of client files.

The Inter font license is included in `client/public/inter-license.txt` and the standalone `Portfolio.html`.
