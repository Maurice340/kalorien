'use strict';

// ───────── Helfer ─────────

const $ = (selector, root = document) => root.querySelector(selector);
const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
/** Baut Elemente aus HTML. Alles, was nicht aus dem Code stammt, vorher durch esc() schicken. */
const html = (markup) => { const t = document.createElement('template'); t.innerHTML = markup.trim(); return t.content; };
const on = (root, selector, handler, type = 'click') =>
  root.querySelectorAll(selector).forEach((el, i) => el.addEventListener(type, (e) => handler(el, i, e)));

const ICONS = {
  flame: '<path class="f" d="M12.4 1.8c.6 3.6-1 5.2-2.7 7.2-.5-1-.8-1.7-1-2.6C6 8.800 4.600 11.300 4.600 14.400 4.600 18.700 7.900 22 12 22s7.400-3.300 7.400-7.600c0-5.200-3.300-9.200-7-12.600zM12 20c-1.900 0-3.200-1.400-3.200-3.200 0-1.900 1.500-2.900 2.500-4.900 2 1.300 3.900 2.900 3.900 5 0 1.800-1.300 3.100-3.200 3.100z"/>',
  calendar: '<rect x="3.500" y="5" width="17" height="15.500" rx="3"/><path d="M3.500 10h17M8 2.800V6M16 2.800V6"/>',
  gear: '<path d="M4 7h9M18 7h2M4 17h2M11 17h9"/><circle cx="15.500" cy="7" r="2.500"/><circle cx="8.500" cy="17" r="2.500"/>',
  scan: '<path d="M3 8V5.500A2.500 2.500 0 0 1 5.500 3H8M16 3h2.500A2.500 2.500 0 0 1 21 5.500V8M21 16v2.500a2.500 2.500 0 0 1-2.500 2.500H16M8 21H5.500A2.500 2.500 0 0 1 3 18.500V16M7.500 8v8M10.500 8v8M13.500 8v8M16.500 8v8"/>',
  search: '<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500 21 21"/>',
  camera: '<path d="M4 7.500h3.500L9 5h6l1.500 2.500H20a1.500 1.500 0 0 1 1.500 1.500v9A1.500 1.500 0 0 1 20 19.500H4A1.500 1.500 0 0 1 2.500 18V9A1.500 1.500 0 0 1 4 7.500z"/><circle cx="12" cy="13" r="3.600"/>',
  food: '<path d="M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21V3c-2.500 1.500-3.500 5-3.500 10H17"/>',
  circle: '<circle cx="12" cy="12" r="9.500"/>',
  check: '<circle class="f" cx="12" cy="12" r="10.500"/><path d="m7.500 12.500 3 3 6-6.500" style="stroke:var(--card)"/>',
  plus: '<circle class="f" cx="12" cy="12" r="10.500"/><path d="M12 7.500v9M7.500 12h9" style="stroke:var(--card)"/>',
  pill: '<rect x="2" y="8" width="20" height="8" rx="4" transform="rotate(-45 12 12)"/><path d="m9.200 9.200 5.600 5.600"/>',
  spark: '<path class="f" d="M10 3c.8 5 2 6.200 7 7-5 .8-6.200 2-7 7-.8-5-2-6.200-7-7 5-.8 6.200-2 7-7zM18.500 14c.4 2.600 1 3.100 3.500 3.500-2.500.4-3.100 1-3.500 3.500-.4-2.500-1-3.100-3.500-3.500 2.500-.4 3.100-.9 3.500-3.500z"/>',
  pencil: '<path d="M4 20l1-4L16.500 4.500a2.100 2.100 0 0 1 3 3L8 19z"/>',
  keyboard: '<rect x="2.500" y="6" width="19" height="12" rx="2.500"/><path d="M6.500 10h.01M10 10h.01M14 10h.01M17.500 10h.01M8 14h8"/>',
  chev: '<path d="m9 5 7 7-7 7"/>', back: '<path d="m15 5-7 7 7 7"/>',
};
const icon = (name) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;

const format = (min, max, grouping = true) =>
  new Intl.NumberFormat('de-DE', { minimumFractionDigits: min, maximumFractionDigits: max, useGrouping: grouping });
const F0 = format(0, 0), F1 = format(0, 1), FW = format(1, 1), FI = format(0, 2, false);
const whole = (n) => F0.format(n);
const gram = (n) => (n > 0 && n < 10 ? F1 : F0).format(n);
const inputText = (n) => FI.format(n);
/** Liest „12,5“ und „12.5“; alles andere ergibt null. */
const parse = (text) => {
  const s = String(text).trim().replace(',', '.');
  return /^(\d+\.?\d*|\.\d+)$/.test(s) ? Number(s) : null;
};
const positive = (text) => { const n = parse(text); return n > 0 ? n : null; };

// Tage sind Texte wie „2026-12-29“ in Ortszeit. Gerechnet wird mittags, damit die Zeitumstellung nicht stört.
const pad = (n) => String(n).padStart(2, '0');
const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const dayDate = (key) => { const [y, m, d] = key.split('-').map(Number); return new Date(y, m - 1, d, 12); };
const shiftDay = (key, n) => { const d = dayDate(key); d.setDate(d.getDate() + n); return dayKey(d); };
const clock = (ts) => new Date(ts).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
const dayTitle = (key, options = { weekday: 'long', day: 'numeric', month: 'long' }) =>
  key === dayKey() ? 'Heute' : key === shiftDay(dayKey(), -1) ? 'Gestern' : dayDate(key).toLocaleDateString('de-DE', options);
/** Jetzt, oder der gewählte Tag zur aktuellen Uhrzeit. */
const timestampFor = (key) => {
  const now = new Date();
  if (key === dayKey(now)) return now.getTime();
  const d = dayDate(key);
  d.setHours(now.getHours(), now.getMinutes(), now.getSeconds());
  return d.getTime();
};
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 10);

// ───────── Daten ─────────

const STORES = ['entries', 'creatine', 'weights', 'settings'];
const data = { entries: [], creatine: [], weights: [] };
let db;

const openDB = () => new Promise((resolve, reject) => {
  const request = indexedDB.open('kalorien', 1);
  request.onupgradeneeded = () => {
    for (const [name, key] of [['entries', 'id'], ['creatine', 'day'], ['weights', 'day'], ['settings', 'key']]) {
      request.result.createObjectStore(name, { keyPath: key });
    }
  };
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});
const readAll = (store) => new Promise((resolve, reject) => {
  const request = db.transaction(store).objectStore(store).getAll();
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});
/** Alle Schreibvorgänge in einem Schritt: entweder klappt alles oder nichts. */
const write = (work) => new Promise((resolve, reject) => {
  const tx = db.transaction(STORES, 'readwrite');
  work((store) => tx.objectStore(store));
  tx.oncomplete = resolve;
  tx.onerror = tx.onabort = () => reject(tx.error);
});
async function reload() {
  for (const store of ['entries', 'creatine', 'weights']) data[store] = await readAll(store);
  data.entries.sort((a, b) => b.ts - a.ts);
  data.weights.sort((a, b) => (a.day < b.day ? 1 : -1));
}
/** Speichert, lädt neu und zeichnet die Tagesansicht. Gibt bei Fehlern false zurück. */
async function change(work) {
  try {
    await write(work);
    await reload();
    renderHome();
    return true;
  } catch (error) {
    console.error(error);
    toast('Speichern hat nicht geklappt.');
    return false;
  }
}

let apiKey = null;

const zero = () => ({ kcal: 0, protein: 0, fat: 0, carbs: 0 });
const scale = (n, f) => ({ kcal: n.kcal * f, protein: n.protein * f, fat: n.fat * f, carbs: n.carbs * f });
const add = (a, b) => ({ kcal: a.kcal + b.kcal, protein: a.protein + b.protein, fat: a.fat + b.fat, carbs: a.carbs + b.carbs });
const baseAmount = (unit) => (unit === 'Portion' ? 1 : 100);
const eaten = (food, amount = food.amount) => scale(food.base, amount / baseAmount(food.unit));
const sum = (entries) => entries.reduce((total, e) => add(total, eaten(e)), zero());
const perLabel = (unit) => (unit === 'Portion' ? 'pro Portion' : `pro 100 ${unit}`);
const amountText = (amount, unit) =>
  unit !== 'Portion' ? `${F1.format(amount)} ${unit}` : amount === 1 ? '1 Portion' : `${F1.format(amount)} Portionen`;
