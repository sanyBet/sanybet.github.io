// Verifies the built site: every project is present without JavaScript, the CSP is strict,
// and nothing loads from a third-party origin except the one allowed RPC endpoint.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const DIST_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const ALLOWED_ORIGIN = 'https://ethereum-rpc.publicnode.com';
const MAX_SITE_BYTES = 1500 * 1024;
const failures = [];
const expect = (condition, message) => { if (!condition) failures.push(message); };

const html = readFileSync(join(DIST_DIR, 'index.html'), 'utf8');
const sandbox = { window: {} };
vm.runInNewContext(readFileSync(join(DIST_DIR, 'assets', 'data.js'), 'utf8'), sandbox);
const profile = sandbox.window.PROFILE;
const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = (value) => String(value).replace(/[&<>"']/g, (char) => HTML_ESCAPES[char]);

// normal path: static content is complete
profile.projects.forEach((project) => {
  expect(html.includes(`id="${project.slug}"`), `static fallback is missing project ${project.slug}`);
  expect(/^0x[0-9a-f]{64}$/.test(project.hash), `project ${project.slug} has a malformed hash`);
  expect(profile.groups.some((group) => group.id === project.group), `project ${project.slug} has unknown group ${project.group}`);
});
expect(html.includes(profile.ens), `index.html does not mention ${profile.ens}`);
// every section of the fallback, not only the project list
profile.links.forEach((link) => expect(html.includes(`>${esc(link.value)}</a>`), `static fallback is missing contact record ${link.key}`));
profile.tags.forEach((tag) => expect(html.includes(`<li>${esc(tag)}</li>`), `static fallback is missing tag ${tag}`));
profile.focus.forEach((item) => expect(html.includes(esc(item)), `static fallback is missing focus item ${item}`));
profile.toolkit.forEach((row) => expect(html.includes(esc(row.items.join(', '))), `static fallback is missing toolkit area ${row.area}`));
profile.background.forEach((entry) => expect(html.includes(esc(entry.what)), `static fallback is missing background entry ${entry.what}`));
profile.projects.forEach((project) => (project.shots || []).forEach((shot) =>
  expect(existsSync(join(DIST_DIR, shot.src)), `project ${project.slug} references missing image ${shot.src}`)));
profile.projects.forEach((project) => expect([1, 2, 3].includes(project.tier), `project ${project.slug} has no valid tier`));
profile.projects.forEach((project, index) => {
  expect(/^\d{4}-\d{2}$/.test(project.since), `project ${project.slug} has no valid since month`);
  expect(index === 0 || profile.projects[index - 1].since >= project.since, `project ${project.slug} is out of date order`);
});
// the status bar opens the first file of each group, so an empty group breaks boot
profile.groups.forEach((group) => expect(profile.projects.some((project) => project.group === group.id), `group ${group.id} has no project`));
expect(!html.includes('<!--STATIC-->'), 'static marker was not replaced');

// security: strict CSP, no inline code, escaped content
const csp = (html.match(/Content-Security-Policy" content="([^"]+)"/) || [])[1] || '';
expect(csp.includes("script-src 'self'") && csp.includes("style-src 'self'"), 'CSP must restrict scripts and styles to self');
expect(!csp.includes('unsafe-inline') && !csp.includes('unsafe-eval'), 'CSP must not allow unsafe-inline or unsafe-eval');
// the poller is blocked unless connect-src names exactly the origin it calls
const directives = Object.fromEntries(csp.split(';').map((part) => part.trim().split(/\s+/)).map(([name, ...values]) => [name, values]));
const rpcUrl = (readFileSync(join(DIST_DIR, 'assets', 'data.js'), 'utf8').match(/RPC_URL = '([^']+)'/) || [])[1];
expect(Boolean(rpcUrl), 'data.js does not define RPC_URL');
if (rpcUrl) {
  expect(new URL(rpcUrl).origin === ALLOWED_ORIGIN, `data.js polls ${rpcUrl}, expected origin ${ALLOWED_ORIGIN}`);
  expect((directives['connect-src'] || []).join(' ') === new URL(rpcUrl).origin, `CSP connect-src must be exactly ${new URL(rpcUrl).origin}`);
}
expect((directives['default-src'] || []).join(' ') === "'none'", "CSP default-src must be 'none'");
// every local resource the page references must exist
[...html.matchAll(/<(?:script|img|link)\b[^>]*\b(?:src|href)="([^"]+)"/g)].map((match) => match[1])
  .filter((reference) => !/^https?:/.test(reference))
  .forEach((reference) => expect(existsSync(join(DIST_DIR, reference)), `index.html references missing file ${reference}`));
expect(!/<script(?![^>]*\bsrc=)/.test(html), 'index.html contains an inline script');
expect(!/<style\b|\sstyle="/.test(html), 'index.html contains inline styles, which the CSP blocks');
expect(!/\son[a-z]+="/.test(html), 'index.html contains an inline event handler');

// boundary: no third-party origins anywhere in shipped text files, required assets exist, size budget
let totalBytes = 0;
const walk = (dir) => readdirSync(dir).forEach((name) => {
  const path = join(dir, name);
  if (statSync(path).isDirectory()) return walk(path);
  totalBytes += statSync(path).size;
  if (!/\.(html|css|js)$/.test(name)) return undefined;
  const text = readFileSync(path, 'utf8');
  expect(!/fonts\.googleapis|fonts\.gstatic|cdn\./.test(text), `${name} references a third-party CDN`);
  if (name.endsWith('.html')) {
    expect(!/<(script|img|link)\b[^>]*\b(src|href)="https?:/.test(text), `${name} loads a resource from another origin`);
  } else if (name !== 'data.js') {
    (text.match(/https:\/\/[^\s"'`)<]+/g) || []).forEach((url) => {
      expect(url.startsWith(ALLOWED_ORIGIN) || url.includes('w3.org'), `${name} references unexpected origin ${url}`);
    });
  }
  return undefined;
});
walk(DIST_DIR);
['assets/terminal.css', 'assets/terminal.js', 'assets/avatar-punk.svg', 'assets/fonts/martian-mono-latin.woff2', '.nojekyll']
  .forEach((file) => expect(existsSync(join(DIST_DIR, file)), `missing ${file}`));
expect(totalBytes < MAX_SITE_BYTES, `site is ${totalBytes} bytes, over the ${MAX_SITE_BYTES} budget`);

if (failures.length) {
  console.error(failures.map((message) => `FAIL ${message}`).join('\n'));
  process.exit(1);
}
console.log(`ok: ${profile.projects.length} projects, ${totalBytes} bytes, CSP strict`);
