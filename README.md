# WC26 Sweepstake

A Ceefax / teletext-style **World Cup 2026 sweepstake** draw. Stateless and one-shot:
one person runs the draw, screenshots it, shares it. Refresh = gone. That's the point.

Built with React + Vite, deployed to GitHub Pages.

## Develop

```bash
npm install
npm run dev
```

## Build

```bash
npm run build      # outputs to dist/
npm run preview    # preview the production build
```

## Deploy

Pushing to `main` triggers the GitHub Actions workflow in
[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), which builds and
publishes to GitHub Pages.

Live site: https://loomery.github.io/charley-sweepstake/
