# Emporia Web Studio

Emporia Web Studio is a division of The Emporia Shop. This static website introduces our web design and Google Business Profile setup services in St. John’s, Newfoundland and Labrador. The portfolio features Atlantic Outdoor Development and The Emporia Shop.

## Project layout

| File or folder | Purpose |
| --- | --- |
| `index.html` | Homepage, portfolio, pricing, FAQ and inquiry form |
| `atlantic-outdoor.html` and `emporia-shop.html` | Project pages |
| `assets/css/` and `assets/js/` | Shared styles and browser interactions |
| `assets/images/` | Responsive artwork, screenshots and social preview images |
| `assets/icons/` and `assets/fonts/` | Brand icons, web fonts and font licenses |
| `sitemap.xml`, `robots.txt` and `site.webmanifest` | Search discovery and browser metadata |

## Preview locally

The site needs no build or package installation. With Python 3 installed, start a local server from the repository root.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open [the local preview](http://127.0.0.1:8000/) and test the homepage and project pages. The inquiry form opens a draft in the visitor’s email app addressed to support@theemporiashop.com.

## Deploy with Cloudflare Workers

Connect this repository to the `the-emporia-studio` Worker, use `main` as the production branch and set the root directory to `/`.

Use this build command to stage the public files.

```sh
mkdir -p dist && cp index.html atlantic-outdoor.html emporia-shop.html favicon.ico robots.txt sitemap.xml site.webmanifest dist/ && cp -r assets dist/
```

Set the deploy command to `npx wrangler deploy`. The checked-in Wrangler configuration defines the Worker name, the compatibility date and the asset directory.

After deployment, add `web.theemporiashop.com` under **Settings → Domains & Routes → Add → Custom Domain**. The portfolio pages use extensionless canonical URLs in the sitemap.
