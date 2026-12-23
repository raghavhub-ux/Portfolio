# Khush Raghav — Developer Portfolio

A responsive, static portfolio for a computer science student at BML Munjal University seeking software engineering internships. It features full-stack and web projects, technical skills and public GitHub activity.

## Featured projects

| Project | Description | Links |
| --- | --- | --- |
| ReviewPilot AI | AI-assisted code review workspace with snippet and GitHub PR analysis, RAG and review history. | [Demo](https://reviewpilot-ai-sigma.vercel.app/demo/editor) · [Source](https://github.com/raghavhub-ux/-reviewpilot-ai) · [Architecture](https://github.com/raghavhub-ux/-reviewpilot-ai/blob/main/PROJECT_ARCHITECTURE.md) |
| Semester | Study dashboard with syllabus tracking, progress filters and evaluation management. | [Source](https://github.com/raghavhub-ux/SubjectManager_01) |
| Daymark | Daily planner with date navigation, priority sorting and local persistence. | [Source](https://github.com/raghavhub-ux/Todo_task) |
| MindSpace | Journal with account-scoped persistence, mood and habit tracking, and import/export. | [Source](https://github.com/raghavhub-ux/Diary) |

## Local development and verification

The site is plain HTML, CSS and JavaScript. Node.js 22+ is used for the development server, static packaging and browser tests only.

```sh
npm ci
npm run dev
npm run lint
npm test
npm run build
npm run preview
```

The development and preview servers use `http://127.0.0.1:4173`. Stop the development server before running the browser suite. Tests exercise desktop, tablet and mobile viewports with Microsoft Edge, including keyboard navigation, image loading, WCAG accessibility checks and GitHub API failure states. To run with Playwright Chromium, install it with `npx playwright install chromium`, then set `PLAYWRIGHT_CHANNEL=chromium` in the running shell.

## Project structure

- `index.html` contains the original design, page content and responsive styles.
- `portfolio.js` handles the hero pointer interaction and public GitHub summary.
- `github-snapshot.json` is a dated, public GitHub API snapshot used when live requests fail. Event counts describe the returned public events, and language counts describe primary repository languages. No access token is required.
- `khush.webp`, `work.webp`, `reviewpilot.webp` are the optimized original portrait, decorative project artwork and ReviewPilot screenshot.
- `Inter_*.woff2` contains local fonts (see `OFL.txt`).
- `robots.txt` and `sitemap.xml` describe the deployed site.
- `scripts/` packages and serves the static site, and `tests/` provides browser regression tests.

## Deployment

`npm run build` produces `dist/`, which is the static directory for the existing Sites deployment. The GitHub repository and the Sites source repository are separate. Publish the built files through the existing Sites version and deployment workflow and preserve the current audience. The public GitHub repository has no runtime credentials.

[Portfolio](https://khush-raghav-dev.khush-raghav-25cse.chatgpt.site/) · [GitHub](https://github.com/raghavhub-ux)
