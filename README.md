# Atlas Math — Make school fun again.

Free homework helper PWA. The AI runs on the student's phone (WebLLM), so there are no server costs.

## Updating the live app
This folder is a Git repository connected to the host. **Every change pushed to the `main` branch goes live automatically** — no manual redeploy. Phones that installed the app get the new version the next time they open it.

- `index.html` – the app (design, subjects, prompts, math checker)
- `worker.js` – runs the AI in the background
- `sw.js` – makes it installable/offline. If you ever change the list of files in `SHELL`, bump `CACHE` (e.g. `atlas-shell-v2`).
- `manifest.webmanifest`, `icons/` – app name and home-screen icon
