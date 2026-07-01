# arcsslabs.io PWA

Installable progressive web app with:
- Sign up / sign in
- SQLite database user storage
- JWT authentication
- Dashboard links to Tinkercad, Wokwi, and Google Colab

## 1) Run locally

```bash
cp .env.example .env
npm install
npm run dev
```

Open `http://localhost:3000`.

## 2) Features built

- Mobile/desktop responsive UI
- PWA manifest and service worker
- User account creation and login
- Local database persisted in `data/arcsslabs.db`
- Secure password hashing with bcrypt

## 3) Make it live on your domain `arcsslabs.io`

1. Push this project to GitHub.
2. Create a web service on Render (or Railway/Fly.io) and deploy this repo.
3. Set env vars in hosting:
   - `JWT_SECRET` (strong random value)
   - `PORT` (optional, hosting usually sets this)
   - `DB_PATH` (already provided in `render.yaml`)
4. In your domain DNS provider:
   - Point `arcsslabs.io` (`@`) to the hosting target via A/ALIAS/CNAME as instructed by host.
   - Add `www` CNAME if needed.
5. In hosting dashboard, attach custom domain `arcsslabs.io`.
6. Enable HTTPS (usually automatic by host).

## Important note

Tinkercad, Wokwi, and Google Colab often block embedding in iframes due to security headers.  
This app links users to those platforms after login in new tabs, which is the reliable approach.
