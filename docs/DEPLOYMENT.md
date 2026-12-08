# Static deployment

Indic Mind is configured for a static Next.js export. The production build produces `out/`, which can be served by Vercel, Cloudflare Pages, GitHub Pages with suitable routing, S3, Nginx or another static host.

## Vercel

1. Import `Anji-91/indic-mind` from GitHub.
2. Keep the build command as `npm run build`.
3. Keep the output directory as `out`.
4. Do not add AI provider keys, database credentials or Ollama endpoints.
5. After deployment, test `/`, `/explore`, `/library`, `/council`, `/arena`, `/life` and `/reflect` on a phone-sized viewport.

`vercel.json` adds baseline response headers. Review the final hosting headers after the first deployment; static hosting configuration can override or supplement them.

## Portability check

```bash
npm ci
npm run typecheck
npm run build
python scripts/check_static_output.py
```

The build uses Next.js Webpack mode for a more portable static export on constrained Windows workstations. It must not require Ollama, a private source document, a database, an API key or the founder's laptop.
