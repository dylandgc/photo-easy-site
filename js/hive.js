// 장소 화면. 같은 크기의 육각 칸을 화면에 빈틈 없이 깔고, 묶음마다 이웃한 칸을 한 덩어리로 차지한다.
// 한 덩어리는 사진 한 장이 이어져 보이고, 다이얼을 돌리면 칸들이 옮겨 가 다음 단계의 덩어리로 맞물린다.
const smooth = t => t * t * (3 - 2 * t), Y3 = Math.sqrt(3) / 2;
let ITEMS, LEVELS;
function usePlaces(k) {
  LEVELS = PLACES[k].levels; const leaf = (spot, n, land) => ({ spot, n, land, pics: spot[6], get pic() { return lead(spot[0], spot[6]); } });
  ITEMS = [...TOWNS.map(([a, b, c, n, pics]) => leaf([a, b, c, SIDO[c][0], 0, 0, pics], n)), ...(k === 'away' ? LANDS.map(([c, city, n, kinds, x, y, pics]) => leaf([city, c, c, c, x, y, pics], n, c)) : [])];
}
const MOST = [21, 16]; // 동네·시군구는 사진 많은 곳만 올림
const FRONT = { 수도권: '여의동', 국내: '경포동', 한국: '경포동' }; // 직접 고른 대표가 있는 묶음의 예시
/** 단계별 묶음. sum 사진 수, kinds 가짓수, at 지도 위치, each면 칸마다 다른 사진(해외) */
function groupsOf(l) {
  const id = ITEMS.map((_, i) => i), home = id.filter(i => !ITEMS[i].land), out = id.filter(i => ITEMS[i].land), S = i => SIDO[ITEMS[i].spot[2]], add = (a, k) => a.reduce((s, v) => s + v[k], 0), G = [];
  const mean = (ids, k) => ids.reduce((s, i) => s + S(i)[k] * S(i)[1], 0) / ids.reduce((s, i) => s + S(i)[1], 0), put = (name, ids, sum, kinds, at, each) => G.push({ name, ids: [...ids].sort((a, b) => (ITEMS[b].spot[0] === FRONT[name]) - (ITEMS[a].spot[0] === FRONT[name]) || ITEMS[b].n - ITEMS[a].n), sum, kinds, at, each });
  const by = k => { const m = new Map(); home.forEach(i => { const n = ITEMS[i].spot[k]; (m.get(n) || m.set(n, []).get(n)).push(i); }); return [...m]; };
  const kr = Object.values(SIDO), lands = LANDS.reduce((s, q) => [s[0] + q[2], s[1] + q[3]], [0, 0]);
  if (l < 2) by(l).sort((a, b) => ITEMS[b[1][0]].n - ITEMS[a[1][0]].n).slice(0, MOST[l]).forEach(([n, ids]) => put(n, ids, ids.reduce((s, i) => s + ITEMS[i].n, 0), 1, [S(ids[0])[3], S(ids[0])[4]]));
  if (l === 2) by(2).forEach(([n, ids]) => put(n, ids, SIDO[n][1], SIDO[n][2], [SIDO[n][3], SIDO[n][4]]));
  if (l === 3) by(3).forEach(([n, ids]) => { const q = kr.filter(v => v[0] === n); put(n, ids, add(q, 1), add(q, 2), [q.reduce((s, v) => s + v[3], 0) / q.length, q.reduce((s, v) => s + v[4], 0) / q.length]); });
  if (l === 4) put('국내', home, add(kr, 1), add(kr, 2), [.4, .2]);
  if (l < 5 && out.length) put('해외', out, lands[0], l < 2 ? 3 : LANDS.length, [1, .95], true);
  if (l === 5) { put('한국', home, add(kr, 1), add(kr, 2), [.8, .3]); out.forEach(i => { const q = LANDS.find(q => q[0] === ITEMS[i].land); put(q[0], [i], q[2], q[3], [q[4], q[5]]); }); }
  return G;
}
class Hive {
  constructor(el) { this.el = el; this.t = 0; this.pick = null; this.img = new Map(); this.groups = LEVELS.map((_, l) => groupsOf(l)); this.total = this.groups.at(-1).reduce((s, g) => s + g.sum, 0); this.lay = []; this.go = []; }
  /** 처음 여는 준비. 단계마다 쉬어 가며 계산해 화면이 멈추지 않게 하고, 보일 단계부터 그림 */
  async open(t) {
    const rest = () => new Promise(r => setTimeout(r)); this.fit(); this.lay[t] = this.plan(this.groups[t]); this.draw(t);
    for (let l = 0; l < LEVELS.length; l++) if (l !== t) { await rest(); this.lay[l] = this.plan(this.groups[l]); }
    for (let l = 0; l < LEVELS.length - 1; l++) { await rest(); this.go[l] = this.match(this.lay[l], this.lay[l + 1]); }
    this.ahead(t);
  }
  fit() { const w = this.w = this.el.clientWidth, h = this.h = this.el.clientHeight, k = this.k = Math.min(devicePixelRatio || 1, 2); this.el.width = w * k; this.el.height = h * k; }
  size() {
    this.fit(); this.lay = this.groups.map(gs => this.plan(gs)); this.go = LEVELS.slice(1).map((_, l) => this.match(this.lay[l], this.lay[l + 1])); this.draw();
  }
  /** 칸 크기를 정하고, 사진 수와 가짓수를 반씩 본 비중대로 칸을 나눈 뒤 이웃한 칸끼리 덩어리로 묶음 */
  plan(gs) {
    let c = 4, W, R, N, best; const need = gs.length > 1 ? gs.length + Math.min(8, gs.length) : 1;
    for (; ; c++) { W = this.w / c; R = Math.max(2, Math.round((this.h / W - 1.155) / Y3 + 1)); N = R * c - Math.floor(R / 2); if (N >= need || c > 8) break; }
    const sy = this.h / (((R - 1) * Y3 + 1.1547) * W), gap = (a, b) => Math.hypot(a[0] - b[0], (a[1] - b[1]) / sy);
    const y0 = W * .5774 * sy, cell = [], bleed = [];
    for (let r = -1; r <= R; r++) for (let q = 0; q <= c; q++) { const odd = Math.abs(r) % 2, x = (q + (odd ? 0 : .5)) * W, y = y0 + r * Y3 * W * sy; if (x > this.w + 1) continue; (r < 0 || r === R || x < W * .4 || x > this.w - W * .4 ? bleed : cell).push([x, y]); }
    const near = cell.map(a => cell.flatMap((b, j) => { const d = gap(a, b); return d > 1 && d < W * 1.1 ? [j] : []; }));
    // 비중: 사진 수와 가짓수의 제곱근을 반씩. 아무리 적어도 한 칸
    const A = gs.reduce((s, g) => s + Math.sqrt(g.sum), 0), B = gs.reduce((s, g) => s + Math.sqrt(g.kinds), 0), want = gs.map(g => (Math.sqrt(g.sum) / A + Math.sqrt(g.kinds) / B) / 2 * cell.length), n = want.map(v => Math.max(1, Math.round(v)));
    for (let s; (s = n.reduce((a, b) => a + b, 0)) !== cell.length;) { const up = s < cell.length; let k = -1; n.forEach((v, i) => { if ((up || v > 1) && (k < 0 || (up ? want[i] - v > want[k] - n[k] : v - want[i] > n[k] - want[k]))) k = i; }); n[k] += up ? 1 : -1; }
    const own = this.settle(gs, n, cell, near, W), L = { W, sy, cell, bleed, gs, own, near }; L.edge = bleed.map(p => { let k = 0; cell.forEach((q, i) => { if (gap(q, p) < gap(cell[k], p) - .5) k = i; }); return k; });
    gs.forEach((g, i) => { g.cells = own.flatMap((o, j) => o === i ? [j] : []); const m = g.cells.reduce((s, j) => [s[0] + cell[j][0] / g.cells.length, s[1] + cell[j][1] / g.cells.length], [0, 0]), all = [...g.cells.map(j => cell[j]), ...bleed.filter((_, b) => own[L.edge[b]] === i)];
      // 이름 자리: 덩어리 가운데가 덩어리 안이면 거기, 아니면 가장 가까운 칸
      const k = g.cells.reduce((a, b) => gap(cell[a], m) <= gap(cell[b], m) ? a : b), row = y => g.cells.filter(j => Math.abs(cell[j][1] - y) < W * .3).length, inside = g.cells.length > 2 ? gap(cell[k], m) < W * .5 : row(m[1]) === 2;
      g.tag = inside && !g.each ? m : cell[k]; g.wide = g.each ? 1 : Math.max(1, row(g.tag[1])); if (!inside && g.wide > 1) { const r = g.cells.filter(j => Math.abs(cell[j][1] - g.tag[1]) < W * .3); g.tag = [r.reduce((s, j) => s + cell[j][0] / r.length, 0), g.tag[1]]; }
      const xs = all.map(p => p[0]), ys = all.map(p => p[1]); g.box = [Math.max(0, Math.min(...xs) - W / 2), Math.max(0, Math.min(...ys) - W * .58), Math.min(this.w, Math.max(...xs) + W / 2), Math.min(this.h, Math.max(...ys) + W * .58)]; });
    return L;
  }
  /** 큰 덩어리부터 지도 위치 가까이에 뭉쳐 놓기를 여러 번 해 보고, 가장 반듯한 것을 고름 */
  settle(gs, n, cell, near, W) {
    let seed = 7, best, top = -Infinity; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, home = gs.map(g => [g.at[0] * this.w, g.at[1] * this.h]), far = (j, p) => Math.hypot(cell[j][0] - p[0], cell[j][1] - p[1]) / W, order = gs.map((_, i) => i).sort((a, b) => n[b] - n[a]);
    for (let go = 0; go < 160; go++) {
      const own = cell.map(() => -1); let score = 0;
      for (const i of order) {
        if (n[i] === 1) break; const mine = [], free = cell.flatMap((_, j) => own[j] < 0 ? [j] : []); let s = free[0], low = Infinity; for (const j of free) { const v = far(j, home[i]) + rnd() * 1.6 + near[j].filter(k => own[k] < 0).length * .1; if (v < low) low = v, s = j; }
        for (let q = s; ;) { own[q] = i; mine.push(q); if (mine.length === n[i]) break; const m = mine.reduce((a, j) => [a[0] + cell[j][0] / mine.length, a[1] + cell[j][1] / mine.length], [0, 0]); let hi = -Infinity; q = -1;
          for (const j of new Set(mine.flatMap(j => near[j]))) if (own[j] < 0) { const v = near[j].filter(k => own[k] === i).length * 1.2 - far(j, m) * 1.3 + (6 - near[j].filter(k => own[k] < 0).length) * .22 + rnd() * .5; if (v > hi) hi = v, q = j; }
          if (q < 0) break; }
        score += mine.reduce((a, j) => a + near[j].filter(k => own[k] === i).length, 0) - far(mine[0], home[i]) * 1.2 - (n[i] - mine.length) * 40;
      }
      // 한 칸짜리는 지도 위치에 가까운 빈칸으로
      const left = order.filter(i => !own.includes(i)); let free = cell.flatMap((_, j) => own[j] < 0 ? [j] : []);
      const pairs = left.flatMap(i => free.map(j => [far(j, home[i]), i, j])).sort((a, b) => a[0] - b[0]), done = new Set(); for (const [d, i, j] of pairs) if (!done.has(i) && own[j] < 0) own[j] = i, done.add(i), score -= d * .5;
      own.forEach((o, j) => { if (o < 0) own[j] = own[near[j].find(k => own[k] >= 0) ?? 0]; });
      if (score > top) top = score, best = own;
    }
    return best;
  }
  /** 두 단계의 칸 짝짓기: 같은 곳의 사진이 든 칸끼리, 가까운 것부터. 남는 칸은 가장 가까운 같은 묶음 칸과 겹쳐 둠(합쳐지거나 갈라짐) */
  match(A, B) {
    const all = L => [...L.cell.map((p, j) => [p, j]), ...L.bleed.map((p, b) => [p, L.edge[b]])].map(([p, j]) => { const g = L.gs[L.own[j]], one = g.each && g.ids[g.cells.indexOf(j) % g.ids.length], pic = g.each ? one : g.ids[0]; return { x: p[0], y: p[1] / L.sy, own: L.own[j], j, pic, has: g.each ? [one] : g.ids, box: g.each ? null : g.box }; });
    const a = all(A), b = all(B), S = b.map(q => new Set(q.has)), P = [];
    a.forEach((p, i) => b.forEach((q, j) => P.push([Math.hypot(p.x - q.x, p.y - q.y) + (p.has.some(v => S[j].has(v)) ? 0 : 1e4), i, j]))); P.sort((p, q) => p[0] - q[0]);
    const from = new Set(), to = new Set(), M = []; for (const [d, i, j] of P) if (d < 1e4 && !from.has(i) && !to.has(j)) from.add(i), to.add(j), M.push([i, j]);
    b.forEach((_, j) => { if (!to.has(j)) M.push([P.find(p => p[2] === j)[1], j]); }); a.forEach((_, i) => { if (!from.has(i)) M.push([i, P.find(p => p[1] === i)[2]]); });
    return M.map(([i, j], k) => ({ a: a[i], b: b[j], i, j, late: k * 7 % 10 / 10 * .16, dx: Math.cos(k * 2.4) * .4, dy: Math.sin(k * 2.4) * .4 }));
  }
  /** 옮겨 가는 칸들의 경계. 언제나 가장 가까운 칸이 그 자리를 채우므로 도중에도 틈이 없다. 멈추면 정확히 육각형 */
  cells(M, u, sy) {
    const P = M.map(m => { const v = smooth(clamp((u - m.late) / .84, 0, 1)); return { m, v, x: m.a.x + (m.b.x - m.a.x) * v + m.dx, y: m.a.y + (m.b.y - m.a.y) * v + m.dy }; }), H = this.h / sy, w = this.w;
    P.forEach((p, i) => {
      let poly = [[0, 0, -1], [w, 0, -1], [w, H, -1], [0, H, -1]], far = Infinity; const near = P.map((q, j) => [(q.x - p.x) ** 2 + (q.y - p.y) ** 2, j]).sort((a, b) => a[0] - b[0]);
      for (const [d, j] of near) { if (j === i) continue; if (d > far * 4) break; const q = P[j], nx = q.x - p.x, ny = q.y - p.y, c = (q.x * q.x + q.y * q.y - p.x * p.x - p.y * p.y) / 2, out = []; far = 0;
        for (let k = 0; k < poly.length; k++) { const s = poly[k], e = poly[(k + 1) % poly.length], a = s[0] * nx + s[1] * ny - c, b = e[0] * nx + e[1] * ny - c; if (a <= 0) out.push(s); if (a <= 0 !== b <= 0) { const t = a / (a - b); out.push([s[0] + (e[0] - s[0]) * t, s[1] + (e[1] - s[1]) * t, a <= 0 ? j : s[2]]); } }
        poly = out; for (const s of poly) far = Math.max(far, (s[0] - p.x) ** 2 + (s[1] - p.y) ** 2); if (!poly.length) break; }
      p.poly = poly;
    }); return P;
  }
  /** 움직일 때 쓰는 줄인 사진. 원본을 매번 줄이지 않으려고 한 번만 만들어 둠 */
  small(pic) {
    let c = this.img.get(pic); if (c) return c; const im = load(pic); if (!ready(im)) return ready(PRE[pic]) ? PRE[pic] : null; const w = im.naturalWidth, h = im.naturalHeight, z = Math.min(1, 460 / Math.min(w, h)); if (z > .9) return im;
    c = document.createElement('canvas'); c.width = w * z; c.height = h * z; c.naturalWidth = c.width; c.naturalHeight = c.height; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); this.img.set(pic, c); return c;
  }
  /** 멈춰 있을 때 옆 단계 그림과 줄인 사진을 미리 만들어 둠 */
  ahead(l) { clearTimeout(this.idle); const todo = [l - 1, l + 1].filter(v => this.lay[v]).flatMap(v => [() => this.sheet(v), ...this.lay[v].gs.flatMap(q => (q.each ? q.ids : [q.ids[0]]).map(i => () => this.small(ITEMS[i].pic)))]), step = () => { const f = todo.shift(); if (f && this.el.isConnected) { f(); this.idle = setTimeout(step, 8); } }; this.idle = setTimeout(step, 120); }
  path(g, x, y, s, sy = 1) { for (let i = 0; i < 6; i++) { const a = Math.PI / 3 * i - Math.PI / 2; g[i ? 'lineTo' : 'moveTo'](x + s * .5774 * Math.cos(a), y + s * .5774 * sy * Math.sin(a)); } g.closePath(); }
  /** 한 단계의 완성된 그림(이름 빼고). 한 번 그려 두고 다시 씀 */
  sheet(l) {
    const key = l + ':' + this.lay[l].gs.map(g => ITEMS[g.ids[0]].pic).join(), old = this.lay[l].sheet; if (old?.key === key) return old.c;
    const L = this.lay[l], c = document.createElement('canvas'), g = c.getContext('2d'); let whole = true; c.width = this.el.width; c.height = this.el.height; g.scale(this.k, this.k);
    const photo = (pic, x, y, w, h) => { const im = load(pic); if (ready(im)) cover(g, im, x, y, w, h); else { whole = false; if (ready(PRE[pic])) cover(g, PRE[pic], x, y, w, h); else { g.fillStyle = '#c9cecf'; g.fillRect(x, y, w, h); } im.addEventListener('load', () => { L.sheet = null; clearTimeout(this.wait); this.wait = setTimeout(() => this.draw(), 30); }, { once: true }); } };
    const spots = i => [...L.gs[i].cells.map(j => [...L.cell[j], j]), ...L.bleed.flatMap((p, b) => L.own[L.edge[b]] === i ? [[...p, L.edge[b]]] : [])];
    L.gs.forEach((q, i) => {
      const P = spots(i), [x0, y0, x1, y1] = q.box;
      if (q.each) P.forEach(([x, y, j]) => { g.save(); g.beginPath(); this.path(g, x, y, L.W + .6, L.sy); g.clip(); photo(ITEMS[q.ids[q.cells.indexOf(j) % q.ids.length]].pic, x - L.W * .58, y - L.W * .58, L.W * 1.16, L.W * 1.16); g.restore(); });
      else { g.save(); g.beginPath(); P.forEach(([x, y]) => this.path(g, x, y, L.W + .6, L.sy)); g.clip(); photo(ITEMS[q.ids[0]].pic, x0, y0, x1 - x0, y1 - y0); g.restore(); }
    });
    // 덩어리 안쪽은 아주 옅은 선, 덩어리 사이는 또렷한 선
    const all = [...L.cell.map((p, j) => [...p, L.own[j]]), ...L.bleed.map((p, b) => [...p, L.own[L.edge[b]]])]; g.lineCap = 'round';
    for (const strong of [false, true]) { g.beginPath(); g.strokeStyle = strong ? '#eceeee' : 'rgba(255,255,255,.26)'; g.lineWidth = strong ? 2.4 : 1;
      all.forEach((a, i) => all.forEach((b, j) => { if (j <= i || Math.abs(Math.hypot(a[0] - b[0], (a[1] - b[1]) / L.sy) - L.W) > 1 || (a[2] !== b[2]) !== strong) return; const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = (b[1] - a[1]) / L.sy * .2887, dy = (a[0] - b[0]) * L.sy * .2887; g.moveTo(mx - dx, my - dy); g.lineTo(mx + dx, my + dy); })); g.stroke(); }
    if (whole) L.sheet = { key, c }; return c;
  }
  names(g, l, f) {
    const L = this.lay[l], F = getComputedStyle(document.body).fontFamily, big = document.body.classList.contains('big'); g.textAlign = 'center'; g.textBaseline = 'middle';
    L.gs.forEach(q => {
      const n = q.cells.length, y = q.tag[1], room = q.wide * L.W * (q.wide === 1 ? .9 : .84), off = this.pick && q.name !== this.pick; let x = q.tag[0], fs = Math.min(q.each ? 25 : n === 1 ? big ? 21 : 16 : n < 3 ? big ? 23 : 19 : n < 6 ? 24 : n < 12 ? 31 : 40, L.W * (n === 1 ? .3 : .6)), lines = [q.name];
      g.font = `800 ${fs}px ${F}`; const wide = g.measureText(q.name).width; if (wide > room) { if (n === 1 && q.name.length > 3 && room / wide < .86) { const h = Math.ceil(q.name.length / 2); lines = [q.name.slice(0, h), q.name.slice(h)]; } else fs *= room / wide; }
      g.font = `800 ${fs}px ${F}`; const half = Math.max(...lines.map(t => g.measureText(t).width)) / 2 + 8; x = clamp(x, Math.min(half, this.w / 2), Math.max(this.w - half, this.w / 2)); const s2 = Math.max(12, fs * .58), sub = n === 1 ? (L.W > 70 && lines.length < 2 ? num2(q.sum) + '장' : '') : q.each ? `${LANDS.length}개 나라` : q.kinds > 1 && n > 2 ? `${num2(q.kinds)}곳 ${num2(q.sum)}장` : num2(q.sum) + '장';
      g.globalAlpha = f * (off ? 0 : 1); const r = Math.max(L.W * .62, fs * 2.4), G = g.createRadialGradient(x, y, 0, x, y, r); G.addColorStop(0, 'rgba(0,0,0,.52)'); G.addColorStop(.55, 'rgba(0,0,0,.34)'); G.addColorStop(1, 'rgba(0,0,0,0)');
      g.save(); g.beginPath(); q.cells.forEach(j => this.path(g, ...L.cell[j], L.W - 2, L.sy)); g.clip(); g.fillStyle = G; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore();
      g.fillStyle = '#fff'; g.font = `800 ${fs}px ${F}`; const top = y - ((lines.length - 1) * fs * 1.08 + (sub ? s2 * 1.15 : 0)) / 2; lines.forEach((t, i) => g.fillText(t, x, top + i * fs * 1.08));
      if (sub) { let z = s2; g.font = `500 ${z}px ${F}`; const w2 = g.measureText(sub).width; if (w2 > room) g.font = `500 ${z *= room / w2}px ${F}`; g.fillText(sub, x, top + (lines.length - 1) * fs * 1.08 + fs * .55 + s2 * .68); }
    }); g.globalAlpha = 1;
  }
  draw(t = this.t) {
    this.t = t; const last = LEVELS.length - 1; t = clamp(t, 0, last); const g = this.el.getContext('2d'), k = this.k, near = Math.round(t), rest = Math.abs(t - near) < .004, f = 1 - clamp(Math.abs(t - near) / .22, 0, 1);
    g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, this.w, this.h); if (!this.lay.length) return;
    if (rest) {
      this.ahead(near);
      g.drawImage(this.sheet(near), 0, 0, this.w, this.h); const L = this.lay[near];
      if (this.pick) { g.beginPath(); [...L.cell.map((p, j) => [p, j]), ...L.bleed.map((p, b) => [p, L.edge[b]])].forEach(([p, j]) => { if (L.gs[L.own[j]].name !== this.pick) this.path(g, ...p, L.W + .5, L.sy); }); g.fillStyle = 'rgba(236,238,238,.8)'; g.fill(); }
    } else {
      clearTimeout(this.idle); const l = Math.min(Math.floor(t), last - 1), u = t - l, A = this.lay[l], B = this.lay[l + 1], sy = A.sy + (B.sy - A.sy) * u, P = this.cells(this.go[l], u, sy);
      const photo = (q, L, p, b) => { const h = L.W * .58, [x0, y0, x1, y1] = q.box || [q.x - h, q.y * L.sy - h, q.x + h, q.y * L.sy + h], dx = p.x - q.x, dy = p.y * sy - q.y * L.sy, X = Math.min(x0 + dx, b[0]), Y = Math.min(y0 + dy, b[1]), im = this.small(ITEMS[q.pic].pic); if (im) cover(g, im, X, Y, Math.max(x1 + dx, b[2]) - X, Math.max(y1 + dy, b[3]) - Y); };
      for (const p of P) { if (p.poly.length < 3) continue; const xs = p.poly.map(s => s[0]), ys = p.poly.map(s => s[1] * sy), b = [Math.min(...xs) - 1, Math.min(...ys) - 1, Math.max(...xs) + 1, Math.max(...ys) + 1], k = clamp((p.v - .3) / .4, 0, 1);
        g.save(); g.beginPath(); p.poly.forEach((s, i) => g[i ? 'lineTo' : 'moveTo'](s[0], s[1] * sy)); g.closePath(); g.clip(); g.fillStyle = '#c9cecf'; g.fillRect(b[0], b[1], b[2] - b[0], b[3] - b[1]);
        const A1 = p.m.a, B1 = p.m.b, still = A1.pic === B1.pic && A1.box === B1.box && !A1.box; if (k < 1) photo(A1, A, p, b); if (k > 0 && !still) { g.globalAlpha = k; photo(p.m.b, B, p, b); } g.restore(); }
      // 선: 같은 묶음 사이는 옅게, 다른 묶음 사이는 또렷하게. 돌리는 만큼 이어서 바뀜
      g.lineCap = 'round'; P.forEach((p, i) => p.poly.forEach((s, k) => { const j = s[2]; if (j <= i) return; const q = P[j], e = p.poly[(k + 1) % p.poly.length], v = (p.v + q.v) / 2, on = (a, b, same) => same ? 0 : a === b ? .1 : 1, z = on(p.m.a.own, q.m.a.own, p.m.i === q.m.i) * (1 - v) + on(p.m.b.own, q.m.b.own, p.m.j === q.m.j) * v; if (z < .02) return;
        g.globalAlpha = Math.min(1, .2 + z) * Math.min(1, z * 10); g.strokeStyle = '#eceeee'; g.lineWidth = 1 + z * 1.4; g.beginPath(); g.moveTo(s[0], s[1] * sy); g.lineTo(e[0], e[1] * sy); g.stroke(); }));
      g.globalAlpha = 1;
    }
    if (f > 0) this.names(g, near, f);
  }
  find(x, y) { const L = this.lay[Math.round(clamp(this.t, 0, LEVELS.length - 1))]; let k = 0, d = Infinity; [...L.cell.map((p, j) => [p, j]), ...L.bleed.map((p, b) => [p, L.edge[b]])].forEach(([p, j]) => { const v = Math.hypot(p[0] - x, p[1] - y); if (v < d) d = v, k = j; }); return [L, k]; }
  on(x, y) { const [L, j] = this.find(x, y), g = L.gs[L.own[j]]; return { leaf: ITEMS[g.each ? g.ids[g.cells.indexOf(j) % g.ids.length] : g.ids[0]], x: L.cell[j][0], y: L.cell[j][1], s: L.W }; }
  hit(x, y) { const [L, j] = this.find(x, y); return L.gs[L.own[j]].name; }
  info(n) { return this.lay[Math.round(clamp(this.t, 0, LEVELS.length - 1))].gs.find(g => g.name === n); }
}
const num2 = n => n.toLocaleString('ko-KR');
