# Reel Finder

A phone app (installable web app) for finding movies, shows and anime: moods, occasions, languages, where to watch, trailers, your own ratings, watchlist and rewatch list.

Data comes from TMDB (free API key, entered in the app). Your key and lists are stored only on your device.

## Deploy
Cloudflare Pages, connected to this repo. No build step: build command empty, output directory `/`.

This product uses the TMDB API but is not endorsed or certified by TMDB.

## Automatic deploys
Cloudflare Pages is connected to this repo: every push to `main` goes live automatically.
