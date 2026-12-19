(() => {
const {games, players, asOf} = window.DATA;
const $ = s => document.querySelector(s), main = $('#main'), sheet = $('#sheet'), q = $('#q');
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const CT = {timeZone: 'America/Chicago'};
const fmt = (t, o) => new Date(t).toLocaleString('en-US', {...CT, ...o});
const time = t => fmt(t, {hour: 'numeric', minute: '2-digit'});
const dayKey = t => fmt(t, {year: 'numeric', month: 'numeric', day: 'numeric'});
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const byId = Object.fromEntries(players.map(p => [p.id, p]));
const gameOf = {}; games.forEach(g => [g.a, g.b].forEach(s => gameOf[s[0]] = g));
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');
const teamBySlug = Object.fromEntries(Object.keys(gameOf).map(t => [slug(t), t]));
const FULL = {'C.E. King': 'Sheldon C.E. King', 'Motley County': 'Matador Motley County', 'Smithson Valley': 'Comal Smithson Valley'};
const POS = {QB:'quarterbacks',RB:'running backs',WR:'receivers',TE:'tight ends',OT:'tackles',IOL:'interior linemen',Edge:'edge rushers',DL:'defensive linemen',LB:'linebackers',CB:'cornerbacks',S:'safeties',ATH:'athletes',LS:'long snappers'};
const POS1 = {QB:'Quarterback',RB:'Running back',WR:'Wide receiver',TE:'Tight end',OT:'Offensive tackle',IOL:'Interior offensive line',Edge:'Edge rusher',DL:'Defensive line',LB:'Linebacker',CB:'Cornerback',S:'Safety',ATH:'Athlete',LS:'Long snapper'};
const isC = p => !!p.status;
const onSide = (p, s) => !s || p.side === s || p.side === 'both';
const rank = (a, b) => (b.r || 0) - (a.r || 0) || (b.c || 0) - (a.c || 0) || b.offers.length - a.offers.length || a.name.localeCompare(b.name);
const stars = n => n ? `<span class="stars" role="img" aria-label="${n} stars">${'★'.repeat(n)}</span>` : '';

$('#nC').textContent = players.filter(isC).length;
$('#nU').textContent = players.filter(p => !isC(p)).length;
$('#asof').textContent = fmt(asOf, {month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit'}) + ' Central';

/* ---------- games ---------- */
function state(g) {
  const now = Date.now(), k = +new Date(g.t);
  if (g.a[2] != null) return {k: 'final', top: 'Final', sub: ''};
  if (now < k) {
    const m = Math.ceil((k - now) / 6e4), h = Math.floor(m / 60), d = Math.floor(h / 24);
    return {k: 'next', top: time(g.t), sub: 'Kicks off in ' + (d ? `${d}d ${h % 24}h` : h ? `${h}h ${m % 60}m` : `${m}m`)};
  }
  if (now < k + 36e5 * 3.5) return {k: 'live', top: 'Under way', sub: `Kicked off ${time(g.t)}`};
  return {k: 'wait', top: 'Played', sub: 'Score not added yet'};
}
function sideRow(g, s, o) {
  const pl = players.filter(p => p.team === s[0]), c = pl.filter(isC).length;
  const done = s[2] != null, won = done && s[2] > o[2];
  return `<button class="side ${done ? (won ? 'won' : 'lost') : ''}" data-team="${slug(s[0])}">
    <span class="tn">${esc(s[0])}<i>${won ? 'State champion' : s[1]}</i></span>
    <span class="rc">${pl.length ? `${c} committed, ${pl.length - c} uncommitted` : 'No 247Sports profiles'}</span>
    <span class="sc">${done ? s[2] : ''}</span></button>`;
}
function gameRow(g) {
  const s = state(g);
  return `<div class="game"><div class="div">${g.div}${g.note ? `<small>${g.note}</small>` : ''}</div>
    <div class="sides">${sideRow(g, g.a, g.b)}${sideRow(g, g.b, g.a)}</div>
    <div class="when"><b class="${s.k === 'live' ? 'live' : ''}">${s.top}</b><span>${s.sub || time(g.t) + ' kickoff'}</span></div></div>`;
}
function viewGames() {
  const days = {}; games.forEach(g => (days[dayKey(g.t)] ||= []).push(g));
  const today = dayKey(Date.now());
  const keys = Object.keys(days).sort((a, b) => (b === today) - (a === today) || new Date(b) - new Date(a));
  main.innerHTML = keys.map(k => {
    const gs = days[k], isT = k === today, open = gs.some(g => g.a[2] == null);
    return `<section class="day ${isT ? 'today' : ''}"><h2>${isT ? 'Today, ' : ''}${fmt(gs[0].t, {weekday: 'long', month: 'long', day: 'numeric'})}</h2>
      <p>${isT || open ? `AT&amp;T Stadium, Arlington. All times Central.${open ? ' <a href="https://www.maxpreps.com/tx/football/playoffs/">Live scores on MaxPreps</a>' : ''}` : 'AT&amp;T Stadium, Arlington'}</p>
      <div class="games">${gs.map(gameRow).join('')}</div></section>`;
  }).join('');
}

/* ---------- board ---------- */
const SPOTS = [['CB',9,25],['S',50,6],['LB',50,25],['DL',40,39],['Edge',74,39],
  ['OT',24,57],['IOL',50,57],['TE',76,57],['WR',9,68],['QB',50,74],['RB',66,88],['ATH',90,84],['LS',22,90]];
const O = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="15"/></svg>', X = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M7 7l26 26M33 7L7 33"/></svg>', A = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 6l15 27H5z" stroke-linejoin="round"/></svg>';
const kind = p => ['ATH', 'LS'].includes(p) ? 's' : ['CB', 'S', 'LB', 'DL', 'Edge'].includes(p) ? 'x' : 'o';
// The field is seen from behind the offense: things farther away (small v) are smaller and closer together.
const near = v => 1 / (1 + (1 - v / 100) * .3), far = near(0);
const at = (u, v) => [50 + (u - 50) * near(v) * 1.1, 100 - (1 - near(v)) / (1 - far) * 93];
const quad = (u1, v1, u2, v2) => [[u1, v1], [u2, v1], [u2, v2], [u1, v2]].map(([u, v]) => at(u, v).map(n => n.toFixed(2)).join()).join(' ');
const lines = (() => {
  let s = '';
  for (let i = 0; i < 12; i++) { const v = -17 + i * 13; s += `<polygon points="${quad(-12, Math.max(v, 0), 112, Math.max(v + 13, 0))}" fill="${i % 2 ? '#1a6b40' : '#13572f'}"/>`; }
  for (let i = 0; i < 12; i++) { const v = -4 + i * 13; if (v > 0) s += `<polygon points="${quad(-12, v - .25, 112, v + (i === 4 ? .9 : .25))}" fill="#fff" fill-opacity="${i === 4 ? .9 : .38}"/>`; }
  for (let v = 1; v < 102; v += 2.6) for (const u of [35, 62]) s += `<polygon points="${quad(u, v, u + 3, v + .4)}" fill="#fff" fill-opacity=".45"/>`;
  return `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${s}</svg><i class="lights"></i>`;
})();
const blank = () => ({side: '', pos: '', team: '', cls: '', sort: 'rating'});
let f = blank(), tab = 'games', list = [];

const pass = (p, skip) => (tab === 'committed') === isC(p) && (skip || (onSide(p, f.side) && (!f.pos || p.pos === f.pos))) && (!f.team || p.team === f.team) && (!f.cls || p.cls == f.cls);
const SORT = {rating: rank, name: (a, b) => a.name.split(' ')[1].localeCompare(b.name.split(' ')[1]), team: (a, b) => a.team.localeCompare(b.team) || rank(a, b),
  offers: (a, b) => b.offers.length - a.offers.length || rank(a, b), college: (a, b) => (a.college || '').localeCompare(b.college || '') || rank(a, b)};
const short = d => new Date(d + 'T12:00').toLocaleDateString('en-US', {month: 'short', day: 'numeric'});
const row = p => `<li><button class="row" data-player="${p.id}"><span class="pos ${p.side}" data-l="${p.pos}">${p.pos}</span>
  <span><span class="nm">${esc(p.name)}</span><small>${esc(p.team)}, ${p.cls}</small></span>
  <span>${isC(p) ? `<span class="to">${esc(p.college)}</span><small>${p.status} ${short(p.date)}</small>` : `<span class="to">${p.offers.length ? plural(p.offers.length, 'offer') : 'No offers listed'}</span><small>${p.ht}, ${p.wt} lb</small>`}</span>
  <span class="rt">${p.r ? `${p.r}<small>${stars(p.st)}</small>` : '<small>Not rated</small>'}</span></button></li>`;

function viewBoard() {
  const opt = (v, t, c) => `<option value="${esc(v)}" ${String(c) === String(v) ? 'selected' : ''}>${esc(t)}</option>`;
  const pool = players.filter(p => pass(p, true)); list = players.filter(p => pass(p)).sort(SORT[f.sort]);
  const teams = [...new Set(players.filter(p => (tab === 'committed') === isC(p)).map(p => p.team))].sort();
  const what = f.pos ? POS[f.pos] : f.side === 'offense' ? 'players on offense' : f.side === 'defense' ? 'players on defense' : 'players';
  const one = f.pos ? POS1[f.pos].toLowerCase() : what.replace('players', 'player');
  const dirty = f.side || f.pos || f.team || f.cls;
  main.innerHTML = `<div class="board"><div class="pick">
    <div class="seg" role="group" aria-label="Side of the ball">${[['', 'All'], ['offense', 'Offense'], ['defense', 'Defense']].map(([v, t]) => `<button data-side="${v}" aria-pressed="${f.side === v}">${t} ${pool.filter(p => onSide(p, v)).length}</button>`).join('')}</div>
    <div class="field ${f.side ? 'only-' + f.side : ''}" role="group" aria-label="Filter by position">${lines}${SPOTS.map(([p, x, y]) => { const n = pool.filter(z => z.pos === p).length, k = kind(p), [l, t] = at(x, y);
      return `<button class="spot ${k}" style="left:${l.toFixed(1)}%;top:${t.toFixed(1)}%;--s:${(.25 + .8 * near(y)).toFixed(2)}" data-pos="${p}" aria-pressed="${f.pos === p}" aria-label="${POS1[p]}, ${plural(n, 'player')}" ${n ? '' : 'disabled'}>${k === 'x' ? X : k === 'o' ? O : A}<span>${p} <b>${n}</b></span></button>`; }).join('')}</div>
  </div><div>
    <div class="filters"><label>Team<select data-f="team">${opt('', 'All teams', f.team)}${teams.map(t => opt(t, t, f.team)).join('')}</select></label>
      <label>Class<select data-f="cls">${opt('', 'All classes', f.cls)}${[2027, 2028, 2029].map(c => opt(c, c, f.cls)).join('')}</select></label>
      <label>Sort by<select data-f="sort">${opt('rating', '247Sports rating', f.sort)}${tab === 'committed' ? opt('college', 'College', f.sort) : ''}${opt('offers', 'Most offers', f.sort)}${opt('team', 'Team', f.sort)}${opt('name', 'Last name', f.sort)}</select></label></div>
    <div class="count" aria-live="polite"><h2>${list.length} ${tab} ${list.length === 1 ? one : what}</h2>${dirty ? '<button class="txt" data-clear>Clear filters</button>' : ''}</div>
    ${list.length ? `<ul class="rows">${list.map(row).join('')}</ul>` : `<div class="empty"><h3>No one matches those filters</h3><p>Try another position or team, or clear the filters to see all ${players.filter(p => (tab === 'committed') === isC(p)).length} ${tab} players.</p></div>`}
  </div></div>`;
}

/* ---------- search ---------- */
const hay = new Map(players.map(p => { const g = gameOf[p.team];
  return [p, ' ' + [p.name, p.team, FULL[p.team] || '', p.college || '', isC(p) ? 'committed commit ' + p.status : 'uncommitted undecided available', p.pos, POS1[p.pos], POS[p.pos], p.side === 'both' ? 'offense defense' : p.side, p.cls, g.div, g.div.replace(' Division', ' d').replace(/ /g, ''), p.st ? p.st + '-star' : 'unrated', {2027: 'senior', 2028: 'junior', 2029: 'sophomore'}[p.cls]].join(' ').toLowerCase().replace(/['’.]/g, '')]; }));
const STOP = new Set(['who', 'is', 'are', 'the', 'to', 'for', 'on', 'in', 'a', 'of', 'from', 'players', 'player', 'show', 'me', 'all', 'and', 'with', 'at', 'going', 'vs']);
function viewSearch(text) {
  const tk = text.toLowerCase().replace(/['’.?,]/g, '').split(/\s+/).filter(t => t && !STOP.has(t));
  const hit = h => tk.every(t => h.includes(' ' + t) || h.includes('-' + t));
  list = tk.length ? players.filter(p => hit(hay.get(p))).sort(rank) : [];
  const gs = tk.length ? games.filter(g => hit(' ' + [g.a[0], g.b[0], FULL[g.a[0]] || '', FULL[g.b[0]] || '', g.div, 'game kickoff time', fmt(g.t, {weekday: 'long'}), dayKey(g.t) === dayKey(Date.now()) ? 'today' : ''].join(' ').toLowerCase().replace(/[.]/g, ''))) : [];
  main.innerHTML = `<div class="res">${gs.length ? `<h2>${plural(gs.length, 'game')}</h2><div class="games" style="margin-bottom:28px">${gs.map(gameRow).join('')}</div>` : ''}
    ${list.length ? `<h2>${plural(list.length, 'player')}</h2><ul class="rows">${list.map(row).join('')}</ul>` : ''}
    ${!gs.length && !list.length ? `<div class="empty"><h3>Nothing matches “${esc(text)}”</h3><p>Search by player, high school, college, position, side of the ball, class year or game. For example, “Allen defense”, “4-star uncommitted” or “Baylor”.</p></div>` : ''}</div>`;
}

/* ---------- sheets ---------- */
const matchup = t => { const g = gameOf[t], me = g.a[0] === t ? g.a : g.b, op = me === g.a ? g.b : g.a, s = state(g);
  const r = me[2] != null ? `${me[2] > op[2] ? 'Won' : 'Lost'} ${Math.max(me[2], op[2])}-${Math.min(me[2], op[2])} against ${op[0]}` : `${s.k === 'next' ? 'Plays' : 'Playing'} ${op[0]}`;
  return {g, me, op, line: `${r}, ${fmt(g.t, {weekday: 'long', month: 'short', day: 'numeric'})} at ${time(g.t)} Central`}; };
const SH = {'Interceptions (DEF)': 'Interceptions', 'Passing Interceptions': 'Interceptions thrown', 'Interception Return for TD': 'Int. return TDs', 'Fumble Return for TD': 'Fumble return TDs', 'Reception Yards': 'Receiving yards', 'Rushing Attempts': 'Carries', 'Pass Attempts': 'Pass attempts', 'Pass Completions': 'Completions', 'Punt Return Touchdown': 'Punt return TDs', 'Kickoff Return Touchdowns': 'Kick return TDs', Safety: 'Safeties'};
const lab = k => SH[k] || (k.replace(/Touchdowns/, 'TDs').replace(/ ([A-Z])(?=[a-z])/g, (_, c) => ' ' + c.toLowerCase()));
const rk = v => v ? '#' + v : '–';

function playerSheet(p) {
  const m = matchup(p.team), i = list.indexOf(p);
  const rate = (n, v, st, r) => `<tr><th scope="row">${n} ${stars(st)}</th><td>${v}</td><td>${rk(r[0])}</td><td>${rk(r[1])}</td><td>${rk(r[2])}</td></tr>`;
  return `<div class="hd ${p.side}" data-pos-label="${p.pos}"><div class="ctl">${i >= 0 && list.length > 1 ? `<button data-go="${list[(i - 1 + list.length) % list.length].id}">Previous</button><button data-go="${list[(i + 1) % list.length].id}">Next</button>` : ''}<button class="x" data-close>Close</button></div>
    <h2 id="sheetTitle" tabindex="-1" autofocus>${esc(p.name)}</h2><p>${POS1[p.pos]}, ${p.ht}, ${p.wt} lb. Class of ${p.cls}.</p></div>
  <div class="bd">
    <section class="stat">${isC(p) ? `<strong>${esc(p.college)}</strong>${p.status} ${new Date(p.date + 'T12:00').toLocaleDateString('en-US', {month: 'long', day: 'numeric', year: 'numeric'})}` : `<strong>Uncommitted</strong>${p.offers.length ? plural(p.offers.length, 'offer') + ' listed on 247Sports' : 'No offers listed on 247Sports'}`}</section>
    <section><h3>State championship</h3><button class="link" data-team="${slug(p.team)}">${esc(p.team)}</button>, ${m.g.div}<br>${esc(m.line)}</section>
    <section><h3>Rating</h3>${p.r || p.c ? `<table class="rates"><thead><tr><th></th><th scope="col">Rating</th><th scope="col">National</th><th scope="col">Position</th><th scope="col">Texas</th></tr></thead><tbody>${p.r ? rate('247Sports', p.r, p.st, p.rk) : ''}${p.c ? rate('Composite', p.c.toFixed(4), p.cst, p.crk) : ''}</tbody></table>` : '247Sports has a profile for this player but has not rated him.'}</section>
    ${p.stats.length ? `<section><h3>Stats on 247Sports</h3>${p.stats.map(s => `<h4>${s.y} season</h4><dl class="season">${s.s.map(([k, v]) => `<div><dt>${lab(k)}</dt><dd>${Number(v).toLocaleString('en-US')}</dd></div>`).join('')}</dl>`).join('')}</section>` : ''}
    ${p.offers.length ? `<section><h3>${plural(p.offers.length, 'offer')}</h3><ul class="offers">${[...p.offers].sort((a, b) => (b === p.college) - (a === p.college) || a.localeCompare(b)).map(o => `<li class="${o === p.college ? 'pick1' : ''}">${esc(o)}</li>`).join('')}</ul></section>` : ''}
    <a class="btn" href="https://247sports.com/player/${p.id}/" target="_blank" rel="noopener">Open 247Sports profile</a></div>`;
}
function teamSheet(t) {
  const m = matchup(t), pl = players.filter(p => p.team === t).sort(rank); list = pl;
  const grp = (h, a) => a.length ? `<section><h3>${h}</h3><ul class="rows">${a.map(row).join('')}</ul></section>` : '';
  const G = (c, n) => ['offense', 'defense'].map(s => grp(`${n} on ${s}`, pl.filter(p => isC(p) === c && p.side === s))).join('') + grp(`${n}, athlete or specialist`, pl.filter(p => isC(p) === c && (p.side === 'both' || p.side === 'special')));
  return `<div class="hd"><div class="ctl"><button class="x" data-close>Close</button></div><h2 id="sheetTitle" tabindex="-1" autofocus>${esc(FULL[t] || t)}</h2><p>${m.g.div}, ${m.me[1]} entering the final.<br>${esc(m.line)}</p></div>
  <div class="bd">${pl.length ? G(true, 'Committed') + G(false, 'Uncommitted') : `<p>No players from ${esc(t)} in the classes of 2027 to 2029 have a Texas profile on 247Sports.</p>`}<button class="btn" data-team="${slug(m.op[0])}">See ${esc(m.op[0])}</button></div>`;
}
function open(html) { sheet.innerHTML = html; if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0; }

/* ---------- routing: #/tab?filters&player=… ---------- */
function write(extra = {}, push) {
  const u = new URLSearchParams(); if (tab !== 'games') for (const [k, v] of Object.entries(f)) if (v && !(k === 'sort' && v === 'rating')) u.set(k, v);
  for (const [k, v] of Object.entries(extra)) if (v) u.set(k, v);
  const s = u.toString(), h = `#/${tab}${s ? '?' + s : ''}`; try { if (h !== location.hash) history[push ? 'pushState' : 'replaceState'](null, '', h); } catch {}
}
function render() { if (q.value.trim()) viewSearch(q.value.trim()); else tab === 'games' ? viewGames() : viewBoard();
  document.querySelectorAll('[data-tab]').forEach(a => !q.value.trim() && a.dataset.tab === tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); }
function route() {
  const [, path = 'games', qs = ''] = location.hash.match(/^#\/([a-z]+)\??(.*)$/) || []; const u = new URLSearchParams(qs);
  tab = ['games', 'committed', 'uncommitted'].includes(path) ? path : 'games';
  f = blank(); for (const k in f) if (u.get(k)) f[k] = u.get(k);
  if (!SORT[f.sort] || (f.sort === 'college' && tab !== 'committed')) f.sort = 'rating';
  render(); const p = byId[u.get('player')], t = teamBySlug[u.get('school')];
  if (p) open(playerSheet(p)); else if (t) open(teamSheet(t)); else if (sheet.open) sheet.close();
}
document.addEventListener('click', e => {
  const b = e.target.closest('button,[data-tab],h1 a'); if (e.target === sheet) return sheet.close(); if (!b) return; const d = b.dataset;
  if (b.matches('[data-tab],h1 a')) { q.value = ''; e.preventDefault(); tab = d.tab || 'games'; f = blank(); write({}, true); render(); scrollTo(0, 0); return; }
  if ('close' in d) return sheet.close();
  if (d.player || d.go) { const p = byId[d.player || d.go]; open(playerSheet(p)); write({player: p.id}); return; }
  if (d.team) { open(teamSheet(teamBySlug[d.team])); write({school: d.team}); return; }
  let sel;
  if ('side' in d) { f.side = d.side; if (f.pos && !players.some(p => p.pos === f.pos && onSide(p, f.side))) f.pos = ''; sel = `[data-side="${d.side}"]`; }
  else if (d.pos) { f.pos = f.pos === d.pos ? '' : d.pos; const k = kind(d.pos); if (f.side && k !== 's' && (k === 'o') !== (f.side === 'offense')) f.side = ''; if (d.pos === 'LS') f.side = ''; sel = `[data-pos="${d.pos}"]`; }
  else if ('clear' in d) { f = {...blank(), sort: f.sort}; sel = '[data-side=""]'; } else return;
  viewBoard(); write(); $(sel)?.focus({preventScroll: true});
});
main.addEventListener('change', e => { const k = e.target.dataset.f; if (k) { f[k] = e.target.value; viewBoard(); write(); $(`[data-f=${k}]`).focus({preventScroll: true}); } });
q.addEventListener('input', () => { render(); scrollTo(0, 0); });
sheet.addEventListener('close', () => { write(); render(); });
addEventListener('popstate', route);
setInterval(() => { if (tab === 'games' && !q.value.trim() && !sheet.open && !main.contains(document.activeElement)) viewGames(); }, 30000);
route();
})();
