# Portfolio content management

Open [/admin/](https://zeeshan-coder-source.github.io/admin/) to edit profile details, the about section, project cards, service listings and contact details. Use a GitHub fine-grained personal access token for this repository with Contents read and write permission. Enter it only in your dashboard. Disconnect when finished.

Publish saves `content.json` to the main branch through the GitHub Contents API. Every publish has a commit and GitHub Pages deploys it automatically. Concurrent changes are checked against the loaded blob SHA. Export your draft before loading the latest version after a conflict. Restore an earlier version through GitHub history.

## Node backend

The published GitHub Pages dashboard uses GitHub directly as its managed backend. The included Node server provides the same editor with server-side repository credentials. Use Node 22 or later. Set GITHUB_TOKEN and PORTFOLIO_ADMIN_KEY (a random secret of at least 24 characters) in the server environment. Run `node server.mjs` and open http://127.0.0.1:3000/admin/. Enter the admin key there. For external hosting, place it behind HTTPS and set HOST and PORT for the hosting environment. Keep credentials outside the repository.

GET /api/content loads the latest data and revision. PUT /api/content accepts a validated document and revision and publishes a commit. Both endpoints require the admin key in the Authorization bearer header. The public site loads content.json. The fixed portrait and notebook demo are maintained in the source code.