const keyOf = (food) => `${food.name.toLowerCase()}|${(food.brand || '').toLowerCase()}`;
const suggested = (food) => food.lastAmount ?? food.servingSize ?? baseAmount(food.unit);

const toEntry = (food, amount, day) => ({
  id: uid(), name: food.name, brand: food.brand || '', amount, unit: food.unit, base: food.base,
  servingSize: food.servingSize ?? null, servingLabel: food.servingLabel ?? null,
  barcode: food.barcode ?? null, source: food.source, ts: timestampFor(day), day,
});
const fromEntry = (e) => ({ ...e, lastAmount: e.amount });
const logFoods = (items, day) => change((s) => items.forEach(([food, amount]) => s('entries').put(toEntry(food, amount, day))));

/** Jedes Lebensmittel einmal, zuletzt gegessene zuerst. */
function recents() {
  const seen = new Map();
  for (const e of data.entries) if (!seen.has(keyOf(e))) seen.set(keyOf(e), fromEntry(e));
  return [...seen.values()];
}

/** Ohne Eintrag heute zählt die Serie bis gestern – sie reißt erst nach Mitternacht. */
function streakOf(days) {
  const set = new Set(days), today = dayKey(), loggedToday = set.has(today);
  let current = 0;
  for (let d = loggedToday ? today : shiftDay(today, -1); set.has(d); d = shiftDay(d, -1)) current++;
  let longest = 0, run = 0, previous = null;
  for (const d of [...set].sort()) {
    run = previous && shiftDay(previous, 1) === d ? run + 1 : 1;
    longest = Math.max(longest, run);
    previous = d;
  }
  return { current, longest, loggedToday };
}
const days = (n) => (n === 1 ? '1 Tag' : `${n} Tage`);

// ───────── Produktsuche und KI ─────────

const OFF_FIELDS = 'code,product_name,product_name_de,generic_name,brands,quantity,serving_quantity,nutriments';
const plain = (text) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

function searchCommon(query) {
  const q = plain(query);
  return COMMON_FOODS
    .filter(([name]) => plain(name).includes(q))
    .sort((a, b) => plain(b[0]).startsWith(q) - plain(a[0]).startsWith(q))
    .map(([name, kcal, protein, fat, carbs, unit, servingSize, servingLabel]) =>
      ({ name, brand: '', unit, base: { kcal, protein, fat, carbs }, servingSize, servingLabel, source: 'search' }));
}

function fromProduct(product, barcode, source) {
  const number = (v) => (typeof v === 'number' && isFinite(v) ? v : typeof v === 'string' ? parse(v) : null);
  const name = [product.product_name_de, product.product_name, product.generic_name]
    .find((n) => typeof n === 'string' && n.trim());
  const n = product.nutriments;
  if (!name || !n) return null;
  const kj = number(n.energy_100g);
  const kcal = number(n['energy-kcal_100g']) ?? (kj === null ? null : kj / 4.184);
  if (kcal === null) return null;
  const brands = Array.isArray(product.brands) ? product.brands : String(product.brands || '').split(',');
  const serving = number(product.serving_quantity);
  return {
    name: name.trim(), brand: String(brands[0] || '').trim(),
    unit: /\d\s*(ml|cl|l)\b/i.test(product.quantity || '') ? 'ml' : 'g',
    base: { kcal, protein: number(n.proteins_100g) ?? 0, fat: number(n.fat_100g) ?? 0, carbs: number(n.carbohydrates_100g) ?? 0 },
    servingSize: serving > 0 ? serving : null, servingLabel: serving > 0 ? '1 Portion' : null,
    barcode: barcode || null, source,
  };
}

async function fetchProduct(code) {
  const url = `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=${OFF_FIELDS}`;
  const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const json = await response.json();
  return Number(json.status) === 1 && json.product ? fromProduct(json.product, code, 'barcode') : null;
}

async function searchProducts(query) {
  const params = new URLSearchParams({ q: query, langs: 'de', page_size: 30, sort_by: '-unique_scans_n', fields: OFF_FIELDS });
  const response = await fetch(`https://search.openfoodfacts.org/search?${params}`, { signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const seen = new Set();
  return ((await response.json()).hits || [])
    .map((hit) => fromProduct(hit, hit.code, 'search'))
    .filter((food) => food && !seen.has(keyOf(food)) && seen.add(keyOf(food)));
}

const AI_PROMPT = 'Du hilfst beim Erfassen von Mahlzeiten in einer Ernährungs-App. Erkenne alle Lebensmittel und Getränke '
  + 'auf dem Foto bzw. in der Beschreibung. Schätze für jedes die verzehrte Menge (feste Lebensmittel in g, '
  + 'Getränke in ml) und die Nährwerte für genau diese Menge. Wenn die Beschreibung Mengen nennt, übernimm sie. '
  + 'Trenne die Bestandteile eines Gerichts, wenn sie sich sinnvoll einzeln erfassen lassen. Verwende kurze '
  + 'deutsche Namen. Ist nichts Essbares zu erkennen, gib eine leere Liste zurück.';
const AI_NUMBERS = { amount: 'Geschätzte Menge', kcal: 'Kilokalorien für die Menge', protein: 'Gramm Protein für die Menge', fat: 'Gramm Fett für die Menge', carbs: 'Gramm Kohlenhydrate für die Menge' };
const AI_SCHEMA = {
  type: 'object', required: ['items'], additionalProperties: false,
  properties: {
    items: {
      type: 'array',
      items: {
        type: 'object', required: ['name', 'unit', ...Object.keys(AI_NUMBERS)], additionalProperties: false,
        properties: {
          name: { type: 'string' }, unit: { type: 'string', enum: ['g', 'ml'] },
          ...Object.fromEntries(Object.entries(AI_NUMBERS).map(([k, description]) => [k, { type: 'number', description }])),
        },
      },
    },
  },
};

/** Schätzt Lebensmittel aus Foto (Blob) oder Text. Wirft Fehler mit deutscher Meldung. */
async function analyze({ photo, text }) {
  const content = [];
  if (photo) content.push({ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: await shrink(photo) } });
  content.push({ type: 'text', text: text ? `Ich habe gegessen: ${text}` : 'Was ist auf diesem Foto zu sehen?' });
  let response;
  try {
    response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      signal: AbortSignal.timeout(120000),
      headers: {
        'content-type': 'application/json', 'x-api-key': apiKey, 'anthropic-version': '2023-06-01',
        'anthropic-beta': 'server-side-fallback-2026-07-01', 'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: 'claude-opus-5-5', max_tokens: 16000, fallbacks: 'default', system: AI_PROMPT,
        output_config: { effort: 'low', format: { type: 'json_schema', schema: AI_SCHEMA } },
        messages: [{ role: 'user', content }],
      }),
    });
  } catch { throw new Error('Keine Verbindung zum KI-Dienst.'); }
  const json = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401 || response.status === 403) throw new Error('Der API-Schlüssel wurde nicht akzeptiert. Prüfe ihn in den Einstellungen.');
    if (response.status === 429) throw new Error('Zu viele Anfragen. Bitte versuche es gleich noch einmal.');
    if (response.status >= 500) throw new Error('Der KI-Dienst ist gerade überlastet. Bitte versuche es gleich noch einmal.');
    throw new Error(json.error?.message || `Unerwartete Antwort (HTTP ${response.status}).`);
  }
  if (json.stop_reason === 'refusal') throw new Error('Die KI konnte diese Anfrage nicht bearbeiten.');
  const answer = (json.content || []).filter((block) => block.type === 'text').pop();
  try { return JSON.parse(answer.text).items; } catch { throw new Error('Die KI hat keine verwertbare Antwort geliefert.'); }
}

