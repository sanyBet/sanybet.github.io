// Terminal profile: file tree, hash-routed viewer, command prompt and tmux-style status bar.
(() => {
  const profile = window.PROFILE;
  const byId = (id) => document.getElementById(id);
  const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = (value) => String(value).replace(/[&<>"']/g, (char) => HTML_ESCAPES[char]);
  const HISTORY_KEY = 'terminal-history';
  const HISTORY_LIMIT = 50;
  const GAS_FLOOR = 21000;
  const GAS_SPAN = 300000;
  const MOBILE_QUERY = '(max-width: 760px)';
  const TRACE_EVENT = 'Note';
  const HASH_HEAD = 6;
  const HASH_TAIL = 4;
  const FEATURED_TIER = 1;
  const LISTED_TIER = 2;
  const groupOf = (project) => profile.groups.find((group) => group.id === project.group);
  const promptHtml = `<span class="green">${esc(profile.handle)}<span class="prompt-host">@${esc(profile.ens)}</span></span> <span class="cyan">~</span> %`;
  const state = { index: 0, previousWindow: null, head: null, isOffline: false, history: loadHistory(), historyPos: -1, lastTab: '' };

  // ---------- files ----------
  function buildFiles() {
    const list = [{ path: 'README.md', route: '', windowName: 'readme', render: renderReadme }];
    profile.groups.forEach((group) => profile.projects.filter((project) => project.group === group.id).forEach((project) => {
      list.push({
        path: `${group.id}/${project.slug}.md`, route: `${group.id}/${project.slug}`, dir: group.id,
        windowName: group.id, render: () => renderProject(project),
      });
    }));
    list.push({ path: 'toolkit.toml', route: 'toolkit', windowName: 'readme', render: renderToolkit });
    list.push({ path: 'contact.txt', route: 'contact', windowName: 'contact', render: renderContact });
    return list;
  }
  const files = buildFiles();
  const windowNames = ['readme', ...profile.groups.map((group) => group.id), 'contact'];

  // ---------- renderers ----------
  const echo = (command) => `<div class="cmd">${promptHtml} <span class="typed">${esc(command)}</span></div>`;
  // Background text is a string or a list of plain strings and { text, href } links.
  const rich = (value) => [].concat(value).map((part) => (typeof part === 'string' ? esc(part)
    : `<a href="${esc(part.href)}" target="_blank" rel="noopener">${esc(part.text)}</a>`)).join('');
  // The nickname in parentheses sits closer to the first name than a full monospace space allows.
  const headingName = (name) => esc(name).replace(/ (\([^)]*\))/, '<span class="aka">$1</span>');
  const linkList = () => profile.links.map((link) =>
    `<a href="${esc(link.href)}" target="_blank" rel="noopener">${esc(link.label.toLowerCase())}</a>`).join('<span class="dim"> | </span>');

  function renderCard(project) {
    const lead = project.metrics ? project.metrics.slice(0, 2).map(([value, label]) => `<span><b>${esc(value)}</b> ${esc(label)}</span>`).join('') : `<span>${esc(project.status)}</span>`;
    return `<a class="card" href="#/${esc(project.group)}/${esc(project.slug)}"><span class="card-dir">${esc(project.group)}/<span class="dim">${esc(project.since)}</span></span>
      <strong>${esc(project.title)}</strong><span class="card-sum">${esc(project.summary.split('. ')[0])}.</span><span class="card-lead">${lead}</span></a>`;
  }
  function renderReadme() {
    const row = (project) => `<a class="row" href="#/${esc(project.group)}/${esc(project.slug)}"><span class="dim">${esc(project.since)}</span>
          <span><span class="cyan">${esc(project.group)}/</span>${esc(project.slug)}.md</span><span class="dim">${esc(project.title)}</span></a>`;
    const workRows = profile.projects.filter((project) => project.tier <= LISTED_TIER).map(row).join('');
    const folded = profile.projects.filter((project) => project.tier > LISTED_TIER);
    const moreRows = folded.length ? `<details class="more"><summary>more <span class="dim">(${folded.length} smaller or archived projects)</span></summary>
      <div class="index">${folded.map(row).join('')}</div></details>` : '';
    const background = profile.background.map((entry) =>
      `<dt>${esc(entry.when)}</dt><dd>${esc(entry.what)} <span class="dim">${rich(entry.where)}</span></dd>`).join('');
    return `${echo('cat README.md')}
      <header class="hero"><img src="assets/avatar-punk.svg" width="112" height="112" alt="Pixel-art portrait of ${esc(profile.name)}">
        <div><h1>${headingName(profile.name)}</h1>
        <p class="role">${esc(profile.role)}<br><span class="dim">${esc(profile.affiliation)}</span></p>
        <p class="links"><a class="amber" href="${esc(profile.ensHref)}" target="_blank" rel="noopener">${esc(profile.ens)}</a><span class="dim"> | </span>${linkList()}</p></div></header>
      <ul class="tags" aria-label="Topics">${profile.tags.map((tag) => `<li>${esc(tag)}</li>`).join('')}</ul>
      <p class="tagline">${esc(profile.tagline)}</p>${profile.bio.map((text) => `<p>${esc(text)}</p>`).join('')}
      <h2># featured</h2><div class="featured">${profile.projects.filter((project) => project.tier === FEATURED_TIER).map(renderCard).join('')}</div>
      <h2># focus</h2><p>${profile.focus.map((item) => esc(item)).join('<span class="dim"> / </span>')}</p>
      <h2># work</h2><div class="index">${workRows}</div>${moreRows}
      <h2># background</h2><dl class="kv">${background}</dl>`;
  }

  const pascalCase = (slug) => slug.split('-').map((word) => word[0].toUpperCase() + word.slice(1)).join('');
  const traceGas = (hash) => GAS_FLOOR + (parseInt(hash.slice(2, 10), 16) % GAS_SPAN);

  function renderTrace(project) {
    if (!project.points.length) return '';
    const method = groupOf(project).method;
    const lines = project.points.map((point) =>
      `<span class="green">emit</span> <span class="event">${TRACE_EVENT}</span>("${esc(point)}")`);
    lines.push(`<span class="green">← [Return]</span> ${esc(project.status)}`);
    return `<h2># trace</h2><div class="trace"><div class="trace-head">[<span class="amber">${traceGas(project.hash)}</span>] <span class="cyan">${esc(pascalCase(project.slug))}</span>::<span class="pink">${esc(method)}</span>()</div>
      ${lines.map((line) => `<div class="trace-line">${line}</div>`).join('')}</div>`;
  }

  function renderMetrics(project) {
    if (!project.metrics) return '';
    return `<dl class="metrics">${project.metrics.map(([value, label]) => `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>`;
  }
  function renderDiagram(project) {
    if (!project.diagram) return '';
    const stages = project.diagram.stages.map((stage) => `<li class="stage"><span class="stage-name">${esc(stage.name)}</span>
      <ul>${stage.items.map((item) => `<li>${esc(item)}</li>`).join('')}</ul></li>`).join('');
    return `<h2># architecture</h2><figure class="flow"><ol>${stages}</ol><figcaption>${esc(project.diagram.caption)}</figcaption></figure>`;
  }
  function renderShots(project) {
    if (!project.shots) return '';
    return `<h2># figures</h2>${project.shots.map((shot) => `<figure class="shot${shot.light ? ' light' : ''}">
      <img src="${esc(shot.src)}" width="${shot.width}" height="${shot.height}" alt="${esc(shot.alt)}" loading="lazy">
      <figcaption>${esc(shot.caption)}</figcaption></figure>`).join('')}`;
  }

  // Architecture figure: lanes of boxes, arrows inside a lane and between lanes. Laid out on a fixed grid.
  const FIG = { width: 1000, pad: 14, gap: 26, laneGap: 34, boxHeight: 64, labelHeight: 20 };
  function figureBox(node, left, top, width) {
    const [title, ...subs] = node;
    const lines = subs.map((text, row) => `<text class="fig-sub" x="${left + width / 2}" y="${top + 39 + row * 14}">${esc(text)}</text>`).join('');
    return `<rect class="fig-box" x="${left}" y="${top}" width="${width}" height="${FIG.boxHeight}" rx="3"></rect>
      <text class="fig-title" x="${left + width / 2}" y="${top + 21}">${esc(title)}</text>${lines}`;
  }
  function figureLane(lane, top, isLast) {
    const inner = FIG.width - FIG.pad * 2;
    const count = lane.nodes.length;
    const width = (inner - FIG.gap * (count - 1)) / count;
    const boxTop = top + FIG.labelHeight + 8;
    const laneHeight = FIG.labelHeight + FIG.boxHeight + 20;
    const boxes = lane.nodes.map((node, index) => {
      const left = FIG.pad + index * (width + FIG.gap);
      const arrow = index === 0 || lane.parallel ? '' : `<line class="fig-arrow" x1="${left - FIG.gap + 3}" y1="${boxTop + FIG.boxHeight / 2}" x2="${left - 5}" y2="${boxTop + FIG.boxHeight / 2}" marker-end="url(#fig-head)"></line>`;
      return arrow + figureBox(node, left, boxTop, width);
    }).join('');
    const down = isLast ? '' : `<line class="fig-arrow" x1="${FIG.width / 2}" y1="${top + laneHeight + 3}" x2="${FIG.width / 2}" y2="${top + laneHeight + FIG.laneGap - 6}" marker-end="url(#fig-head)"></line>`;
    return `<rect class="fig-lane${lane.hot ? ' hot' : ''}" x="1" y="${top}" width="${FIG.width - 2}" height="${laneHeight}" rx="4"></rect>
      <text class="fig-label${lane.hot ? ' hot' : ''}" x="${FIG.pad}" y="${top + 17}">${esc(lane.label)}</text>${boxes}${down}`;
  }
  function renderFigure(project) {
    if (!project.figure) return '';
    const step = FIG.labelHeight + FIG.boxHeight + 20 + FIG.laneGap;
    const lanes = project.figure.lanes;
    const height = lanes.length * step - FIG.laneGap + 2;
    const body = lanes.map((lane, index) => figureLane(lane, index * step + 1, index === lanes.length - 1)).join('');
    return `<h2># architecture</h2><figure class="arch"><div class="arch-scroll"><svg viewBox="0 0 ${FIG.width} ${height}" role="img" aria-label="${esc(project.figure.caption)}">
      <defs><marker id="fig-head" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path class="fig-head" d="M0 0L8 4L0 8z"></path></marker></defs>${body}</svg></div>
      <figcaption>${esc(project.figure.caption)}</figcaption></figure>`;
  }

  function renderProject(project) {
    const link = project.href
      ? `<a href="${esc(project.href)}" target="_blank" rel="noopener">${esc(project.href.replace('https://', ''))}</a>`
      : '<span class="dim">private</span>';
    const statusClass = /archived/.test(project.status) ? 'dim' : (/live|use|open|contributor|published/.test(project.status) ? 'green' : 'amber');
    const shortHash = `${project.hash.slice(0, HASH_HEAD)}…${project.hash.slice(-HASH_TAIL)}`;
    return `${echo(`cat ${project.group}/${project.slug}.md`)}
      <dl class="front"><span class="dim">---</span>
        <dt>status</dt><dd class="${statusClass}">${esc(project.status)}</dd>
        <dt>year</dt><dd>${esc(project.year)}</dd>
        <dt>stack</dt><dd>[${project.stack.map((item) => esc(item)).join(', ')}]</dd>
        <dt>link</dt><dd>${link}</dd>
        <dt>keccak</dt><dd class="dim" title="keccak256 of the file name: ${esc(project.hash)}">${esc(shortHash)}</dd>
      <span class="dim">---</span></dl>
      <h1>${esc(project.title)}</h1><p class="lede">${esc(project.summary)}</p>${renderMetrics(project)}${renderFigure(project)}${renderDiagram(project)}${renderShots(project)}${renderTrace(project)}${renderNeighbours(project)}`;
  }

  function renderNeighbours(project) {
    const position = profile.projects.indexOf(project);
    const previous = profile.projects[position - 1];
    const next = profile.projects[position + 1];
    const cell = (item, label) => (item
      ? `<a href="#/${esc(item.group)}/${esc(item.slug)}"><span class="dim">${label}</span> ${esc(item.slug)}.md</a>` : '<span></span>');
    return `<nav class="pager" aria-label="Adjacent files">${cell(previous, 'prev')}${cell(next, 'next')}</nav>`;
  }

  function renderToolkit() {
    const sections = profile.toolkit.map((row) => `<span class="pink">[${esc(row.area.toLowerCase())}]</span>
use = [${row.items.map((item) => `<span class="str">"${esc(item)}"</span>`).join(', ')}]`).join('\n\n');
    return `${echo('cat toolkit.toml')}<pre>${sections}</pre>`;
  }

  const recordRows = () => profile.links.map((link) =>
    `<dt>${esc(link.key)}</dt><dd><a href="${esc(link.href)}" target="_blank" rel="noopener">${esc(link.value)}</a></dd>`).join('');
  function renderContact() {
    return `${echo(`cast resolve-name ${profile.ens} --records`)}<dl class="kv wide">${recordRows()}</dl>
      <p class="dim tip">These are the ENS text records of ${esc(profile.ens)}.</p>`;
  }

  function blockRows(isCompact) {
    if (!state.head) return `<p class="dim">${state.isOffline ? 'mainnet offline, retrying' : 'waiting for the first block'}</p>`;
    const head = state.head;
    const usedPercent = ((head.gasUsed / head.gasLimit) * 100).toFixed(1);
    const extra = isCompact ? '' : `<dt>hash</dt><dd class="hash">${esc(head.hash.slice(0, 18))}…</dd>
      <dt>timestamp</dt><dd>${new Date(head.timestamp * 1000).toISOString().slice(11, 19)} UTC</dd><dt>txs</dt><dd>${head.txCount}</dd>`;
    return `<dl class="kv"><dt>number</dt><dd class="amber">${head.block}${state.isOffline ? ' <span class="dim">stale</span>' : ''}</dd>
      <dt>baseFee</dt><dd>${formatGwei(head.gasGwei)} gwei</dd>
      <dt>gasUsed</dt><dd>${usedPercent}% <span class="dim">of limit</span></dd>${extra}</dl>`;
  }
  const formatGwei = (gwei) => (gwei < 1 ? gwei.toFixed(3) : gwei.toFixed(1));

  // ---------- view ----------
  function renderTree() {
    let lastDir = null;
    byId('tree').innerHTML = files.map((file, index) => {
      const header = file.dir && file.dir !== lastDir ? `<div class="dir" aria-hidden="true">${esc(file.dir)}/</div>` : '';
      lastDir = file.dir || null;
      const isCurrent = index === state.index;
      const name = file.dir ? file.path.split('/')[1] : file.path;
      return `${header}<a href="#/${esc(file.route)}" data-index="${index}" class="${file.dir ? 'nested' : ''}"
        tabindex="${isCurrent ? 0 : -1}" ${isCurrent ? 'aria-current="page"' : ''}>${esc(name)}</a>`;
    }).join('');
    byId('file-count').textContent = `${files.length} files`;
  }

  function renderWindows() {
    const current = files[state.index].windowName;
    byId('wins').innerHTML = `<span class="session">[${esc(profile.handle)}]</span>` + windowNames.map((name, number) => {
      const target = files.find((file) => file.windowName === name);
      const flag = name === current ? '*' : (name === state.previousWindow ? '-' : '');
      return `<a href="#/${esc(target.route)}" aria-label="${esc(name)}" ${name === current ? 'aria-current="true"' : ''}>${number}<span class="wname">:${esc(name)}</span>${flag}</a>`;
    }).join('');
  }

  function show(html, announcement) {
    byId('view').innerHTML = html;
    byId('main').scrollTop = 0;
    byId('announce').textContent = announcement;
  }

  function openFile(index, isKeyboardMove = false) {
    const hadTreeFocus = byId('tree').contains(document.activeElement);
    const leavingWindow = files[state.index].windowName;
    if (leavingWindow !== files[index].windowName) state.previousWindow = leavingWindow;
    state.index = index;
    const file = files[index];
    renderTree();
    if (hadTreeFocus) focusTree();
    renderWindows();
    show(file.render(), `opened ${file.path}`);
    document.title = index === 0 ? `${profile.name} | ${profile.ens}` : `${file.path.split('/').pop()} | ${profile.name}`;
    if (matchMedia(MOBILE_QUERY).matches && !isKeyboardMove) byId('tree-box').open = false;
  }

  const routeIndex = () => Math.max(0, files.findIndex((file) => file.route === location.hash.replace(/^#\/?/, '')));
  function go(index) {
    const target = `#/${files[index].route}`;
    if (location.hash === target) openFile(index);
    else location.hash = target;
  }

  // ---------- commands ----------
  function resolveFile(name) {
    const wanted = name.replace(/\.(md|toml|txt)$/, '').toLowerCase();
    const keys = files.map((file) => file.path.replace(/\.(md|toml|txt)$/, '').toLowerCase());
    const exact = keys.findIndex((key) => key === wanted || key.split('/').pop() === wanted);
    if (exact >= 0) return [exact];
    const byPrefix = keys.map((key, index) => (key.split('/').pop().startsWith(wanted) ? index : -1)).filter((index) => index >= 0);
    if (byPrefix.length) return byPrefix;
    return keys.map((key, index) => (key.includes(wanted) ? index : -1)).filter((index) => index >= 0);
  }

  function runCat(name, commandLine) {
    if (!name) return show(`${echo(commandLine)}<p>usage: cat &lt;file&gt;</p>`, 'usage: cat file');
    const matches = resolveFile(name);
    if (matches.length === 1) return go(matches[0]);
    if (!matches.length) return show(`${echo(commandLine)}<p>cat: ${esc(name)}: No such file or directory</p>`, 'no such file');
    return show(`${echo(commandLine)}<p>cat: ${esc(name)}: ambiguous, could be</p><pre>${matches.map((index) => esc(files[index].path)).join('\n')}</pre>`, 'ambiguous name');
  }

  function runLs(argument, commandLine) {
    const wanted = (argument || '').replace(/\/$/, '');
    const listed = files.filter((file) => (wanted ? file.dir === wanted : true));
    if (!listed.length) return show(`${echo(commandLine)}<p>ls: ${esc(argument)}: No such file or directory</p>`, 'no such directory');
    const cells = listed.map((file) => `<a href="#/${esc(file.route)}">${esc(wanted ? file.path.split('/')[1] : file.path)}</a>`).join('');
    return show(`${echo(commandLine)}<div class="columns">${cells}</div>`, `${listed.length} files`);
  }

  function runTree(commandLine) {
    const lines = ['.'];
    const roots = files.filter((file) => !file.dir);
    profile.groups.forEach((group) => {
      lines.push(`|-- <span class="cyan">${esc(group.id)}/</span>`);
      const members = files.filter((file) => file.dir === group.id);
      members.forEach((file, position) => lines.push(`|   ${position === members.length - 1 ? '`--' : '|--'} ${esc(file.path.split('/')[1])}`));
    });
    roots.forEach((file, position) => lines.push(`${position === roots.length - 1 ? '`--' : '|--'} ${esc(file.path)}`));
    show(`${echo(commandLine)}<pre>${lines.join('\n')}\n\n${profile.groups.length} directories, ${files.length} files</pre>`, 'tree printed');
  }

  function runOpen(name, commandLine) {
    const link = profile.links.find((item) => item.label.toLowerCase() === (name || '').toLowerCase());
    if (!link) return runCat(name, commandLine);
    window.open(link.href, '_blank', 'noopener');
    return show(`${echo(commandLine)}<p>opening <a href="${esc(link.href)}" target="_blank" rel="noopener">${esc(link.href)}</a></p>`, `opening ${link.label}`);
  }

  const HELP_ROWS = [
    ['ls [dir]', 'list files'], ['tree', 'show the whole tree'], ['cat <file>', 'open a file, e.g. cat node-monitor'],
    ['open <name>', 'open a file or a link: github, telegram, email'], ['whoami', 'the one-line answer'],
    ['cast block', 'latest Ethereum block, live'], ['clear', 'back to README.md'],
  ];
  const KEY_ROWS = [['/', 'focus the prompt'], ['Esc', 'back to the file tree'], ['j k', 'next, previous file'], ['Tab', 'complete a command or file name'], ['Ctrl-P Ctrl-N', 'command history']];
  const helpTable = (rows) => `<dl class="kv wide">${rows.map(([key, text]) => `<dt>${esc(key)}</dt><dd>${esc(text)}</dd>`).join('')}</dl>`;

  const commands = {
    help: (argument, line) => show(`${echo(line)}${helpTable(HELP_ROWS)}<h2># keys</h2>${helpTable(KEY_ROWS)}`, 'help printed'),
    ls: runLs,
    tree: (argument, line) => runTree(line),
    cat: runCat,
    open: runOpen,
    pwd: (argument, line) => show(`${echo(line)}<p>/ipns/${esc(profile.ens)}</p>`, 'path printed'),
    whoami: (argument, line) => show(`${echo(line)}<p>${esc(profile.handle)}</p><p>${esc(profile.name)}, ${esc(profile.role)}. ${esc(profile.tagline)}</p>`, 'whoami printed'),
    cast: (argument, line) => (argument === 'block'
      ? show(`${echo(line)}${blockRows(false)}`, 'latest block printed')
      : show(`${echo(line)}<p>usage: cast block</p>`, 'usage: cast block')),
    clear: () => go(0),
  };

  function execute(commandLine) {
    const [name, argument] = commandLine.split(/\s+/);
    rememberCommand(commandLine);
    if (Object.hasOwn(commands, name)) return commands[name](argument, commandLine);
    return show(`${echo(commandLine)}<p>zsh: command not found: ${esc(name)}</p><p class="dim tip">Type <kbd>help</kbd> to list commands.</p>`, 'command not found');
  }

  // ---------- history and completion ----------
  function loadHistory() {
    try { return JSON.parse(sessionStorage.getItem(HISTORY_KEY)) || []; } catch (error) { return []; }
  }
  function rememberCommand(commandLine) {
    state.history = [...state.history.filter((item) => item !== commandLine), commandLine].slice(-HISTORY_LIMIT);
    state.historyPos = -1;
    try { sessionStorage.setItem(HISTORY_KEY, JSON.stringify(state.history)); } catch (error) { console.warn('history not persisted: sessionStorage unavailable', error); }
  }
  function stepHistory(cli, direction) {
    if (!state.history.length) return;
    const start = state.historyPos < 0 ? state.history.length : state.historyPos;
    state.historyPos = Math.min(state.history.length, Math.max(0, start + direction));
    cli.value = state.history[state.historyPos] || '';
  }

  const sharedPrefix = (words) => words.reduce((prefix, word) => {
    let length = 0;
    while (length < prefix.length && prefix[length] === word[length]) length += 1;
    return prefix.slice(0, length);
  });
  function complete(cli) {
    const parts = cli.value.split(/\s+/);
    const isCommand = parts.length === 1;
    const pool = isCommand ? Object.keys(commands)
      : [...files.map((file) => file.path.split('/').pop().replace(/\.(md|toml|txt)$/, '')), ...(parts[0] === 'open' ? profile.links.map((link) => link.label.toLowerCase()) : [])];
    const fragment = parts[parts.length - 1].toLowerCase();
    const matches = pool.filter((word) => word.toLowerCase().startsWith(fragment));
    if (!matches.length) return hint('');
    parts[parts.length - 1] = matches.length === 1 ? `${matches[0]}${isCommand ? ' ' : ''}` : sharedPrefix(matches);
    const isSecondTab = state.lastTab === cli.value;
    cli.value = parts.join(' ');
    state.lastTab = cli.value;
    return hint(matches.length > 1 && isSecondTab ? matches.join('  ') : '');
  }
  function hint(text) {
    byId('hint').textContent = text;
    byId('hint').hidden = !text;
  }

  // ---------- input ----------
  function onPromptKey(event) {
    const cli = event.target;
    const isHistoryKey = event.ctrlKey && (event.key === 'p' || event.key === 'n');
    if (event.key === 'Tab' && event.shiftKey) return hint('');
    if (event.key === 'Tab') { event.preventDefault(); return complete(cli); }
    if (event.key === 'Escape') { cli.blur(); return focusTree(); }
    if (event.ctrlKey && event.key === 'l') { event.preventDefault(); return go(0); }
    if (isHistoryKey || ((event.key === 'ArrowUp' || event.key === 'ArrowDown') && cli.value)) {
      event.preventDefault();
      return stepHistory(cli, event.key === 'p' || event.key === 'ArrowUp' ? -1 : 1);
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); return go(wrap(state.index + (event.key === 'ArrowDown' ? 1 : -1))); }
    return hint('');
  }
  const wrap = (index) => (index + files.length) % files.length;
  function focusTree() {
    byId('tree-box').open = true;
    byId('tree').querySelector('[aria-current]').focus();
  }
  const TREE_MOVES = { j: 1, ArrowDown: 1, k: -1, ArrowUp: -1 };

  function onTreeKey(event) {
    const hasMove = Object.prototype.hasOwnProperty.call(TREE_MOVES, event.key);
    if (!hasMove && event.key !== 'g' && event.key !== 'G') return;
    event.preventDefault();
    const target = hasMove ? wrap(state.index + TREE_MOVES[event.key]) : (event.key === 'g' ? 0 : files.length - 1);
    history.replaceState(null, '', `#/${files[target].route}`);
    openFile(target, true);
  }
  // A link to the file that is already open changes no hash, so no hashchange fires: reopen it by hand.
  function onLinkClick(event) {
    const link = event.target.closest('a[href^="#/"]');
    if (link && link.getAttribute('href') === location.hash) openFile(routeIndex());
  }
  function onGlobalKey(event) {
    const isTyping = /INPUT|TEXTAREA/.test(document.activeElement.tagName);
    if (isTyping || event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === '/' || event.key === ':') { event.preventDefault(); byId('cli').focus(); }
  }

  // ---------- chain head ----------
  function renderChain() {
    const head = state.head;
    byId('head').innerHTML = head
      ? `<span class="${state.isOffline ? 'stale' : ''}">"mainnet" #${head.block}${state.isOffline ? ' stale' : ''}</span><span class="sep">|</span><span class="gas">${formatGwei(head.gasGwei)} gwei</span>`
      : `<span>${state.isOffline ? 'mainnet offline' : '"mainnet" …'}</span>`;
    byId('side-block').innerHTML = blockRows(true);
  }
  function tickClock() {
    const now = new Date();
    const month = now.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' });
    byId('clock').textContent = `${now.toISOString().slice(11, 16)} ${String(now.getUTCDate()).padStart(2, '0')}-${month}-${String(now.getUTCFullYear()).slice(2)}`;
  }

  // ---------- boot ----------
  function boot() {
    document.documentElement.classList.add('js');
    byId('prompt-label').innerHTML = promptHtml;
    byId('side-records').innerHTML = recordRows();
    const mobile = matchMedia(MOBILE_QUERY);
    byId('tree-box').open = !mobile.matches;
    mobile.addEventListener('change', () => { byId('tree-box').open = !mobile.matches; });
    byId('prompt').addEventListener('submit', (event) => {
      event.preventDefault();
      const commandLine = byId('cli').value.trim();
      byId('cli').value = '';
      hint('');
      if (commandLine) execute(commandLine);
    });
    byId('cli').addEventListener('keydown', onPromptKey);
    byId('tree').addEventListener('keydown', onTreeKey);
    document.addEventListener('keydown', onGlobalKey);
    document.addEventListener('click', onLinkClick);
    window.addEventListener('hashchange', () => openFile(routeIndex()));
    openFile(routeIndex());
    renderChain();
    tickClock();
    setInterval(tickClock, 30000);
    window.watchChainHead(
      (head) => { state.head = head; state.isOffline = false; renderChain(); },
      () => { state.isOffline = true; renderChain(); },
    );
  }
  boot();
})();
