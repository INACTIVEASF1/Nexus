# Nexus

Run: `npm install` then `npm start` (port 8080, or `PORT`).

- Put your game folders in `public/Games/`. Paths are listed in `public/data/games.json`; folder names are case-sensitive on Linux hosts.
- The proxy is Ultraviolet (`public/uv/`, its own license applies) with a Bare server from `@tomphttp/bare-server-node`. It needs a real Node host. StackBlitz's preview can't make outbound requests, so only the site and games work there.
