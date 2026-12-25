# Khan Copier Solutions website

The store and admin dashboard: React 19, Vite and Tailwind CSS. The API is in a separate repository.

## Run it on a computer

Needs Node.js 22.12 or newer. Start the backend first, then:

1. `npm install`
2. `npm run dev`
3. Open http://localhost:5173. The admin dashboard is at `/admin`.

## Deploy on Netlify

Deploy the backend first.

1. In Netlify, choose **Add new site → Import an existing project** and pick this repository. The build settings come from `netlify.toml`.
2. Add the environment variable `BACKEND_URL` with the address of the backend site, such as `https://your-backend.netlify.app`, then deploy.
3. In the backend's Netlify settings, set `CLIENT_ORIGIN` to the address of this site and deploy it again.

Netlify forwards `/api` and `/uploads` to the backend, so sign-in works without third-party cookies. Both sites should be in the same Netlify account.

If you change `BACKEND_URL`, deploy again: it is read during the build.
