# Deploy on Cloudflare Workers

Merging to `main` deploys it: `.github/workflows/deploy.yml` runs the shared `flisk-sh/.github` deploy-worker workflow
(tests, `wrangler deploy` from `services/app/web`, then a check of the live URL). The command below is for a first
deploy or a manual one.

tools.flisk.si is a Cloudflare Worker (`flisk-tools`) running the Hono app in `services/app/web/`. No server, no
database, no keys.

```bash
cd services/app/web && bunx wrangler@4 deploy
```

`wrangler.toml` holds the settings (`PUBLIC_URL`, `TRUST_PROXY`) and attaches the custom domain `tools.flisk.si`;
Cloudflare creates the DNS record, so no record named `tools` may exist beforehand.

## Pages served as files

Workers Free allows 100,000 requests a day for all Workers of the account together. Before every deploy,
`wrangler.toml`'s `[build]` writes the pages that never depend on the query (listings, about, publish, scripts, icons,
crawler files) to `services/app/web/public/`. Cloudflare serves those without running the Worker. Search and filter
pages still run it.

Two rules on the `flisk.si` zone go with this:

- **Redirect rule** `tools http to https`: files skip the Worker, and with it the Worker's own HTTPS redirect.
- **URL rewrite rule** `tools home page to free file`: `/` with an empty query becomes `/home`, the home page as a file.
  `/` itself cannot be a file, because `/?q=docker` is the search. Without the rule the Worker answers `/` as before.

## Check it

```bash
curl -s https://tools.flisk.si/ready
curl -s https://tools.flisk.si/robots.txt
curl -s 'https://tools.flisk.si/api/tools'
```

## Sign-in

Sign-in is **publish.flisk.si** (worker in `flisk-sh/pages`, `services/app/publish`). Add `https://tools.flisk.si` to
`ALLOWED_ORIGINS` in its `wrangler.toml` and redeploy it.

## Search engines

Submit `/sitemap.xml` in Google Search Console and Bing Webmaster Tools.
