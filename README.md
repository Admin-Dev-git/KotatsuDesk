# KotatsuDesk

**Kotatsu-style manga reader for your browser**, powered by [Suwayomi Server](https://github.com/Suwayomi/Suwayomi-Server) and **Tachiyomi extensions**.

Read manga from your VPS with a UI inspired by Kotatsu (History, Favorites, Explore, Feed, More) while using the same extension ecosystem as Mihon/Tachiyomi. Includes **private login** so only you can access your server.

## What this project is

| Layer | Technology | Role |
|-------|------------|------|
| Backend | Suwayomi Server (Docker) | Runs Tachiyomi extensions, fetches manga, stores library |
| Frontend | KotatsuDesk (this repo) | Kotatsu-like Material You web UI |
| Auth | Suwayomi `ui_login` (JWT) | Username/password — only you can sign in |

This is **not** a copy of the Kotatsu Android app source code. It is a **new web frontend** that recreates Kotatsu's layout and feel, legally built on open-source components (Suwayomi, React, MUI).

## Quick start (VPS or local)

### 1. Configure credentials

```bash
cp .env.example .env
```

Edit `.env` and set **strong** values:

```env
AUTH_USERNAME=your_username
AUTH_PASSWORD=your_long_random_password
```

### 2. Build and deploy the web UI

```bash
./scripts/deploy.sh
```

This builds `kotatsu-desk/` and copies the result to `data/webUI/` for Suwayomi to serve.

### 3. Start the server

```bash
docker compose up -d
```

Open **http://YOUR_SERVER_IP:4567** and sign in with your credentials.

### 4. Install Tachiyomi extensions

1. Set `EXTENSION_REPOS` in `.env` to a valid extension index URL (see [Suwayomi wiki](https://github.com/Suwayomi/Suwayomi-Server/wiki/Getting-Extensions)).
2. Restart: `docker compose up -d`
3. In the app, go to **More → Tachiyomi Extensions** and install sources.
4. Use **Explore** to browse and search, then add manga to **Favorites**.

## App sections (Kotatsu-style)

- **History** — recently read chapters
- **Favorites** — your library grid with unread badges + Continue button
- **Explore** — browse installed Tachiyomi sources and search
- **Feed** — new chapters for library manga
- **More** — dark theme, extensions, sign out

**Reader** supports LTR, RTL, vertical, and webtoon modes with tap zones and keyboard navigation.

## Security (private use only)

1. **Always change** default username/password in `.env`.
2. Use **HTTPS** on a public VPS (uncomment the `nginx` service in `docker-compose.yml` and add TLS certs).
3. Optionally restrict port `4567` with a firewall so only your IP can connect.
4. Auth mode `ui_login` uses JWT tokens; sessions expire based on `JWT_TOKEN_EXPIRY`.

## Development

Run the UI locally against a Suwayomi instance:

```bash
cd kotatsu-desk
npm install
npm run dev
```

Vite proxies `/api` to `http://localhost:4567`. Start Suwayomi separately or via Docker.

## Project structure

```
├── kotatsu-desk/          # React web UI (Kotatsu-inspired)
├── docker-compose.yml     # Suwayomi + FlareSolverr
├── scripts/deploy.sh      # Build UI → data/webUI
├── data/
│   ├── server/            # Suwayomi data (library, extensions)
│   └── webUI/             # Built frontend served by Suwayomi
└── nginx/                 # Optional HTTPS reverse proxy
```

## Updating

```bash
git pull
./scripts/deploy.sh
docker compose pull
docker compose up -d
```

## Troubleshooting

| Problem | Fix |
|---------|-----|
| Blank page after deploy | Run `./scripts/deploy.sh` again; ensure `data/webUI/index.html` exists |
| No sources in Explore | Set `EXTENSION_REPOS` in `.env`, restart Docker, install extensions in More |
| Cloudflare sources fail | Set `FLARESOLVERR_ENABLED=true` in `.env` |
| Login fails | Check `AUTH_USERNAME` / `AUTH_PASSWORD` match `.env`; restart container |

## Licenses

- KotatsuDesk frontend: see [LICENSE](LICENSE)
- Suwayomi Server: MPL 2.0
- Tachiyomi extensions: per-extension licenses

Kotatsu is a separate project by KotatsuApp; this project is inspired by its UX, not a fork of its codebase.
