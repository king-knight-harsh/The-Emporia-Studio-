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

## Deploy with Cloudflare Pages

1. In **Workers & Pages**, create a Pages project and connect this repository.
2. Select **main** as the production branch. Leave the build command blank and use the repository root (`.`) for the build output directory.
3. Open the assigned Pages address to check the site. In **Custom domains**, add `web.theemporiashop.com`.
4. Before submitting the sitemap, match each portfolio page’s canonical URL, Open Graph URL, structured data URL and sitemap entry to the URL Cloudflare serves. Pages redirects `/atlantic-outdoor.html` and `/emporia-shop.html` to extensionless paths.

For a Direct Upload project, upload the contents of the repository with `index.html` at the top level. See the [Cloudflare Pages documentation](https://developers.cloudflare.com/pages/).
