# Reel Finder

A phone app (installable web app) for finding movies, shows and anime: moods, occasions, languages, where to watch, trailers, your own ratings, watchlist and rewatch list.

Data comes from TMDB (free API key, entered in the app). Your key and lists are stored only on your device.

## Deploy
Cloudflare Pages, connected to this repo. No build step: build command empty, output directory `/`.

This product uses the TMDB API but is not endorsed or certified by TMDB.

## Automatic deploys
Every push to `main` uploads the app to the existing Cloudflare Pages project through GitHub Actions (`.github/workflows/deploy.yml`).
It needs, in the repo's Settings → Secrets and variables → Actions:
- Secret `CLOUDFLARE_API_TOKEN` (Cloudflare token with the Cloudflare Pages: Edit permission)
- Secret `CLOUDFLARE_ACCOUNT_ID`
- Variable `CF_PAGES_PROJECT` (the Pages project name)