/** Verkleinert auf höchstens 1568 px und liefert JPEG als Base64. */
async function shrink(blob) {
  const url = URL.createObjectURL(blob);
  try {
    const image = new Image();
    image.src = url;
    await image.decode().catch(() => { throw new Error('Das Foto konnte nicht gelesen werden.'); });
    const factor = Math.min(1, 1568 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(image.naturalWidth * factor);
    canvas.height = Math.round(image.naturalHeight * factor);
    canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.75).split(',')[1];
  } finally { URL.revokeObjectURL(url); }
}

// ───────── Bausteine ─────────

const MACROS = [['protein', 'Protein', 'P', 4], ['fat', 'Fett', 'F', 9], ['carbs', 'Kohlenhydrate', 'KH', 4]];
const tiles = (n) => `<div class="tiles">${MACROS.map(([k, title]) =>
  `<div><small><i class="dot ${k}"></i>${title}</small><b>${gram(n[k])}</b><span>g</span></div>`).join('')}</div>`;
const macros = (n) => `<div class="macros num">${MACROS.map(([k, , short]) =>
  `<span><i class="dot ${k}"></i>${short} ${gram(n[k])}</span>`).join('')}</div>`;
const nutrition = (n) => `<div><span class="big">${whole(n.kcal)}</span><span class="kcal">kcal</span></div>${tiles(n)}`;
function macroBar(n) {
  const total = MACROS.reduce((t, [k, , , f]) => t + n[k] * f, 0);
  return `<div class="bar" aria-hidden="true">${total > 0 ? MACROS.filter(([k]) => n[k] > 0).map(([k, , , f]) =>
    `<i class="${k}" style="flex:${n[k] * f / total}"></i>`).join('') : ''}</div>`;
}
const kcalCell = (n) => `<span class="r num"><b>${whole(n.kcal)}</b><small>kcal</small></span>`;
const infoRow = (title, value) => `<div class="row"><span class="grow">${title}</span><span class="sec num">${value}</span></div>`;
const numberRow = (title, id, value, unit, macro) => `<label class="row">${macro ? `<i class="dot ${macro}"></i>` : ''}
  <span class="grow">${title}</span><input class="v num" id="${id}" inputmode="decimal" autocomplete="off" placeholder="0" value="${esc(value)}"><span class="u">${unit}</span></label>`;
const nutrientRows = (base) => numberRow('Kalorien', 'kcal', base ? inputText(base.kcal) : '', 'kcal')
  + MACROS.map(([k, title]) => numberRow(title, k, base ? inputText(base[k]) : '', 'g', k)).join('');
const readNutrients = (el) => Object.fromEntries(['kcal', 'protein', 'fat', 'carbs'].map((k) => [k, parse($(`#${k}`, el).value) ?? 0]));
/** Leere Makro-Felder zählen als 0, unlesbare Eingaben sperren das Speichern. */
const nutrientsValid = (el) => parse($('#kcal', el).value) !== null
  && MACROS.every(([k]) => { const v = $(`#${k}`, el).value.trim(); return !v || parse(v) !== null; });

let toastTimer;
function toast(message) {
  $('.toast')?.remove();
  document.body.append(html(`<div class="toast" role="status">${esc(message)}</div>`));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('.toast')?.remove(), 2600);
}

/** Kleiner Dialog mit einem Feld. onOK darf false liefern, dann bleibt er offen. */
function promptDialog({ title, text, value = '', placeholder = '', mode = 'decimal', ok, onOK }) {
  const box = document.createElement('div');
  box.append(html(`<div class="shade top2"></div><form class="dialog" role="dialog" aria-modal="true" aria-label="${esc(title)}">
    <b>${esc(title)}</b><p>${esc(text)}</p><input inputmode="${mode}" autocomplete="off" placeholder="${esc(placeholder)}" value="${esc(value)}" aria-label="${esc(title)}">
    <div class="two"><button type="button" class="secondary">Abbrechen</button><button class="primary">${esc(ok)}</button></div></form>`));
  document.body.append(box);
  const input = $('input', box);
  input.focus(); input.select();
  const close = () => box.remove();
  $('.secondary', box).onclick = close;
  $('.shade', box).onclick = close;
  $('form', box).onsubmit = (e) => { e.preventDefault(); if (onOK(input.value.trim()) !== false) close(); };
}

// ───────── Sheets mit Navigation ─────────

let stack = [];
const topView = () => stack[stack.length - 1];

/** Öffnet eine Ansicht: im offenen Sheet als nächste Seite, sonst als neues Sheet. */
function show({ title, left, right, foot, cleanup, resume }) {
  const layer = $('#layer'), first = !stack.length;
  if (first) {
    layer.className = '';
    layer.replaceChildren(html('<div class="shade"></div><section class="sheet" role="dialog" aria-modal="true"></section>'));
    $('.shade', layer).onclick = closeSheet;
  }
  const previous = topView();
  previous?.cleanup?.();
  const el = html(`<div class="view${first ? '' : ' push'}">
    <div class="head"><span>${first ? (left ? `<button class="hl">${left}</button>` : '') : `<button class="hl" aria-label="Zurück">${icon('back')}</button>`}</span>
    <b>${title}</b><span>${right ? `<button class="hr strong"${right.label ? ` aria-label="${right.label}"` : ''}>${right.html}</button>` : ''}</span></div>
    <div class="body"></div>${foot ? `<div class="foot-act"><button class="primary">${foot}</button></div>` : ''}</div>`).firstChild;
  const view = { el, cleanup, resume };
  if (previous) previous.el.inert = true;
  stack.push(view);
  $('.sheet', layer).append(el);
  $('.hl', el)?.addEventListener('click', first ? closeSheet : back);
  if (right) $('.hr', el).addEventListener('click', right.act);
  dragToClose($('.head', el));
  return el;
}
function back() {
  const view = stack.pop();
  view.cleanup?.();
  view.el.remove();
  topView().el.inert = false;
  topView().resume?.();
}
function closeSheet() {
  if (!stack.length) return;
  topView().cleanup?.();
  stack = [];
  document.activeElement?.blur();
  const layer = $('#layer');
  layer.className = 'closing';
  const content = [...layer.children];
  setTimeout(() => { content.forEach((c) => c.remove()); }, 260);
}
function dragToClose(head) {
  let start = null, moved = 0;
  const sheet = $('.sheet');
  head.addEventListener('pointerdown', (e) => { if (!e.target.closest('button')) { start = e.clientY; moved = 0; head.setPointerCapture(e.pointerId); } });
  head.addEventListener('pointermove', (e) => {
    if (start === null) return;
    moved = Math.max(0, e.clientY - start);
    sheet.style.transition = 'none';
    sheet.style.transform = `translateY(${moved}px)`;
  });
  const end = () => { if (start === null) return; start = null; sheet.style.transition = ''; sheet.style.transform = ''; if (moved > 110) closeSheet(); };
  head.addEventListener('pointerup', end);
  head.addEventListener('pointercancel', end);
}

// ───────── Tagesansicht ─────────

let selected = dayKey();
let lastToday = selected;

