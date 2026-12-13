import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';

const output = new URL('./dist/', import.meta.url);
const source = new URL('./', import.meta.url);
const origin = 'https://web.theemporiashop.com';
const sections = {
  work: ['Our Work', 'Explore websites built by Emporia Web Studio, including Atlantic Outdoor Development and Apex Bourse.'],
  process: ['Our Process', 'See how Emporia Web Studio plans, builds and launches websites for local businesses.'],
  pricing: ['Website Pricing', 'The $400 CAD setup fee covers your website, first year of domain registration and Google Business Profile setup. Hosting and maintenance cost $15 CAD a month.'],
  faq: ['Frequently Asked Questions', 'Answers about website pricing, domains and Google Business Profile setup.'],
  contact: ['Request a Quote', 'Tell Emporia Web Studio about your business and request a website quote.']
};

await mkdir(output, { recursive: true });
for (const name of ['index.html', 'atlantic-outdoor.html', 'apex-bourse.html', 'favicon.ico', 'robots.txt', 'site.webmanifest', 'assets']) {
  await cp(new URL(name, source), new URL(name, output), { recursive: name === 'assets' });
}

const homepage = await readFile(new URL('index.html', source), 'utf8');
const mainStart = homepage.indexOf('<main>');
const footerStart = homepage.indexOf('<footer');
for (const [route, [label, description]] of Object.entries(sections)) {
  const section = homepage.match(new RegExp('<section\\b[^>]*id="' + route + '"[^>]*>[\\s\\S]*?</section>'))?.[0];
  if (!section) throw new Error('Homepage section missing: ' + route);
  const title = label + ' | Emporia Web Studio';
  const header = homepage.slice(0, mainStart)
    .replace(/<title>.*?<\/title>/, '<title>' + title + '</title>')
    .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]+/, '$1' + description)
    .replace(/(<meta property="og:description" content=")[^"]+/, '$1' + description)
    .replace(/(<meta property="og:title" content=")[^"]+/, '$1' + title)
    .replace(/(<link rel="canonical" href="|<meta property="og:url" content=")[^"]+/g, '$1' + origin + '/' + route)
    .replace(/<script type="application\/ld\+json">.*?<\/script>\n/, '');
  const content = section.replace(/<h2>([\s\S]*?)<\/h2>/, '<h1>$1</h1>');
  await writeFile(new URL(route + '.html', output), header + '<main class="section-page">\n' + content + '\n</main>\n' + homepage.slice(footerStart));
}

await cp(new URL('sitemap.xml', source), new URL('sitemap.xml', output));
await writeFile(new URL('_redirects', output), '/emporia-shop /apex-bourse 301\n/emporia-shop.html /apex-bourse 301\n');
