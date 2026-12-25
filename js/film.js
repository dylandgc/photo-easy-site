// 첫 화면: 공간에 놓인 S자 길을 따라 필름 띠를 가는 조각으로 나눠 그린다.
const FILM = { white: ['#121212', '#ffb02e'], black: ['#63381f', '#ffc27a'], yellow: ['#141414', '#f3c40f'], leather: ['#14110d', '#e0a94e'] };
class Film {
  constructor(el, mood, pos = 0) { this.el = el; this.mood = mood; this.tex = new Map(); this.pos = pos; this.size(); }
  /** 사진이 여러 장 한꺼번에 도착해도 화면마다 한 번만 다시 그림 */
  later() { this.raf ||= requestAnimationFrame(() => { this.raf = 0; this.draw(); }); }
  size() {
    const w = this.w = this.el.clientWidth, h = this.h = this.el.clientHeight, k = this.k = Math.min(devicePixelRatio || 1, 2.5);
    this.el.width = w * k; this.el.height = h * k; this.tex.clear();
    const H = this.H = Math.min(h * .66, w * .86), band = this.band = H * .075; this.F = Math.min((H - band * 2) * 1.12, w * .74);
    const X = w / 2 - 6, Z = 60, pts = [];
    // 앞 줄: 살짝 둥글게 나온 곡면
    for (let a = 0; a <= 90; a += 2) { const t = a * Math.PI / 180; pts.push([X * Math.sin(t), 0, Z * (1 - Math.cos(t))]); }
    // 오른쪽 끝에서 뒤로 돌아 왼쪽 아래로 빠져나감
    const rise = (h - H) / 2, B = [[X, 0, Z], [X * 1.02, rise * .12, Z + 120], [X * .62, rise * .75, 300], [-X * 2.3, rise * 2.75, 330]];
    for (let i = 1; i <= 90; i++) { const t = i / 90, u = 1 - t; pts.push([0, 1, 2].map(n => u * u * u * B[0][n] + 3 * u * u * t * B[1][n] + 3 * u * t * t * B[2][n] + t * t * t * B[3][n])); }
    let s = 0; const half = pts.map((p, i) => { if (i) s += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1], p[2] - pts[i - 1][2]); return [s, ...p]; });
    // 위쪽은 점대칭
    this.path = [...half.slice(1).reverse().map(([q, x, y, z]) => [-q, -x, -y, z]), ...half];
    this.draw();
  }
  at(s) { // 길 위 s 지점의 화면 자리
    const P = this.path; let a = 0, b = P.length - 1; while (b - a > 1) { const m = (a + b) >> 1; P[m][0] <= s ? a = m : b = m; }
    const t = (s - P[a][0]) / (P[b][0] - P[a][0] || 1), q = i => P[a][i] + (P[b][i] - P[a][i]) * t, z = q(3), k = 900 / (900 + z);
    return { x: this.w / 2 + q(1) * k, y: this.h / 2 + q(2) * k, k, z };
  }
  frame(i) {
    if (this.tex.has(i)) return this.tex.get(i);
    const M = MONTHS[((i % 24) + 24) % 24], name = M && lead(M.y + '.' + M.m, M.pics), im = M && load(name);
    if (im && !ready(im)) { im.addEventListener('load', () => { this.tex.delete(i); this.later(); }, { once: true }); }
    const [base, ink] = FILM[this.mood], F = this.F, H = this.H, b = this.band;
    const c = canvas(F, H, g => {
      g.fillStyle = base; g.fillRect(0, 0, F, H);
      const n = 12, st = F / n; g.fillStyle = '#dfe1e1';
      for (let j = 0; j < n; j++) for (const y of [b * .2, H - b * .8]) { g.beginPath(); g.roundRect(st * (j + .24), y, st * .52, b * .6, 2); g.fill(); }
      g.save(); g.beginPath(); g.roundRect(4, b + 1, F - 8, H - b * 2 - 2, 3); g.clip();
      const pic = im && (ready(im) ? im : ready(PRE[name]) && PRE[name]);
      if (pic) cover(g, pic, 4, b, F - 8, H - b * 2); else { g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(4, b, F - 8, H - b * 2); }
      g.restore();
      if (M) { const t = `${M.y}. ${M.m}`; g.font = `700 ${clamp(b * .66, 10, 14)}px sans-serif`; const w = g.measureText(t).width + 10; g.fillStyle = base; g.fillRect(12, H - b, w, b); g.fillStyle = ink; g.textBaseline = 'middle'; g.fillText(t, 17, H - b / 2); }
    }, this.k);
    this.tex.set(i, c); // 사진이 오기 전의 빈 칸도 담아 두고, 오면 그 칸만 다시 만듦
    if (this.tex.size > 16) for (const q of this.tex.keys()) if (Math.abs(q - i) > 7) this.tex.delete(q);
    return c;
  }
  draw(pos = this.pos) {
    this.pos = pos; const g = this.el.getContext('2d'), { F, H, k } = this; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.el.width, this.el.height);
    const S0 = this.path[0][0], S1 = this.path[this.path.length - 1][0], N = 36, dw = F / N, L = [];
    const i0 = Math.floor(S0 / F + pos + .5) , i1 = Math.ceil(S1 / F + pos + .5);
    for (let i = i0; i < i1; i++) for (let j = 0; j < N; j++) {
      const s = (i - pos - .5) * F + j * dw; if (s < S0 || s + dw > S1) continue;
      const a = this.at(s), b = this.at(s + dw); if (Math.max(a.x, b.x) < -4 || Math.min(a.x, b.x) > this.w + 4) continue; L.push([a, b, i, j]);
    }
    L.sort((p, q) => (q[0].z - p[0].z));
    for (const [a, b, i, j] of L) {
      // 조각의 좌우 끝을 화면 픽셀에 딱 맞춰 이음매가 보이지 않게 함
      const xa = Math.round(a.x * k), xb = Math.round(b.x * k); if (xa === xb) continue;
      const t = this.frame(i), sw = t.width / N, kk = (a.k + b.k) / 2, slope = Math.abs(b.x - a.x) / (dw * kk);
      g.setTransform((xb - xa) / dw, k * (b.y - a.y) / dw, 0, k * kk, xa, k * (a.y - H / 2 * kk));
      g.drawImage(t, j * sw, 0, sw, t.height, 0, 0, dw, H);
      // 비스듬할수록, 뒤로 갈수록 사진을 어둡게
      const dark = a.z < 76 ? (1 - slope) * .55 : .34 + (1 - Math.min(slope, 1)) * .4;
      if (dark > .02) { g.globalAlpha = dark; g.fillStyle = '#0b0a08'; g.fillRect(0, this.band, dw, H - this.band * 2); g.globalAlpha = 1; }
    }
  }
  hit(x, y) { const X = this.F / 2, Y = this.H / 2; return Math.abs(y - this.h / 2) > Y ? 0 : Math.abs(x - this.w / 2) < X ? 'mid' : Math.sign(x - this.w / 2); }
}