function renderHome() {
  const entries = data.entries.filter((e) => e.day === selected);
  const creatine = data.creatine.find((c) => c.day === selected);
  const streak = streakOf(data.entries.map((e) => e.day));
  const total = sum(entries), home = $('#home'), scroll = home.scrollTop;
  home.replaceChildren(html(`
    <div class="top"><button class="flame ${streak.loggedToday ? 'on' : ''}" aria-label="Serie: ${days(streak.current)}">${icon('flame')}<span class="num">${streak.current}</span></button>
      <span class="grow"></span>${selected !== dayKey() ? '<button class="today">Heute</button>' : ''}
      <button class="cal-b" aria-label="Tag wählen">${icon('calendar')}</button><button class="set" aria-label="Einstellungen">${icon('gear')}</button></div>
    <h1>${dayTitle(selected, { weekday: 'short', day: 'numeric', month: 'short' })}</h1>
    <section class="card summary"><div class="sec">Kalorien</div><div><span class="big">${whole(total.kcal)}</span><span class="kcal">kcal</span></div>${macroBar(total)}${tiles(total)}</section>
    <div class="card"><button class="row creatine" aria-pressed="${!!creatine}"><span class="${creatine ? 'acc' : 'sec'}" style="display:flex">${icon(creatine ? 'check' : 'circle')}</span>
      <span class="grow">Creatin genommen</span>${creatine ? `<span class="sec num">${clock(creatine.ts)}</span>` : ''}</button></div>
    ${entries.length ? `<div class="label">${entries.length} Lebensmittel</div><div class="card">${entries.map((e) => `
      <div class="swipe"><button class="act rep" tabindex="-1">Nochmal</button><button class="act del" tabindex="-1">Löschen</button>
      <button class="row"><span class="grow"><span class="t clip" style="display:block">${esc(e.name)}${e.source === 'ai' ? ' <span class="sec">✦</span>' : ''}</span>
        <span class="s clip" style="display:block">${esc([amountText(e.amount, e.unit), e.brand, clock(e.ts)].filter(Boolean).join(' · '))}</span>${macros(eaten(e))}</span>${kcalCell(eaten(e))}</button></div>`).join('')}</div>`
    : `<div class="empty">${icon('food')}<b>Noch nichts erfasst</b>Scanne einen Barcode, suche ein Lebensmittel oder fotografiere dein Essen.</div>`}`));
  home.scrollTop = scroll;
  $('.flame', home).onclick = historyView;
  $('.cal-b', home).onclick = calendarView;
  $('.set', home).onclick = settingsView;
  if ($('.today', home)) $('.today', home).onclick = () => goTo(dayKey());
  $('.creatine', home).onclick = () => change((s) => (creatine ? s('creatine').delete(selected) : s('creatine').put({ day: selected, ts: timestampFor(selected) })));
  home.querySelectorAll('.swipe').forEach((el, i) => swipeRow(el, entries[i]));
}

function goTo(day) { selected = day; $('#home').scrollTop = 0; renderHome(); }

/** Links wischen: Löschen. Rechts wischen: Nochmal. Antippen: Bearbeiten. */
function swipeRow(el, entry) {
  const row = $('.row', el);
  let x0 = null, y0 = 0, dx = 0, open = 0, dragging = false, suppress = false;
  const place = (x) => {
    row.style.transform = x ? `translateX(${x}px)` : '';
    el.classList.toggle('l', x < 0); el.classList.toggle('r', x > 0);
  };
  const remove = () => change((s) => s('entries').delete(entry.id));
  const repeat = () => logFoods([[fromEntry(entry), entry.amount]], selected);
  row.addEventListener('pointerdown', (e) => { x0 = e.clientX; y0 = e.clientY; dx = open; dragging = false; suppress = false; });
  row.addEventListener('pointermove', (e) => {
    if (x0 === null) return;
    const mx = e.clientX - x0;
    if (!dragging) {
      if (Math.abs(mx) < 10 || Math.abs(mx) < Math.abs(e.clientY - y0)) return;
      dragging = suppress = true;
      el.classList.add('drag');
      row.setPointerCapture(e.pointerId);
    }
    dx = open + mx;
    place(dx);
  });
  const end = () => {
    if (x0 === null) return;
    x0 = null;
    if (!dragging) return;
    el.classList.remove('drag');
    const far = el.offsetWidth * 0.55;
    if (dx < -far) return remove();
    if (dx > far) { place(open = 0); return repeat(); }
    place(open = dx < -44 ? -88 : dx > 44 ? 88 : 0);
  };
  row.addEventListener('pointerup', end);
  row.addEventListener('pointercancel', end);
  row.addEventListener('click', () => {
    if (suppress) { suppress = false; return; }
    if (open) { place(open = 0); return; }
    editView(entry);
  });
  $('.del', el).onclick = remove;
  $('.rep', el).onclick = repeat;
}

// ───────── Suche und Menge ─────────

const foodText = (food, last) => esc([food.brand, last
  ? `${amountText(food.lastAmount, food.unit)} · ${whole(eaten(food, food.lastAmount).kcal)} kcal`
  : `${whole(food.base.kcal)} kcal ${perLabel(food.unit)}`].filter(Boolean).join(' · '));
const foodCell = (food, last) => `<span class="grow"><span style="display:block">${esc(food.name)}</span><span class="s clip" style="display:block">${foodText(food, last)}</span></span>`;

function searchView() {
  const day = selected;
  let token = 0, timer, remote = { state: 'idle', items: [] };
  const el = show({ title: 'Hinzufügen', left: 'Fertig', cleanup: () => document.activeElement?.blur() });
  $('.body', el).before(html(`<label class="search">${icon('search')}<input type="search" enterkeyhint="search" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="Lebensmittel suchen" aria-label="Lebensmittel suchen"></label>`));
  const input = $('.search input', el);
  const query = () => input.value.trim();

  const list = (title, foods, last) => foods.length ? `<div class="label">${title}</div><div class="card" data-list="${title}">${foods.map((f) => last
    ? `<div class="row"><button class="grow open" style="text-align:left">${foodCell(f, true)}</button><button class="acc quick" aria-label="${esc(f.name)} hinzufügen" style="padding:8px">${icon('plus')}</button></div>`
    : `<button class="row open">${foodCell(f)}<span class="chev">${icon('chev')}</span></button>`).join('')}</div>` : '';

  function render() {
    const q = query(), all = recents();
    const recent = q ? all.filter((f) => plain(`${f.name} ${f.brand}`).includes(plain(q))).slice(0, 8) : all.slice(0, 40);
    const common = q ? searchCommon(q) : [];
    const manual = `<button class="row link manual">${icon('pencil')}<span class="grow">${q ? `„${esc(q)}“ manuell eintragen` : 'Manuell eintragen'}</span></button>`;
    const products = { idle: '', loading: '<div class="row sec"><span class="spin"></span>Suche Produkte …</div>', failed: '<div class="row sec">Open Food Facts ist gerade nicht erreichbar.</div>', done: remote.items.length ? '' : '<div class="row sec">Keine Produkte gefunden.</div>' }[remote.state];
    $('.body', el).replaceChildren(html((q
      ? `<div class="card" style="margin-top:4px">${apiKey ? `<button class="row link ai">${icon('spark')}<span class="grow">„${esc(q)}“ mit KI schätzen</span></button>` : ''}${manual}</div>`
      : '') + (recent.length ? list('Zuletzt verwendet', recent, true) + (q ? '' : '<div class="foot">Mit + direkt in der zuletzt gegessenen Menge hinzufügen.</div>')
      : q ? '' : '<div class="foot">Hier erscheinen deine zuletzt gegessenen Lebensmittel.</div>')
      + list('Grundnahrungsmittel', common)
      + (q && products ? `<div class="label">Produkte (Open Food Facts)</div><div class="card">${products}</div>` : q ? list('Produkte (Open Food Facts)', remote.items) : '')
      + (q ? '' : `<div class="card" style="margin-top:22px">${manual}</div>`)));
    const foods = [...recent, ...common, ...(q && remote.state === 'done' ? remote.items : [])];
    on(el, '.body .open', (_, i) => amountView(foods[i], day));
    on(el, '.body .quick', async (button, i) => {
      if (button.disabled) return;
      button.disabled = true;
      if (await logFoods([[recent[i], suggested(recent[i])]], day)) button.innerHTML = icon('check');
      setTimeout(() => { button.innerHTML = icon('plus'); button.disabled = false; }, 1300);
    });
    $('.manual', el).onclick = () => manualView({ name: q, day });
    if ($('.ai', el)) $('.ai', el).onclick = () => aiView({ text: q, day });
  }
  input.addEventListener('input', () => {
    const q = query(), mine = ++token;
    clearTimeout(timer);
    remote = { state: q.length >= 2 ? 'loading' : 'idle', items: [] };
    render();
    if (q.length < 2) return;
    timer = setTimeout(async () => {
      let result;
      try { result = { state: 'done', items: await searchProducts(q) }; } catch { result = { state: 'failed', items: [] }; }
      if (mine === token && el.isConnected) { remote = result; render(); }
    }, 450);
  });
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') input.blur(); });
  render();
  input.focus({ preventScroll: true });
}

