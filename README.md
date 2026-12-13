# Emporia Web Studio

Emporia Web Studio is a division of The Emporia Shop. This static website introduces our web design and Google Business Profile setup services in St. John’s, Newfoundland and Labrador. The portfolio features Atlantic Outdoor Development and Apex Bourse.

## Project layout

| File or folder | Purpose |
| --- | --- |
| `index.html` | Homepage, portfolio, pricing, FAQ and inquiry form |
| `atlantic-outdoor.html` and `apex-bourse.html` | Project pages |
| `assets/css/` and `assets/js/` | Shared styles and browser interactions |
| `assets/images/` | Responsive artwork, screenshots and social preview images |
| `assets/icons/` and `assets/fonts/` | Brand icons, web fonts and font licenses |
| `sitemap.xml`, `robots.txt` and `site.webmanifest` | Search discovery and browser metadata |

## Preview locally

With Node.js installed, preview the site using the same routes that Cloudflare serves.

```sh
npx wrangler dev
```

Open [the local preview](http://localhost:8787/). The contact form creates a draft in the visitor’s email app with their email address and phone number.

## Deploy with Cloudflare Workers

Connect this repository to the `the-emporia-studio` Worker, use `main` as the production branch and set the root directory to `/`.

Leave the dashboard build command blank and set the deploy command to `npx wrangler deploy`. Wrangler runs `node build.mjs` to stage the public files and generate the section pages in `dist/`. Existing Worker builds using the previous copy command can still deploy.

After deployment, add `web.theemporiashop.com` under **Settings → Domains & Routes → Add → Custom Domain**. The portfolio pages use extensionless canonical URLs in the sitemap.
