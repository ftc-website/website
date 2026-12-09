/* FTC content panel: front end.
 * Talks to api.php. Each item is a Markdown file with a YAML header,
 * the same format the site reads from content/<type>/<slug>.md.
 */
(() => {
  'use strict';

  // ------------------------------------------------------------------ schema
  const PUBLICATION_TYPES = {
    report: 'Report', briefing: 'Briefing', submission: 'Submission or letter', strategy: 'Strategy',
    statement: 'Statement', factsheet: 'Factsheet', newsletter: 'Newsletter', infographic: 'Infographic', webinar: 'Webinar',
  };
  const NEWS_KINDS = { news: 'News', statement: 'Press release', blog: 'Blog', 'op-ed': 'Op-ed', video: 'Video' };
  const LANGS = { en: 'English', es: 'Español', fr: 'Français' };
  const PILLARS = {
    A: 'Automatic exchange of information', B: 'Beneficial owners', C: 'Country-by-country reporting',
    D: 'Data access and whistleblowers', E: 'Enabler professionals', F: 'Finance industry transparency', G: 'Global Asset Registry',
  };
  const SECTION_URL = { publications: '/publications/', news: '/news/', events: '/events/' };
  const LABEL = { publications: 'publication', news: 'news item', events: 'event' };

  // Fields per content type, in the order they are written to the file.
  // kind: text | textarea | date | url | select | pillars | list | file | languages
  const SCHEMA = {
    publications: [
      { key: 'title', label: 'Title', kind: 'text', required: true, full: true },
      { key: 'date', label: 'Publication date', kind: 'date', required: true },
      { key: 'type', label: 'Type', kind: 'select', options: PUBLICATION_TYPES, required: true },
      { key: 'summary', label: 'Summary', kind: 'textarea', required: true, full: true, hint: 'One or two sentences, shown in lists and in search results.' },
      { key: 'project', label: 'Project (optional)', kind: 'select', options: 'projects' },
      { key: 'lang', label: 'Language of this page', kind: 'select', options: LANGS, empty: 'English (default)' },
      { key: 'pillars', label: 'Global Charter pillars (optional)', kind: 'pillars', full: true },
      { key: 'authors', label: 'Authors (optional)', kind: 'list', hint: 'Separate names with commas.' },
      { key: 'partners', label: 'Partner organisations (optional)', kind: 'list', hint: 'Separate names with commas.' },
      { key: 'cover', label: 'Cover image (optional)', kind: 'file', accept: 'image/*', full: true, hint: 'JPG or PNG, portrait, about 800 px wide.' },
      { key: 'languages', label: 'Downloads (PDF in each language)', kind: 'languages', full: true },
    ],
    news: [
      { key: 'title', label: 'Title', kind: 'text', required: true, full: true },
      { key: 'date', label: 'Date', kind: 'date', required: true },
      { key: 'kind', label: 'Kind', kind: 'select', options: NEWS_KINDS, empty: 'News' },
      { key: 'summary', label: 'Summary', kind: 'textarea', required: true, full: true, hint: 'One or two sentences, shown in lists and in search results.' },
      { key: 'lang', label: 'Language', kind: 'select', options: LANGS, empty: 'English (default)' },
      { key: 'cover', label: 'Image (optional)', kind: 'file', accept: 'image/*' },
    ],
    events: [
      { key: 'title', label: 'Title', kind: 'text', required: true, full: true },
      { key: 'start', label: 'Start date', kind: 'date', required: true },
      { key: 'end', label: 'End date (optional)', kind: 'date' },
      { key: 'place', label: 'Place', kind: 'text', hint: 'City and venue, or "Online".' },
      { key: 'link', label: 'Registration or event link (optional)', kind: 'url' },
      { key: 'summary', label: 'Summary', kind: 'textarea', required: true, full: true },
      { key: 'cover', label: 'Image (optional)', kind: 'file', accept: 'image/*', full: true },
    ],
  };

  // ------------------------------------------------------------------ state
  const S = {
    csrf: '', name: '', maxUploadMb: 40,
    type: 'publications',
    items: {},            // type -> [{slug, data}]
    projects: null,       // {slug: title}
    shown: 50,
    edit: null,           // {type, original, data, pending: Map(path -> File)}
    lastCommit: null,
  };
  const $ = (s, el = document) => el.querySelector(s);
  const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'class') n.className = v;
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else if (k === 'text') n.textContent = v;
      else n.setAttribute(k, v === true ? '' : v);
    }
    for (const kid of kids.flat()) if (kid != null) n.append(kid);
    return n;
  };

  // ------------------------------------------------------------------ api
  async function api(action, { method = 'GET', query = {}, json, form } = {}) {
    const qs = new URLSearchParams({ action, ...query }).toString();
    const opts = { method, headers: {}, credentials: 'same-origin' };
    if (method !== 'GET') opts.headers['X-CSRF-Token'] = S.csrf;
    if (json) { opts.headers['Content-Type'] = 'application/json'; opts.body = JSON.stringify(json); }
    if (form) opts.body = form;
    let res;
    try { res = await fetch('api.php?' + qs, opts); } catch { throw new Error('No connection. Check your internet and try again.'); }
    let data = {};
    try { data = await res.json(); } catch { /* not JSON */ }
    if (res.status === 401 && action !== 'login') { showLogin(); }
    if (!res.ok || data.ok === false) throw new Error(data.error || `Server error (${res.status}).`);
    return data;
  }

  // ------------------------------------------------------------------ markdown files
  function parseFile(text) {
    const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
    if (!m) return { data: {}, body: text };
    let data = {};
    try { data = jsyaml.load(m[1], { schema: jsyaml.CORE_SCHEMA }) || {}; } catch { data = {}; }
    return { data, body: m[2].replace(/^\n+/, '') };
  }
  function parseFront(front) {
    try { return jsyaml.load(front, { schema: jsyaml.CORE_SCHEMA }) || {}; } catch { return {}; }
  }
  function buildFile(data, body) {
    const yaml = jsyaml.dump(data, { schema: jsyaml.CORE_SCHEMA, lineWidth: -1, quotingType: '"', noRefs: true });
    return `---\n${yaml}---\n\n${body.trim()}\n`;
  }

  const slugify = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80).replace(/-+$/, '');
  const safeName = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[^a-z0-9.]+/g, '-').replace(/^-+|-+$/g, '');
  const today = () => new Date().toISOString().slice(0, 10);
  const str = (v) => (v == null ? '' : String(v));

  function uploadPath(file) {
    const dot = file.name.lastIndexOf('.');
    const ext = dot > 0 ? file.name.slice(dot + 1).toLowerCase() : 'bin';
    const base = safeName(dot > 0 ? file.name.slice(0, dot) : file.name).slice(0, 70) || 'file';
    const rand = Math.random().toString(36).slice(2, 6);
    return `/files/uploads/${new Date().getFullYear()}/${base}-${rand}.${ext}`;
  }
  function addPending(file) {
    if (file.size > S.maxUploadMb * 1024 * 1024) {
      throw new Error(`"${file.name}" is larger than ${S.maxUploadMb} MB. Please compress it first.`);
    }
    const path = uploadPath(file);
    S.edit.pending.set(path, file);
    return path;
  }

  // ------------------------------------------------------------------ toast + deploy status
  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg; t.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => (t.hidden = true), 4000);
  }
  let pollTimer;
  async function pollStatus() {
    clearTimeout(pollTimer);
    const box = $('#deploy-status');
    try {
      const { run } = await api('status');
      if (!run) { box.textContent = ''; return; }
      const waitingForMine = S.lastCommit && run.sha !== S.lastCommit;
      if (waitingForMine || run.status !== 'completed') {
        box.className = 'deploy busy'; box.textContent = 'Publishing changes… (3–5 min)';
        pollTimer = setTimeout(pollStatus, 10000);
      } else if (run.conclusion === 'success') {
        box.className = 'deploy ok'; box.textContent = 'Website up to date';
        if (S.lastCommit) { toast('Your changes are live on the website.'); S.lastCommit = null; }
      } else {
        box.className = 'deploy fail'; box.textContent = 'Publishing failed: tell the web administrator';
        S.lastCommit = null;
      }
    } catch { box.textContent = ''; }
  }

  // ------------------------------------------------------------------ login
  function showLogin() {
    $('#app').hidden = true; $('#login').hidden = false;
    $('#login-form [name=name]').value = localStorageGet('ftcpanel-name') || '';
  }
  function localStorageGet(k) { try { return localStorage.getItem(k); } catch { return null; } }
  function localStorageSet(k, v) { try { localStorage.setItem(k, v); } catch { /* ignore */ } }

  $('#login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.target;
    const btn = f.querySelector('button'); btn.disabled = true;
    $('#login-error').textContent = '';
    try {
      const r = await api('login', { method: 'POST', json: { name: f.name.value, password: f.password.value } });
      S.csrf = r.csrf; S.name = r.name;
      localStorageSet('ftcpanel-name', r.name);
      f.password.value = '';
      startApp();
    } catch (err) {
      $('#login-error').textContent = err.message;
    } finally { btn.disabled = false; }
  });

  $('#logout').addEventListener('click', async () => {
    try { await api('logout', { method: 'POST' }); } catch { /* ignore */ }
    S.csrf = ''; showLogin();
  });

  // ------------------------------------------------------------------ list view
  async function loadType(type, force = false) {
    if (!S.items[type] || force) {
      const { items } = await api('list', { query: { type } });
      S.items[type] = items.map((i) => ({ slug: i.slug, data: parseFront(i.front) }))
        .sort((a, b) => str(b.data.start || b.data.date).localeCompare(str(a.data.start || a.data.date)));
    }
    return S.items[type];
  }
  async function loadProjects() {
    if (S.projects) return S.projects;
    try {
      const { items } = await api('list', { query: { type: 'projects' } });
      S.projects = Object.fromEntries(items.map((i) => [i.slug, parseFront(i.front).title || i.slug]));
    } catch { S.projects = {}; }
    return S.projects;
  }

  async function showList(type = S.type, force = false) {
    S.type = type;
    S.edit = null;
    $('#edit-view').hidden = true; $('#list-view').hidden = false;
    document.querySelectorAll('.tab').forEach((t) => t.setAttribute('aria-selected', String(t.dataset.type === type)));
    $('#new-item').textContent = `+ New ${LABEL[type]}`;
    const list = $('#list');
    if (!S.items[type] || force) list.replaceChildren(el('p', { class: 'muted', text: 'Loading…' }));
    try {
      await loadType(type, force);
      renderList();
    } catch (err) {
      list.replaceChildren(el('p', { class: 'error', text: err.message }));
    }
  }

  function renderList() {
    const q = $('#filter').value.trim().toLowerCase();
    const showArchive = $('#show-archive').checked;
    const items = (S.items[S.type] || []).filter((i) =>
      (showArchive || !i.data.archive) &&
      (!q || str(i.data.title).toLowerCase().includes(q) || i.slug.includes(q)));
    const list = $('#list');
    if (!items.length) {
      list.replaceChildren(el('p', { class: 'muted', text: q ? 'Nothing matches that search.' : 'Nothing here yet. Use “New” to add the first one.' }));
      return;
    }
    const rows = items.slice(0, S.shown).map((i) => {
      const d = i.data;
      const meta = [str(d.start || d.date)];
      if (S.type === 'publications' && d.type) meta.push(PUBLICATION_TYPES[d.type] || d.type);
      if (S.type === 'news') meta.push(NEWS_KINDS[d.kind] || 'News');
      if (S.type === 'events' && d.place) meta.push(d.place);
      if (d.archive) meta.push('old website');
      return el('button', { class: 'row', type: 'button', onclick: () => openEditor(S.type, i.slug) },
        el('div', { class: 'row-main' },
          el('div', { class: 'row-title', text: str(d.title) || i.slug }),
          el('div', { class: 'row-meta', text: meta.filter(Boolean).join(' · ') })),
        el('span', { class: 'badge ' + (d.draft ? 'draft' : 'live'), text: d.draft ? 'Draft (hidden)' : 'Published' }));
    });
    if (items.length > S.shown) {
      rows.push(el('button', { class: 'btn ghost more', type: 'button', onclick: () => { S.shown += 50; renderList(); } },
        `Show more (${items.length - S.shown} left)`));
    }
    list.replaceChildren(...rows);
  }

  document.querySelectorAll('.tab').forEach((t) => t.addEventListener('click', () => { S.shown = 50; $('#filter').value = ''; showList(t.dataset.type); }));
  $('#filter').addEventListener('input', () => { S.shown = 50; renderList(); });
  $('#show-archive').addEventListener('change', renderList);
  $('#new-item').addEventListener('click', () => openEditor(S.type, null));
  $('#back').addEventListener('click', () => {
    if (S.edit?.dirty && !confirm('Leave without saving? Your changes will be lost.')) return;
    showList(S.type);
  });

  // ------------------------------------------------------------------ editor
  async function openEditor(type, slug) {
    $('#list-view').hidden = true; $('#edit-view').hidden = false;
    $('#edit-error').textContent = '';
    $('#fields').replaceChildren(el('p', { class: 'muted', text: 'Loading…' }));
    $('#body').value = ''; setPreview(false);
    window.scrollTo(0, 0);
    let data = {}, body = '';
    try {
      if (slug) ({ data, body } = parseFile((await api('get', { query: { type, slug } })).text));
      if (type === 'publications') await loadProjects();
    } catch (err) {
      $('#fields').replaceChildren(el('p', { class: 'error', text: err.message }));
      return;
    }
    if (!slug) {
      data = type === 'events' ? { start: today() } : { date: today() };
      if (type === 'publications') data.type = 'report';
    }
    S.edit = { type, original: slug, data, pending: new Map(), dirty: false, slugTouched: !!slug };
    $('#edit-title').textContent = slug ? `Edit ${LABEL[type]}` : `New ${LABEL[type]}`;
    const state = $('#edit-state');
    state.className = 'badge ' + (slug ? (data.draft ? 'draft' : 'live') : '');
    state.textContent = slug ? (data.draft ? 'Draft (hidden)' : 'Published') : '';
    $('#delete').hidden = !slug;
    $('#save-draft').textContent = slug && !data.draft ? 'Unpublish (save as draft)' : 'Save as draft (hidden)';
    $('#body').value = body;
    renderFields();
  }

  function renderFields() {
    const { type, data } = S.edit;
    const nodes = [];
    for (const f of SCHEMA[type]) {
      nodes.push(renderField(f, data));
      if (f.key === 'title') nodes.push(renderSlugField());
    }
    $('#fields').replaceChildren(...nodes);
  }

  function renderSlugField() {
    const { type, original } = S.edit;
    const input = el('input', { type: 'text', name: 'slug', value: original || '', pattern: '[a-z0-9][a-z0-9-]*', required: true });
    const url = el('span', {});
    const update = () => { url.textContent = `${location.origin}${SECTION_URL[type]}${type === 'events' ? '' : (input.value || '…') + '/'}`; };
    input.addEventListener('input', () => { S.edit.slugTouched = true; input.value = input.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'); update(); });
    update();
    S.edit.slugInput = input; S.edit.slugUpdate = update;
    return el('label', { class: 'full' }, 'Web address (slug)', input,
      el('span', { class: 'hint' }, 'Page address: ', url,
        original ? ' — changing it breaks links that were already shared.' : ' — filled in from the title; you can shorten it.'));
  }

  function renderField(f, data) {
    const cls = f.full ? 'full' : null;
    const hint = f.hint ? el('span', { class: 'hint', text: f.hint }) : null;
    const v = data[f.key];
    const mark = () => { S.edit.dirty = true; };

    switch (f.kind) {
      case 'text': case 'url': case 'date': {
        const input = el('input', { type: f.kind, name: f.key, value: str(v), required: f.required });
        input.addEventListener('input', () => {
          mark();
          if (f.key === 'title' && !S.edit.slugTouched && S.edit.slugInput) {
            S.edit.slugInput.value = slugify(input.value); S.edit.slugUpdate();
          }
        });
        return el('label', { class: cls }, f.label, input, hint);
      }
      case 'textarea': {
        const ta = el('textarea', { name: f.key, rows: 3, required: f.required, style: 'font-family:inherit;font-size:16px' });
        ta.value = str(v); ta.addEventListener('input', mark);
        return el('label', { class: cls }, f.label, ta, hint);
      }
      case 'select': {
        const opts = f.options === 'projects' ? S.projects || {} : f.options;
        const sel = el('select', { name: f.key, required: f.required });
        if (!f.required) sel.append(el('option', { value: '', text: f.empty || '—' }));
        for (const [k, label] of Object.entries(opts)) sel.append(el('option', { value: k, text: label, selected: str(v) === k }));
        if (v && !(v in opts)) sel.append(el('option', { value: v, text: v, selected: true }));
        sel.addEventListener('change', mark);
        return el('label', { class: cls }, f.label, sel, hint);
      }
      case 'list': {
        const input = el('input', { type: 'text', name: f.key, value: Array.isArray(v) ? v.join(', ') : str(v) });
        input.addEventListener('input', mark);
        return el('label', { class: cls }, f.label, input, hint);
      }
      case 'pillars': {
        const chosen = new Set(Array.isArray(v) ? v : []);
        return el('fieldset', { class: cls }, el('legend', { text: f.label }),
          el('div', { class: 'pillars' }, Object.entries(PILLARS).map(([k, label]) =>
            el('label', { class: 'check' },
              el('input', { type: 'checkbox', name: 'pillar', value: k, checked: chosen.has(k), onchange: mark }), `${k} · ${label}`))));
      }
      case 'file':
        return el('div', { class: cls }, el('label', {}, f.label), filePicker(f.key, str(v), f.accept), hint);
      case 'languages':
        return renderLanguages(f, Array.isArray(v) ? v : []);
    }
    return null;
  }

  function filePicker(name, value, accept) {
    const text = el('input', { type: 'text', name, value, placeholder: 'Upload a file, or paste an address such as /files/…' });
    const status = el('span', { class: 'pending' });
    const preview = el('img', { class: 'cover-preview', alt: '', hidden: true });
    const showPreview = () => {
      const p = text.value;
      const isImg = /\.(jpe?g|png|webp|gif|svg)$/i.test(p);
      const file = S.edit.pending.get(p);
      preview.hidden = !isImg || !p;
      if (isImg && p) preview.src = file ? URL.createObjectURL(file) : p;
    };
    const picker = el('input', { type: 'file', accept: accept || '', hidden: true });
    picker.addEventListener('change', () => {
      const file = picker.files[0]; if (!file) return;
      try {
        text.value = addPending(file);
        status.textContent = `✓ ${file.name} will be uploaded when you save`;
        S.edit.dirty = true; showPreview();
      } catch (err) { alert(err.message); }
      picker.value = '';
    });
    text.addEventListener('input', () => { status.textContent = ''; S.edit.dirty = true; showPreview(); });
    showPreview();
    return el('div', {},
      el('div', { class: 'file-pick' }, text,
        el('button', { type: 'button', class: 'btn small', onclick: () => picker.click() }, 'Upload…'),
        text.value ? null : null),
      picker, status, preview);
  }

  function renderLanguages(f, rows) {
    const box = el('div', { class: 'lang-rows' });
    const addRow = (row = {}) => {
      const sel = el('select', { name: 'lang' });
      for (const [k, label] of Object.entries(LANGS)) sel.append(el('option', { value: k, text: label, selected: row.lang === k }));
      if (row.lang && !(row.lang in LANGS)) sel.append(el('option', { value: row.lang, text: row.label || row.lang, selected: true }));
      const r = el('div', { class: 'lang-row' }, sel, filePicker('file', str(row.file), '.pdf,application/pdf'),
        el('button', { type: 'button', class: 'btn ghost small danger', onclick: () => { r.remove(); S.edit.dirty = true; } }, 'Remove'));
      r.dataset.label = row.label || '';
      sel.addEventListener('change', () => { r.dataset.label = ''; S.edit.dirty = true; });
      box.append(r);
    };
    rows.forEach(addRow);
    return el('fieldset', { class: 'full' }, el('legend', { text: f.label }), box,
      el('div', {}, el('button', { type: 'button', class: 'btn small', onclick: () => { addRow({ lang: Object.keys(LANGS).find((k) => !box.querySelector(`select[name=lang] option[value=${k}]:checked`)) || 'en' }); S.edit.dirty = true; } }, '+ Add a language')),
      el('p', { class: 'hint', text: 'One PDF per language. Each becomes a download button on the publication page.' }));
  }

  // Reads the form back into the item's data, keeping fields the panel does not show.
  function collect() {
    const { type, data } = S.edit;
    const form = $('#edit-form');
    const out = {};
    for (const f of SCHEMA[type]) {
      let val;
      switch (f.kind) {
        case 'pillars':
          val = [...form.querySelectorAll('input[name=pillar]:checked')].map((c) => c.value); break;
        case 'list':
          val = form.elements[f.key].value.split(',').map((s) => s.trim()).filter(Boolean); break;
        case 'languages':
          val = [...form.querySelectorAll('.lang-row')].map((r) => {
            const lang = r.querySelector('select[name=lang]').value;
            const file = r.querySelector('input[name=file]').value.trim();
            return file ? { lang, label: r.dataset.label || LANGS[lang] || lang, file } : null;
          }).filter(Boolean);
          break;
        default:
          val = form.querySelector(`[name="${f.key}"]`).value.trim();
      }
      const empty = val === '' || (Array.isArray(val) && !val.length);
      if (f.required && empty) throw new Error(`Please fill in “${f.label}”.`);
      if (!empty) out[f.key] = val;
    }
    if (type === 'events') out.date = out.start;   // lists are sorted by date
    if (out.end && out.start && out.end < out.start) throw new Error('The end date is before the start date.');
    if (out.link && !/^https?:\/\//.test(out.link)) throw new Error('The event link must start with https://');
    // Keep fields set outside the panel (archive, legacyUrl, dateLabel…), except the ones the panel manages.
    const managed = new Set([...SCHEMA[type].map((f) => f.key), 'date', 'draft']);
    for (const [k, v] of Object.entries(data)) if (!managed.has(k)) out[k] = v;
    return out;
  }

  async function save(asDraft) {
    const btns = [$('#save'), $('#save-draft'), $('#delete')];
    const errBox = $('#edit-error'); errBox.textContent = '';
    try {
      const { type, original } = S.edit;
      const slug = S.edit.slugInput.value.replace(/^-+|-+$/g, '');
      if (!/^[a-z0-9][a-z0-9-]{0,99}$/.test(slug)) throw new Error('The web address (slug) can only have lowercase letters, numbers and hyphens.');
      if (slug !== original && (S.items[type] || []).some((i) => i.slug === slug)) {
        throw new Error('Another item already uses this web address. Please change it.');
      }
      const data = collect();
      if (asDraft) data.draft = true;
      const body = $('#body').value;
      const markdown = buildFile(data, body);

      const fd = new FormData();
      fd.append('type', type); fd.append('slug', slug); fd.append('original', original || '');
      fd.append('markdown', markdown);
      for (const [path, file] of S.edit.pending) {
        if (!markdown.includes(path)) continue; // replaced or removed before saving
        fd.append('files[]', file, file.name); fd.append('paths[]', path);
      }
      btns.forEach((b) => (b.disabled = true));
      $('#save').textContent = 'Saving…';
      const r = await api('save', { method: 'POST', form: fd });
      S.lastCommit = r.commit;
      // Update the cached list straight away.
      const list = S.items[type] || [];
      const idx = list.findIndex((i) => i.slug === (original || slug));
      const entry = { slug, data };
      if (idx >= 0) list[idx] = entry; else list.unshift(entry);
      S.edit.dirty = false;
      toast(asDraft ? 'Saved as draft. It is not visible on the website.' : 'Saved. The website will update in a few minutes.');
      pollStatus();
      showList(type);
    } catch (err) {
      errBox.textContent = err.message;
    } finally {
      btns.forEach((b) => (b.disabled = false));
      $('#save').textContent = 'Save and publish';
    }
  }

  $('#edit-form').addEventListener('submit', (e) => { e.preventDefault(); save(false); });
  $('#save-draft').addEventListener('click', () => save(true));
  $('#delete').addEventListener('click', async () => {
    const { type, original } = S.edit;
    if (!confirm('Delete this item from the website for good?\n\nTip: “Unpublish” hides it but keeps it, so it can come back later.')) return;
    try {
      const r = await api('delete', { method: 'POST', json: { type, slug: original } });
      S.lastCommit = r.commit;
      S.items[type] = (S.items[type] || []).filter((i) => i.slug !== original);
      S.edit.dirty = false;
      toast('Deleted. The website will update in a few minutes.');
      pollStatus(); showList(type);
    } catch (err) { $('#edit-error').textContent = err.message; }
  });
  $('#body').addEventListener('input', () => { if (S.edit) S.edit.dirty = true; });
  window.addEventListener('beforeunload', (e) => { if (S.edit?.dirty) { e.preventDefault(); e.returnValue = ''; } });

  // ------------------------------------------------------------------ markdown toolbar + preview
  function surround(before, after = before, placeholder = 'text') {
    const ta = $('#body');
    const { selectionStart: a, selectionEnd: b, value } = ta;
    const sel = value.slice(a, b) || placeholder;
    ta.setRangeText(before + sel + after, a, b, 'end');
    ta.focus(); ta.setSelectionRange(a + before.length, a + before.length + sel.length);
    ta.dispatchEvent(new Event('input'));
  }
  function linePrefix(prefix) {
    const ta = $('#body');
    const { selectionStart: a, selectionEnd: b, value } = ta;
    const start = value.lastIndexOf('\n', a - 1) + 1;
    const block = value.slice(start, b) || 'text';
    ta.setRangeText(block.split('\n').map((l) => prefix + l.replace(/^(#{1,6} |- |> )/, '')).join('\n'), start, b, 'end');
    ta.focus(); ta.dispatchEvent(new Event('input'));
  }
  const insertAtCursor = (text) => {
    const ta = $('#body');
    ta.setRangeText(text, ta.selectionStart, ta.selectionEnd, 'end');
    ta.focus(); ta.dispatchEvent(new Event('input'));
  };
  document.querySelectorAll('[data-md]').forEach((b) => b.addEventListener('click', () => {
    switch (b.dataset.md) {
      case 'h2': return linePrefix('## ');
      case 'h3': return linePrefix('### ');
      case 'bold': return surround('**');
      case 'italic': return surround('*');
      case 'ul': return linePrefix('- ');
      case 'quote': return linePrefix('> ');
      case 'link': {
        const url = prompt('Link address (https://…)'); if (!url) return;
        return surround('[', `](${url})`, 'link text');
      }
      case 'file': return $('#body-file').click();
    }
  }));
  $('#body-file').addEventListener('change', (e) => {
    const file = e.target.files[0]; if (!file) return;
    try {
      const path = addPending(file);
      const isImg = file.type.startsWith('image/');
      const name = file.name.replace(/\.[^.]+$/, '');
      insertAtCursor(isImg ? `\n\n![${name}](${path})\n\n` : `[${name}](${path})`);
      toast(`${file.name} will be uploaded when you save.`);
    } catch (err) { alert(err.message); }
    e.target.value = '';
  });

  function setPreview(on) {
    const btn = $('#toggle-preview');
    btn.setAttribute('aria-pressed', String(on));
    btn.textContent = on ? 'Edit text' : 'Preview';
    $('#body').hidden = on; $('#preview').hidden = !on;
    $('.md-toolbar').querySelectorAll('[data-md]').forEach((b) => (b.disabled = on));
    if (on) {
      let md = $('#body').value;
      // Show images that are not uploaded yet.
      for (const [path, file] of S.edit?.pending || []) md = md.split(path).join(URL.createObjectURL(file));
      $('#preview').innerHTML = marked.parse(md);
    }
  }
  $('#toggle-preview').addEventListener('click', () => setPreview($('#body').hidden === false));

  // ------------------------------------------------------------------ start
  function startApp() {
    $('#login').hidden = true; $('#app').hidden = false;
    $('#who').textContent = S.name;
    S.items = {};
    showList('publications');
    pollStatus();
  }

  (async () => {
    try {
      const s = await api('session');
      S.maxUploadMb = s.maxUploadMb || 40;
      if (s.authed) { S.csrf = s.csrf; S.name = s.name; startApp(); } else showLogin();
    } catch (err) {
      showLogin();
      $('#login-error').textContent = err.message;
    }
  })();
})();