function amountView(food, day) {
  const start = suggested(food), unit = food.unit;
  const options = unit === 'Portion' ? [['½', 0.5], ['1', 1], ['2', 2]] : [];
  if (unit !== 'Portion') {
    if (food.servingSize) options.push([`${food.servingLabel || '1 Portion'} (${F1.format(food.servingSize)} ${unit})`, food.servingSize]);
    if (food.lastAmount && food.lastAmount !== food.servingSize) options.push([`Zuletzt ${F1.format(food.lastAmount)} ${unit}`, food.lastAmount]);
    for (const v of [50, 100, 150, 200, 250]) if (!options.some((o) => o[1] === v)) options.push([`${v} ${unit}`, v]);
  }
  const el = show({ title: 'Menge', left: 'Abbrechen', foot: 'Hinzufügen' });
  $('.body', el).append(html(`<h1 style="font-size:24px">${esc(food.name)}${food.brand ? `<div class="sec" style="font-size:17px;font-weight:400">${esc(food.brand)}</div>` : ''}</h1>
    <div class="label">Menge</div><div class="card"><label class="amount"><input class="num" inputmode="decimal" autocomplete="off" aria-label="Menge" value="${inputText(start)}"><span class="sec">${unit === 'Portion' ? 'Portion(en)' : unit}</span></label>
    <div class="chips">${options.map((o) => `<button>${esc(o[0])}</button>`).join('')}</div></div>
    <div class="label">Für diese Menge</div><div class="card mid result"></div>
    <div class="label">Nährwerte ${perLabel(unit)}</div><div class="card">${infoRow('Kalorien', `${whole(food.base.kcal)} kcal`)}${MACROS.map(([k, t]) => infoRow(t, `${gram(food.base[k])} g`)).join('')}${food.barcode ? infoRow('Barcode', esc(food.barcode)) : ''}</div>`));
  const input = $('.amount input', el), button = $('.primary', el);
  const update = () => {
    const amount = positive(input.value), n = eaten(food, amount || 0);
    $('.result', el).innerHTML = nutrition(n);
    button.disabled = !amount;
    button.textContent = amount ? `Hinzufügen · ${whole(n.kcal)} kcal` : 'Hinzufügen';
    el.querySelectorAll('.chips button').forEach((b, i) => b.classList.toggle('on', options[i][1] === amount));
  };
  input.oninput = update;
  on(el, '.chips button', (_, i) => { input.value = inputText(options[i][1]); update(); });
  button.onclick = async () => {
    button.disabled = true;
    if (await logFoods([[food, positive(input.value)]], day)) closeSheet(); else update();
  };
  update();
  input.focus({ preventScroll: true });
  input.setSelectionRange(0, 99);
}

function manualView({ name = '', barcode = null, day }) {
  let mode = 'per100', unit = 'g';
  const el = show({ title: 'Manuell eintragen', left: 'Abbrechen', foot: 'Hinzufügen' });
  $('.body', el).append(html(`<div class="card"><label class="row"><input class="wide" id="name" autocomplete="off" placeholder="Name" value="${esc(name)}"></label><label class="row"><input class="wide" id="brand" autocomplete="off" placeholder="Marke (optional)"></label></div>
    <div class="card" style="margin-top:20px"><div class="seg mode"><button class="on">pro 100 g/ml</button><button>Gesamt</button></div>
    <div class="row per"><span class="grow">Gegessen</span><input class="v num" id="amount" inputmode="decimal" autocomplete="off" value="100" aria-label="Menge"><div class="seg unit" style="margin:0;width:88px"><button class="on">g</button><button>ml</button></div></div></div>
    <div class="foot hint"></div><div class="label">Nährwerte</div><div class="card">${nutrientRows()}</div><div class="label">Ergebnis</div><div class="card mid result"></div>
    ${barcode ? `<div class="card" style="margin-top:20px">${infoRow('Barcode', esc(barcode))}</div><div class="foot">Beim nächsten Scan wird dieses Produkt automatisch erkannt.</div>` : ''}`));
  const button = $('.primary', el), amount = () => (mode === 'total' ? 1 : positive($('#amount', el).value));
  const update = () => {
    $('.per', el).hidden = mode === 'total';
    $('.per', el).style.display = mode === 'total' ? 'none' : '';
    $('.hint', el).textContent = mode === 'total' ? 'Nährwerte für alles, was du gegessen hast.' : 'Nährwerte wie auf der Verpackung, bezogen auf 100 g bzw. 100 ml.';
    $('.result', el).innerHTML = nutrition(scale(readNutrients(el), mode === 'total' ? 1 : (amount() || 0) / 100));
    button.disabled = !($('#name', el).value.trim() && amount() && nutrientsValid(el));
  };
  const segment = (selector, act) => on(el, `${selector} button`, (b, i) => { [...b.parentNode.children].forEach((c) => c.classList.toggle('on', c === b)); act(i); update(); });
  segment('.mode', (i) => { mode = i ? 'total' : 'per100'; });
  segment('.unit', (i) => { unit = i ? 'ml' : 'g'; });
  el.addEventListener('input', update);
  button.onclick = async () => {
    button.disabled = true;
    const food = { name: $('#name', el).value.trim(), brand: $('#brand', el).value.trim(), unit: mode === 'total' ? 'Portion' : unit, base: readNutrients(el), barcode, source: 'manual' };
    if (await logFoods([[food, amount()]], day)) closeSheet(); else update();
  };
  update();
  $(name ? '#kcal' : '#name', el).focus({ preventScroll: true });
}

function editView(entry) {
  const el = show({ title: 'Eintrag', left: 'Abbrechen', right: { html: 'Sichern', act: save } });
  const time = new Date(entry.ts);
  $('.body', el).append(html(`<div class="card mid result"></div><div class="card" style="margin-top:20px"><label class="row"><input class="wide t" id="name" autocomplete="off" aria-label="Name" value="${esc(entry.name)}"></label>
    ${numberRow('Menge', 'amount', inputText(entry.amount), entry.unit === 'Portion' ? 'Port.' : entry.unit)}
    <label class="row"><span class="grow">Zeitpunkt</span><input id="time" type="datetime-local" max="${dayKey()}T23:59" value="${entry.day}T${pad(time.getHours())}:${pad(time.getMinutes())}"></label></div>
    <div class="label">Nährwerte ${perLabel(entry.unit)}</div><div class="card">${nutrientRows(entry.base)}</div>
    <div class="card" style="margin-top:22px"><button class="row red remove">Eintrag löschen</button></div>`));
  const amount = () => positive($('#amount', el).value), when = () => new Date($('#time', el).value).getTime();
  const update = () => {
    $('.result', el).innerHTML = nutrition(scale(readNutrients(el), (amount() || 0) / baseAmount(entry.unit)));
    $('.hr', el).disabled = !($('#name', el).value.trim() && amount() && nutrientsValid(el) && when());
  };
  async function save() {
    const minute = 60000;
    // Unveränderte Zeit behält ihre Sekunden, damit die Reihenfolge stimmt.
    const ts = Math.floor(entry.ts / minute) === Math.floor(when() / minute) ? entry.ts : when();
    const changed = { ...entry, name: $('#name', el).value.trim(), amount: amount(), base: readNutrients(el), ts, day: dayKey(new Date(ts)) };
    if (await change((s) => s('entries').put(changed))) closeSheet();
  }
  el.addEventListener('input', update);
  $('.remove', el).onclick = async () => { if (await change((s) => s('entries').delete(entry.id))) closeSheet(); };
  update();
}

// ───────── Barcode ─────────

let zxing;
/** Lädt die Barcode-Bibliothek erst beim ersten Scan. */
const loadZXing = () => zxing ??= new Promise((resolve, reject) => {
  const script = document.createElement('script');
  script.src = 'vendor/zxing-reader.js';
  script.onload = () => {
    ZXingWASM.prepareZXingModule({ overrides: { locateFile: (path) => new URL(`vendor/${path}`, document.baseURI).href } });
    resolve(ZXingWASM);
  };
  script.onerror = () => { zxing = undefined; reject(new Error('Bibliothek nicht geladen')); };
  document.head.append(script);
});
const SCAN_OPTIONS = { formats: ['EAN13', 'EAN8', 'UPCA', 'UPCE', 'Code128', 'ITF'], tryHarder: true, maxNumberOfSymbols: 1 };

