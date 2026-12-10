# Portfolio dashboard

The Node dashboard at the deployed service's `/admin/` uses an owner password. A same-site HTTP-only session cookie remembers the login for 14 days. Sign out from the editor on a shared device.

## Deploy on Render

Use the repository's render.yaml blueprint. Set GITHUB_TOKEN once in Render with Contents read and write on this portfolio repository. Render generates PORTFOLIO_ADMIN_KEY, the owner password. Find it in the service's Environment settings or replace it with your own unique password of at least 24 characters. Keep both settings private. Rotate the owner password to invalidate existing sessions.

Once deployed, open the service URL followed by /admin/. The editor saves projects, services, profile and contact changes to content.json in the main branch. GitHub Pages deploys the public portfolio after each save. The existing Pages editor uses a repository access token when accessed directly.

## Run locally

Use Node 22 or later with GITHUB_TOKEN and PORTFOLIO_ADMIN_KEY set in the environment. Run `node server.mjs` and open http://127.0.0.1:3000/admin/. For external hosting use HTTPS, NODE_ENV=production and HOST=0.0.0.0.

GET /healthz reports service availability. POST /api/session signs in or signs out. GET /api/session checks the session. Authenticated GET and PUT requests to /api/content read and publish content with revision checks. The repository credential is used only by the Node server.
