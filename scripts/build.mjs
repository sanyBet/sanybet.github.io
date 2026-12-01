// Copies src/ to dist/ and renders a static fallback of the profile into index.html,
// so crawlers, link previews and visitors without JavaScript still get the full content.
import { cpSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC_DIR = join(ROOT, 'src');
const DIST_DIR = join(ROOT, 'dist');
const STATIC_MARKER = '<!--STATIC-->';
const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = (value) => String(value).replace(/[&<>"']/g, (char) => HTML_ESCAPES[char]);

function loadProfile() {
  const sandbox = { window: {} };
  vm.runInNewContext(readFileSync(join(SRC_DIR, 'assets', 'data.js'), 'utf8'), sandbox, { filename: 'data.js' });
  if (!sandbox.window.PROFILE) throw new Error('src/assets/data.js did not define window.PROFILE');
  return sandbox.window.PROFILE;
}

const externalLink = (href, text) => `<a href="${esc(href)}" rel="noopener">${esc(text)}</a>`;

function renderProject(project) {
  const title = project.href ? externalLink(project.href, project.title) : esc(project.title);
  const points = project.points.length ? `<ul>${project.points.map((point) => `<li>${esc(point)}</li>`).join('')}</ul>` : '';
  const metrics = project.metrics ? `<p>${project.metrics.map(([value, label]) => `${esc(value)} ${esc(label)}`).join(' | ')}</p>` : '';
  const stages = project.diagram
    ? `<p class="dim">${project.diagram.stages.map((stage) => `${esc(stage.name)}: ${esc(stage.items.join(', '))}`).join(' &rarr; ')}</p>` : '';
  const shot = (project.shots || []).map((item) =>
    `<p><img src="${esc(item.src)}" width="${item.width}" height="${item.height}" alt="${esc(item.alt)}" loading="lazy"><br><span class="dim">${esc(item.caption)}</span></p>`).join('');
  const lanes = project.figure
    ? `<ul>${project.figure.lanes.map((lane) => `<li>${esc(lane.label)}: ${esc(lane.nodes.map((node) => node[0]).join(', '))}</li>`).join('')}</ul>` : '';
  return `<h3 id="${esc(project.slug)}">${title}</h3>
<p class="dim">${esc(project.year)}, ${esc(project.status)}, ${esc(project.stack.join(', '))}</p>
<p>${esc(project.summary)}</p>${metrics}${lanes}${stages}${points}${shot}`;
}

const rich = (value) => [].concat(value).map((part) => (typeof part === 'string' ? esc(part) : externalLink(part.href, part.text))).join('');

// The nickname in parentheses sits closer to the first name than a full monospace space allows.
const headingName = (name) => esc(name).replace(/ (\([^)]*\))/, '<span class="aka">$1</span>');
function renderStatic(profile) {
  const links = profile.links.map((link) => externalLink(link.href, link.label)).join(' | ');
  const groups = profile.groups.map((group) => `<h2># ${esc(group.label.toLowerCase())}</h2>
${profile.projects.filter((project) => project.group === group.id).map(renderProject).join('\n')}`).join('\n');
  const background = profile.background.map((entry) =>
    `<dt>${esc(entry.when)}</dt><dd>${esc(entry.what)} <span class="dim">${rich(entry.where)}</span></dd>`).join('');
  const toolkit = profile.toolkit.map((row) => `<dt>${esc(row.area.toLowerCase())}</dt><dd>${esc(row.items.join(', '))}</dd>`).join('');
  const contact = profile.links.map((link) => `<dt>${esc(link.key)}</dt><dd>${externalLink(link.href, link.value)}</dd>`).join('');
  return `<div class="static">
<header class="hero"><img src="assets/avatar-punk.svg" width="112" height="112" alt="Pixel-art portrait of ${esc(profile.name)}">
<div><h1>${headingName(profile.name)}</h1>
<p class="role">${esc(profile.role)}<br><span class="dim">${esc(profile.affiliation)}</span></p>
<p class="links">${externalLink(profile.ensHref, profile.ens)} | ${links}</p></div></header>
<ul class="tags">${profile.tags.map((tag) => `<li>${esc(tag)}</li>`).join('')}</ul>
<p class="tagline">${esc(profile.tagline)}</p>
${profile.bio.map((text) => `<p>${esc(text)}</p>`).join('\n')}
<h2># focus</h2><p>${profile.focus.map((item) => esc(item)).join(' / ')}</p>
${groups}
<h2># background</h2><dl class="kv">${background}</dl>
<h2># toolkit</h2><dl class="kv wide">${toolkit}</dl>
<h2># contact</h2><dl class="kv wide">${contact}</dl>
</div>`;
}

function build() {
  const profile = loadProfile();
  rmSync(DIST_DIR, { recursive: true, force: true });
  cpSync(SRC_DIR, DIST_DIR, { recursive: true });
  const template = readFileSync(join(SRC_DIR, 'index.html'), 'utf8');
  if (!template.includes(STATIC_MARKER)) throw new Error(`src/index.html is missing the ${STATIC_MARKER} marker`);
  writeFileSync(join(DIST_DIR, 'index.html'), template.replace(STATIC_MARKER, () => renderStatic(profile)));
  writeFileSync(join(DIST_DIR, '.nojekyll'), '');
  console.log(`built dist/ for ${profile.ens}: ${profile.projects.length} projects`);
}

build();