function scannerView() {
  const day = selected;
  let stream = null, run = 0;
  const stop = () => { run++; stream?.getTracks().forEach((t) => t.stop()); stream = null; };
  const el = show({ title: 'Barcode', left: 'Abbrechen', right: { html: icon('keyboard'), label: 'Barcode eingeben', act: enter }, cleanup: stop, resume: start });
  $('.body', el).replaceWith(html('<div class="scan"><video playsinline muted></video><div class="frame"></div><div class="status" role="status"></div></div>'));
  const video = $('video', el), status = $('.status', el);

  async function start() {
    stop();
    const mine = run;
    status.innerHTML = '<b>Barcode ins Bild halten</b>';
    try {
      const got = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } } });
      if (mine !== run) return got.getTracks().forEach((t) => t.stop());
      stream = got;
      video.srcObject = got;
      await video.play();
    } catch {
      if (mine === run) problem('Kamera nicht verfügbar', 'Erlaube den Kamerazugriff oder gib die Nummer von Hand ein.', 'Nummer eingeben', enter);
      return;
    }
    let lib;
    try { lib = await loadZXing(); } catch { if (mine === run) problem('Scanner nicht geladen', 'Prüfe deine Internetverbindung.', 'Nummer eingeben', enter); return; }
    const canvas = document.createElement('canvas'), context = canvas.getContext('2d', { willReadFrequently: true });
    let candidate = null;
    while (mine === run) {
      if (video.videoWidth) {
        // Nur der mittlere Streifen, das ist schneller und trifft den Rahmen.
        const w = video.videoWidth, h = video.videoHeight, ch = Math.round(h * 0.5), f = Math.min(1, 1280 / w);
        canvas.width = Math.round(w * f); canvas.height = Math.round(ch * f);
        context.drawImage(video, 0, (h - ch) / 2, w, ch, 0, 0, canvas.width, canvas.height);
        let found = [];
        try { found = await lib.readBarcodes(context.getImageData(0, 0, canvas.width, canvas.height), SCAN_OPTIONS); } catch (e) { console.error(e); }
        if (mine !== run) return;
        const code = found.find((r) => r.isValid && /^\d{6,14}$/.test(r.text))?.text;
        // Erst zwei gleiche Treffer zählen, das verhindert Lesefehler.
        if (code && code === candidate) return lookup(code);
        if (code) candidate = code;
      }
      await new Promise((r) => setTimeout(r, 90));
    }
  }
  function problem(title, text, action, act) {
    status.replaceChildren(html(`<b>${title}</b><div class="sec">${esc(text)}</div><div class="two"><button class="secondary">Erneut scannen</button><button class="primary">${action}</button></div>`));
    $('.secondary', status).onclick = start;
    $('.primary', status).onclick = act;
  }
  function enter() {
    promptDialog({ title: 'Barcode eingeben', text: 'Die Nummer unter dem Strichcode', placeholder: 'z. B. 4000540000108', mode: 'numeric', ok: 'Suchen',
      onOK: (code) => { if (!/^\d{6,14}$/.test(code)) { toast('Bitte nur die Ziffern eingeben.'); return false; } lookup(code); } });
  }
  async function lookup(code) {
    stop();
    const mine = run;
    // Schon einmal gegessen? Dann sofort und offline aus dem eigenen Verlauf.
    const known = data.entries.find((e) => e.barcode === code);
    if (known) return amountView(fromEntry(known), day);
    status.innerHTML = `<div style="display:flex;gap:10px;justify-content:center"><span class="spin"></span>Suche ${code} …</div>`;
    const manual = () => manualView({ barcode: code, day });
    try {
      const food = await fetchProduct(code);
      if (mine !== run) return;
      if (food) amountView(food, day); else problem('Produkt nicht gefunden', code, 'Manuell', manual);
    } catch { if (mine === run) problem('Keine Verbindung', 'Open Food Facts ist gerade nicht erreichbar.', 'Manuell', manual); }
  }
  start();
}

// ───────── KI ─────────

