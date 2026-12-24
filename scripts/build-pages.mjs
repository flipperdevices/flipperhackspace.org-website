import { build } from 'astro';
import sitemap from '@astrojs/sitemap';
import { writeFile, readdir, readFile, rm } from 'node:fs/promises';
import assert from 'node:assert/strict';

const domain = await readFile('CNAME', 'utf8').then(text => text.trim()).catch(error => {
  if (error.code !== 'ENOENT') throw error;
  return '';
});
const fallback = domain ? 'https://' + domain : 'https://flipperdevices.github.io/flipperhackspace.org-website/';
const url = new URL(process.env.PAGES_URL || fallback);
url.pathname = url.pathname.replace(/\/?$/, '/');

// Pages serves docs/ straight from main, so the built HTML is committed.
// Start clean so files from an earlier build never linger.
await rm(new URL('../docs/', import.meta.url), { recursive: true, force: true });

// Only the two public entry points are part of this build. GitHub Pages
// cannot enforce the Netlify Basic Auth rule that protects /hq/.
await build({
  configFile: false,
  site: url.origin,
  base: url.pathname,
  srcDir: './github-pages',
  outDir: './docs',
  // Readable output: people can open and diff the HTML, CSS and JS in docs/.
  compressHTML: false,
  vite: { build: { minify: false, cssMinify: false } },
  output: 'static',
  build: { format: 'directory' },
  integrations: [sitemap({ filter: page => page === url.href })],
});

const dir = new URL('../docs/', import.meta.url);
const asset = name => new URL(name, dir);
await writeFile(asset('robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${url}sitemap-index.xml\n`);
await writeFile(asset('.nojekyll'), '');
if (domain === url.hostname) await writeFile(asset('CNAME'), domain + '\n');

// Fail before upload if a private route or host-specific config leaks in.
const files = (await readdir(dir, { recursive: true })).map(f => f.replaceAll('\\', '/'));
assert.deepEqual(files.filter(f => f.endsWith('.html')).sort(), ['index.html', 'welcome/index.html']);
assert(!files.some(f => /(^|\/)(hq|_headers|_redirects|\.env)(\/|$)/.test(f)));
for (const page of ['index.html', 'welcome/index.html']) {
  const html = await readFile(asset(page), 'utf8');
  const canonical = new URL(page.replace(/index\.html$/, ''), url);
  assert(html.includes(`rel="canonical" href="${canonical}"`), `Incorrect canonical URL for ${page}`);
  const paths = Array.from(html.matchAll(/(?:src|href|poster)="(\/[^"]*)"/g), m => m[1]);
  for (const [, set] of html.matchAll(/srcset="([^"]+)"/g)) {
    paths.push(...set.split(',').map(item => item.trim().split(' ')[0]));
  }
  for (const path of paths) {
    assert(path.startsWith(url.pathname), `Asset outside the Pages base: ${path}`);
    if (!path.endsWith('/')) assert(files.includes(path.slice(url.pathname.length)), `Missing ${path}`);
  }
}