function pickPhoto() {
  if (!apiKey) return settingsView();
  const day = selected, input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/*';
  input.onchange = () => { if (input.files[0]) aiView({ photo: input.files[0], day }); };
  input.click();
}

function aiView({ photo, text, day }) {
  let items = [];
  const url = photo && URL.createObjectURL(photo);
  const el = show({ title: 'KI-Erkennung', left: 'Abbrechen', foot: 'Hinzufügen', cleanup: () => { if (url) URL.revokeObjectURL(url); } });
  $('.body', el).append(html(`${url ? `<img class="photo" src="${url}" alt="Dein Foto">` : `<div class="label">Beschreibung</div><div class="card"><div class="row">${esc(text)}</div></div>`}<div class="out"></div>`));
  const out = $('.out', el), foot = $('.foot-act', el), button = $('.primary', foot);
  const chosen = () => items.filter((i) => i.on && positive(i.amount));
  const update = () => {
    const total = chosen().reduce((t, i) => add(t, eaten(i, positive(i.amount))), zero());
    $('.result', out).innerHTML = nutrition(total);
    button.disabled = !chosen().length;
    button.textContent = chosen().length ? `${chosen().length} hinzufügen · ${whole(total.kcal)} kcal` : 'Hinzufügen';
  };
  async function run() {
    foot.style.display = 'none';
    out.innerHTML = '<div class="card" style="margin-top:20px"><div class="row sec"><span class="spin"></span>Erkenne Lebensmittel …</div></div>';
    try {
      items = (await analyze({ photo, text })).map((f) => {
        const known = f.amount > 0, total = { kcal: f.kcal, protein: f.protein, fat: f.fat, carbs: f.carbs };
        return { name: f.name, brand: '', source: 'ai', on: true, unit: known ? f.unit : 'Portion', base: known ? scale(total, 100 / f.amount) : total, amount: known ? inputText(Math.max(1, Math.round(f.amount))) : '1' };
      });
    } catch (error) {
      out.replaceChildren(html(`<div class="empty"><b>Das hat nicht geklappt</b>${esc(error.message)}<br><br><button class="primary">Erneut versuchen</button></div>`));
      $('button', out).onclick = run;
      return;
    }
    if (!items.length) { out.innerHTML = '<div class="empty"><b>Nichts erkannt</b>Versuche es mit einem anderen Foto oder trage es manuell ein.</div>'; return; }
    out.replaceChildren(html(`<div class="label">Zusammen</div><div class="card mid result"></div><div class="label">Erkannt</div><div class="card found">${items.map((i) => `
      <div class="row"><button class="acc pick" aria-label="${esc(i.name)} auswählen">${icon('check')}</button><span class="grow"><span class="t">${esc(i.name)}</span><span class="m"></span></span>
      <span class="r"><input class="v num pill" inputmode="decimal" aria-label="Menge ${esc(i.name)}" value="${i.amount}"> <span class="sec">${i.unit === 'Portion' ? 'Port.' : i.unit}</span><small class="num k"></small></span></div>`).join('')}</div>
      <div class="foot">KI-Schätzung – Mengen und Werte können abweichen. Tippe auf eine Menge, um sie anzupassen.</div>`));
    const rows = [...out.querySelectorAll('.found .row')];
    rows.forEach((row, n) => {
      const item = items[n];
      const draw = () => { const e = eaten(item, positive(item.amount) || 0); $('.m', row).innerHTML = macros(e); $('.k', row).textContent = `${whole(e.kcal)} kcal`; update(); };
      $('input', row).oninput = (e) => { item.amount = e.target.value; draw(); };
      $('.pick', row).onclick = (e) => { item.on = !item.on; e.currentTarget.innerHTML = icon(item.on ? 'check' : 'circle'); row.style.opacity = item.on ? 1 : 0.45; update(); };
      draw();
    });
    foot.style.display = '';
  }
  button.onclick = async () => {
    button.disabled = true;
    if (await logFoods(chosen().map(({ on: _, amount, ...food }) => [food, positive(amount)]), day)) closeSheet(); else update();
  };
  run();
}

// ───────── Verlauf, Gewicht, Kalender ─────────

const METRICS = [['kcal', 'kcal', 'kcal', 'var(--accent)'], ['protein', 'Protein', 'g', 'var(--blue)'], ['fat', 'Fett', 'g', 'var(--orange)'], ['carbs', 'KH', 'g', 'var(--purple)']];
const niceMax = (v) => { const p = 10 ** Math.floor(Math.log10(v || 1)); return [1, 2, 3, 4, 5, 8, 10].map((n) => n * p).find((n) => n >= v); };

function barChart(values, color) {
  const max = niceMax(Math.max(...values.map((v) => v.value), 1)), W = 340, H = 180, bottom = 158, top = 10, right = 40, step = (W - right) / values.length;
  const y = (v) => bottom - (v / max) * (bottom - top);
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Balkendiagramm der letzten 14 Tage">${[0, 0.5, 1].map((f) => `<path d="M0 ${y(max * f)}H${W - right}" stroke="var(--line)" stroke-width=".7"/><text x="${W - right + 6}" y="${y(max * f) + 4}">${F1.format(max * f)}</text>`).join('')}
    ${values.map((v, i) => `${v.value ? `<rect x="${i * step + 3}" y="${y(v.value)}" width="${step - 6}" height="${bottom - y(v.value)}" rx="4" fill="${color}"/>` : ''}<text x="${(i + 0.5) * step}" y="${H - 5}" text-anchor="middle">${dayDate(v.day).toLocaleDateString('de-DE', { weekday: 'narrow' })}</text>`).join('')}</svg>`;
}
function weightChart(points) {
  const W = 340, H = 150, right = 40, bottom = 126, top = 10, kg = points.map((p) => p.kg), t = points.map((p) => dayDate(p.day).getTime());
  const low = Math.floor(Math.min(...kg) * 2 - 0.5) / 2, high = Math.ceil(Math.max(...kg) * 2 + 0.5) / 2;
  const x = (v) => 5 + ((v - t[0]) / (t[t.length - 1] - t[0])) * (W - right - 10), y = (v) => bottom - ((v - low) / (high - low)) * (bottom - top);
  const short = (key) => dayDate(key).toLocaleDateString('de-DE', { day: 'numeric', month: 'short' });
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Gewichtsverlauf">${[low, (low + high) / 2, high].map((v) => `<path d="M0 ${y(v)}H${W - right}" stroke="var(--line)" stroke-width=".7"/><text x="${W - right + 6}" y="${y(v) + 4}">${F1.format(v)}</text>`).join('')}
    <polyline points="${points.map((p, i) => `${x(t[i])},${y(p.kg)}`).join(' ')}" fill="none" stroke="var(--accent)" stroke-width="2.2" stroke-linejoin="round"/>${points.map((p, i) => `<circle cx="${x(t[i])}" cy="${y(p.kg)}" r="3" fill="var(--accent)"/>`).join('')}
    <text x="0" y="${H - 5}">${short(points[0].day)}</text><text x="${W - right}" y="${H - 5}" text-anchor="end">${short(points[points.length - 1].day)}</text></svg>`;
}

function historyView() {
  let metric = 0;
  const el = show({ title: 'Verlauf', right: { html: 'Fertig', act: closeSheet }, resume: () => render() });
  function render() {
    const streak = streakOf(data.entries.map((e) => e.day)), creatine = streakOf(data.creatine.map((c) => c.day));
    const byDay = new Map();
    for (const e of data.entries) byDay.set(e.day, add(byDay.get(e.day) || zero(), eaten(e)));
    const today = dayKey(), cutoff = shiftDay(today, -89), latest = data.weights[0];
    const points = data.weights.filter((w) => w.day >= shiftDay(today, -90)).reverse();
    const list = [...byDay].filter(([d]) => d >= cutoff).sort((a, b) => (a[0] < b[0] ? 1 : -1));
    const [key, , unit, color] = METRICS[metric];
    const last14 = Array.from({ length: 14 }, (_, i) => shiftDay(today, i - 13)).map((day) => ({ day, value: byDay.get(day)?.[key] ?? 0, logged: byDay.has(day) }));
    const logged = last14.filter((d) => d.logged), average = logged.length ? logged.reduce((t, d) => t + d.value, 0) / logged.length : 0;
    const body = $('.body', el), scroll = body.scrollTop;
    body.replaceChildren(html(`<div class="card"><div class="row" style="padding:16px"><span style="color:${streak.current ? 'var(--orange)' : 'var(--sec)'};display:flex">${icon('flame').replace('class="i"', 'class="i" style="width:48px;height:48px"')}</span>
        <span class="grow"><b style="font-size:22px">${days(streak.current)} in Folge</b><span class="s" style="display:block">${streak.loggedToday ? 'Heute schon erfasst' : streak.current ? 'Erfasse heute etwas, um die Serie fortzusetzen' : 'Erfasse heute etwas, um eine Serie zu starten'}</span><small class="sec">Längste Serie: ${days(streak.longest)}</small></span></div>
        <div class="row"><span class="acc" style="display:flex">${icon('pill')}</span><span class="grow">Creatin</span><span class="sec">${days(creatine.current)} in Folge</span></div></div>
      <div class="label">Gewicht</div><div class="card">${latest ? `<div class="row"><span class="grow mid" style="padding:0"><span class="big">${FW.format(latest.kg)}</span><span class="kcal">kg</span></span><span class="s">${dayTitle(latest.day)}</span></div>${points.length > 1 ? `<div class="chart">${weightChart(points)}</div>` : ''}` : '<div class="row sec">Noch kein Gewicht eingetragen.</div>'}
        <button class="row link weigh">${icon('plus')}<span>Gewicht eintragen</span></button>${latest ? `<button class="row all"><span class="grow">Alle Einträge</span><span class="sec">${data.weights.length}</span><span class="chev">${icon('chev')}</span></button>` : ''}</div>
      <div class="label">Letzte 14 Tage</div><div class="card"><div class="seg">${METRICS.map((m, i) => `<button class="${i === metric ? 'on' : ''}">${m[1]}</button>`).join('')}</div><div class="chart">${barChart(last14, color)}</div>${infoRow('Ø pro erfasstem Tag', `${whole(average)} ${unit}`)}</div>
      <div class="label">Tage</div><div class="card">${list.map(([d, n]) => `<button class="row day"><span class="grow">${dayTitle(d)}${macros(n)}</span>${kcalCell(n)}</button>`).join('') || '<div class="row sec">Noch keine Einträge.</div>'}</div>`));
    body.scrollTop = scroll;
    on(body, '.seg button', (_, i) => { metric = i; render(); });
    on(body, '.day', (_, i) => { goTo(list[i][0]); closeSheet(); });
    if (latest) $('.all', body).onclick = weightsView;
    $('.weigh', body).onclick = () => promptDialog({ title: 'Gewicht eintragen', text: 'Dein Gewicht von heute in kg', value: latest ? inputText(latest.kg) : '', placeholder: 'kg', ok: 'Sichern', onOK: (value) => {
      const kg = parse(value);
      if (!(kg >= 20 && kg <= 400)) { toast('Bitte ein Gewicht zwischen 20 und 400 kg eingeben.'); return false; }
      change((s) => s('weights').put({ day: dayKey(), ts: Date.now(), kg })).then(render);
    } });
  }
  render();
}

function weightsView() {
  const el = show({ title: 'Gewicht' });
  const render = () => {
    $('.body', el).replaceChildren(html(data.weights.length ? `<div class="card">${data.weights.map((w) => `<div class="row"><span class="grow">${dayTitle(w.day)}</span><span class="sec num">${FW.format(w.kg)} kg</span><button class="red" style="padding:6px 0">Löschen</button></div>`).join('')}</div>` : '<div class="empty"><b>Keine Einträge</b></div>'));
    on(el, '.body button', async (_, i) => { await change((s) => s('weights').delete(data.weights[i].day)); render(); });
  };
  render();
}

function calendarView() {
  let [year, month] = selected.split('-').map(Number);
  const el = show({ title: 'Tag wählen', left: 'Heute', right: { html: 'Fertig', act: closeSheet } });
  $('.hl', el).addEventListener('click', () => goTo(dayKey()));
  const logged = new Set(data.entries.map((e) => e.day)), today = dayKey();
  const render = () => {
    const first = new Date(year, month - 1, 1, 12), count = new Date(year, month, 0, 12).getDate(), offset = (first.getDay() + 6) % 7;
    const key = (d) => `${year}-${pad(month)}-${pad(d)}`;
    $('.body', el).replaceChildren(html(`<div class="card"><div class="calhead"><span class="grow">${first.toLocaleDateString('de-DE', { month: 'long', year: 'numeric' })}</span><button aria-label="Voriger Monat">${icon('back')}</button><button aria-label="Nächster Monat" ${key(1).slice(0, 7) >= today.slice(0, 7) ? 'disabled' : ''}>${icon('chev')}</button></div>
      <div class="cal">${['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map((d) => `<small>${d}</small>`).join('')}${'<span></span>'.repeat(offset)}${Array.from({ length: count }, (_, i) => key(i + 1)).map((k, i) => `<button class="${k === selected ? 'on' : ''} ${logged.has(k) ? 'has' : ''}" ${k > today ? 'disabled' : ''}>${i + 1}</button>`).join('')}</div></div><div class="foot">Ein Punkt markiert Tage mit Einträgen.</div>`));
    on(el, '.calhead button', (_, i) => { const d = new Date(year, month - 1 + (i ? 1 : -1), 1); year = d.getFullYear(); month = d.getMonth() + 1; render(); });
    on(el, '.cal button', (_, i) => { goTo(key(i + 1)); closeSheet(); });
  };
  render();
}

// ───────── Einstellungen und Backup ─────────

function settingsView() {
  const el = show({ title: 'Einstellungen', right: { html: 'Fertig', act: closeSheet } });
  function render() {
    $('.body', el).replaceChildren(html(`<div class="label">Backup</div><div class="card"><button class="row link export"><span class="grow">Backup speichern</span></button><button class="row link import"><span class="grow">Backup einlesen</span></button></div>
      <div class="foot">Deine Einträge liegen nur auf diesem Gerät. Löschst du die App vom Home-Bildschirm, sind sie weg. Sichere deshalb ab und zu ein Backup. Der API-Schlüssel ist darin nicht enthalten.</div>
      <div class="label">KI-Erkennung</div><div class="card">${apiKey ? '<div class="row"><span class="grow">API-Schlüssel</span><span class="acc">Gespeichert</span></div><button class="row red forget">Schlüssel entfernen</button>'
      : '<label class="row"><input class="wide key" type="password" autocomplete="off" placeholder="sk-ant-…" aria-label="API-Schlüssel"></label><button class="row link save">Schlüssel speichern</button><a class="row link" href="https://platform.claude.com/settings/keys" target="_blank" rel="noopener">API-Schlüssel erstellen</a>'}</div>
      <div class="foot">Für Foto- und Texterkennung brauchst du einen eigenen Claude-API-Schlüssel. Er wird im Speicher dieser App abgelegt und nur an Anthropic geschickt. Setze dort am besten ein Ausgabenlimit. Pro Erkennung fallen etwa 1–2 Cent an. Scannen und Suchen gehen ohne Schlüssel.</div>
      <div class="label">Datenquellen</div><div class="card"><a class="row link" href="https://world.openfoodfacts.org" target="_blank" rel="noopener">Open Food Facts</a></div>
      <div class="foot">Produktdaten von Open Food Facts (ODbL). Grundnahrungsmittel sind Richtwerte, KI-Werte sind Schätzungen.</div><div class="foot" style="text-align:center;margin-top:26px">Keine Werbung. Keine Ziele. Nur deine Zahlen.</div>`));
    $('.export', el).onclick = exportBackup;
    $('.import', el).onclick = importBackup;
    const store = async (value) => {
      if (await change((s) => (value ? s('settings').put({ key: 'apiKey', value }) : s('settings').delete('apiKey')))) { apiKey = value; render(); }
    };
    if (apiKey) $('.forget', el).onclick = () => store(null);
    else $('.save', el).onclick = () => { const v = $('.key', el).value.trim(); if (/^[\x21-\x7e]{20,}$/.test(v)) store(v); else toast('Das sieht nicht nach einem API-Schlüssel aus.'); };
  }
  render();
}

async function exportBackup() {
  const content = JSON.stringify({ app: 'kalorien', version: 1, entries: data.entries, creatine: data.creatine, weights: data.weights });
  const file = new File([content], `kalorien-backup-${dayKey()}.json`, { type: 'application/json' });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return; } catch (error) { if (error.name === 'AbortError') return; }
  }
  const url = URL.createObjectURL(file), link = document.createElement('a');
  link.href = url; link.download = file.name; link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

const isNumber = (v) => typeof v === 'number' && isFinite(v) && v >= 0;
const isText = (v) => typeof v === 'string';
const isDay = (v) => isText(v) && /^\d{4}-\d\d-\d\d$/.test(v);
/** Prüft ein Backup vollständig, bevor irgendetwas gespeichert wird. */
function checkBackup(b) {
  return b?.app === 'kalorien' && b.version === 1 && [b.entries, b.creatine, b.weights].every(Array.isArray)
    && b.entries.every((e) => isText(e.id) && isText(e.name) && isText(e.brand) && isDay(e.day) && isNumber(e.ts) && isNumber(e.amount)
      && ['g', 'ml', 'Portion'].includes(e.unit) && ['barcode', 'search', 'ai', 'manual'].includes(e.source)
      && e.base && ['kcal', 'protein', 'fat', 'carbs'].every((k) => isNumber(e.base[k]))
      && (e.servingSize === null || isNumber(e.servingSize)) && (e.servingLabel === null || isText(e.servingLabel)) && (e.barcode === null || isText(e.barcode)))
    && b.creatine.every((c) => isDay(c.day) && isNumber(c.ts)) && b.weights.every((w) => isDay(w.day) && isNumber(w.ts) && isNumber(w.kg));
}
/** Ergänzt vorhandene Daten. Gleiche Einträge werden ersetzt, doppelt entsteht nichts. */
async function restore(backup) {
  if (!checkBackup(backup)) { toast('Das ist kein gültiges Kalorien-Backup.'); return false; }
  const ok = await change((s) => {
    backup.entries.forEach((e) => s('entries').put(e));
    backup.creatine.forEach((c) => s('creatine').put(c));
    backup.weights.forEach((w) => s('weights').put(w));
  });
  if (ok) toast(`${backup.entries.length} Einträge eingelesen.`);
  return ok;
}
function importBackup() {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.json,application/json';
  input.onchange = async () => {
    let backup = null;
    try { backup = JSON.parse(await input.files[0].text()); } catch { /* restore meldet den Fehler */ }
    if (await restore(backup)) closeSheet();
  };
  input.click();
}

// ───────── Start ─────────

async function start() {
  const bar = $('#addbar');
  bar.append(html([['scan', 'Scannen'], ['search', 'Suchen'], ['camera', 'Foto']].map(([i, t]) => `<button>${icon(i)}${t}</button>`).join('')));
  try {
    db = await openDB();
    await reload();
    apiKey = (await readAll('settings')).find((s) => s.key === 'apiKey')?.value ?? null;
  } catch (error) {
    console.error(error);
    bar.remove();
    $('#home').append(html('<div class="empty"><b>Kein Speicher verfügbar</b>Öffne die App nicht im privaten Modus und starte sie neu.</div>'));
    return;
  }
  const actions = [scannerView, searchView, pickPhoto];
  on(bar, 'button', (_, i) => actions[i]());
  renderHome();
  navigator.storage?.persist?.();
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden || !db) return;
  const today = dayKey();
  if (today !== lastToday) { if (selected === lastToday) selected = today; lastToday = today; }
  renderHome();
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('.dialog')) closeSheet(); });

// Hält den Bestätigen-Knopf über der Bildschirmtastatur.
const viewport = window.visualViewport;
const fitKeyboard = () => {
  const height = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop);
  document.documentElement.style.setProperty('--kb', `${height > 60 ? height : 0}px`);
};
viewport?.addEventListener('resize', fitKeyboard);
viewport?.addEventListener('scroll', fitKeyboard);

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(console.error);
start();
