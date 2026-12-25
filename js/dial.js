// 다이얼: 판(고정) + 손잡이(회전). 손가락이 돌린 각도를 그대로 pos로 바꾼다.
const TAU = Math.PI * 2;
function disc(g, x, y, r, f) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = f; g.fill(); }
function lin(g, x0, y0, x1, y1, ...st) { const q = g.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => q.addColorStop(i / (st.length - 1), s)); return q; }
/** o: {mood, deg(한 칸 각도), labels[], at(i)=칸 각도, wrap, min, max, name, say(pos), onMove(pos)} */
class Dial {
  constructor(box, o) {
    Object.assign(this, o); this.pos = this.goal = o.pos; this.v = 0; this.hold = false;
    this.el = document.createElement('canvas'); this.el.className = 'dial'; this.el.tabIndex = 0;
    this.el.setAttribute('role', 'slider'); this.el.setAttribute('aria-label', o.name);
    this.el.setAttribute('aria-valuemin', o.min); this.el.setAttribute('aria-valuemax', o.max);
    box.append(this.el); this.size(); this.listen();
    const dir = this.dir || 1; this.keys = [...box.querySelectorAll('.turn')]; this.keys.forEach((b, i) => b.addEventListener('click', () => { this.used = true; this.go(this.goal + (i ? 1 : -1) * dir); }));
    this.say1();
  }
  /** 카메라 윗면의 모드 다이얼: 숫자판이 돌고, 위쪽 주황 표시가 지금 고른 곳 */
  size() {
    const w = this.w = this.el.clientWidth || 390, h = this.h = this.el.clientHeight || 130, k = this.k = Math.min(devicePixelRatio || 1, 3);
    this.el.width = w * k; this.el.height = h * k; const R = this.R = this.full ? h / 2 - 14 : clamp(w * .56, 180, this.max_r || 240); this.cy = 13 + R; this.hub = this.full ? R * .42 : R - 80;
    this.big = document.body.classList.contains('big'); this.font = getComputedStyle(document.body).fontFamily;
    // 톱니 테두리는 한 번 그려 두고 돌림
    const teeth = this.full ? 90 : 180; this.rim = canvas(R * 2, R * 2, g => { g.translate(R, R); disc(g, 0, 0, R, '#3a3b3c'); for (let i = 0; i < teeth; i++) { g.save(); g.rotate(i * TAU / teeth); g.fillStyle = i % 2 ? '#1b1c1d' : '#6d6f70'; g.fillRect(-R * 1.71 / teeth, -R, R * 3.42 / teeth, 13); g.restore(); } }, Math.min(k, 2));
    this.draw();
  }
  draw() {
    const g = this.el.getContext('2d'), { w, h, k, R, cy, full } = this, half = full ? R : w / 2, see = full ? 180 : 80, step = full ? 15 : 6, n = this.labels.length, dir = this.dir || 1, rad = Math.PI / 180; g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, w, h); g.save(); g.translate(w / 2, cy);
    g.save(); g.shadowColor = 'rgba(20,24,26,.4)'; g.shadowBlur = 14 * k; g.shadowOffsetY = 3 * k; disc(g, 0, 0, R - 1, '#2a2b2c'); g.restore();
    const turn = -this.pos * this.deg * dir * rad; g.save(); g.rotate(turn); g.drawImage(this.rim, -R, -R, R * 2, R * 2); g.restore();
    disc(g, 0, 0, R, lin(g, -half, 0, half, 0, 'rgba(0,0,0,.55)', 'rgba(0,0,0,.1)', 'rgba(255,255,255,.16)', 'rgba(0,0,0,.1)', 'rgba(0,0,0,.55)'));
    disc(g, 0, 0, R - 12, '#8f9293'); disc(g, 0, 0, R - 13, lin(g, 0, -R, 0, -R * .3, '#ffffff', '#e3e5e5'));
    for (let a = Math.ceil((-see - turn / rad) / step) * step; a * rad + turn < see * rad; a += step) { const on = a % this.deg === 0; if (full && on) continue; g.save(); g.rotate(a * rad + turn); g.fillStyle = on ? '#1d1e1f' : '#9a9d9e'; g.fillRect(on ? -1 : -.6, -R + 16, on ? 2 : 1.2, on ? 10 : 6); g.restore(); }
    for (let j = Math.floor(this.pos) - (full ? 6 : 3); j <= Math.ceil(this.pos) + (full ? 6 : 3); j++) {
      if (!this.wrap && (j < 0 || j >= n)) continue; const a = (j - this.pos) * this.deg * dir; if (full ? a <= -180 || a > 180 : Math.abs(a) > 82) continue;
      const t = clamp(1 - Math.abs(j - this.pos), 0, 1), fs = full ? R * (.17 + t * .05) : this.wrap ? 22 + t * 12 : (this.big ? 19 : 17) + t * 5;
      g.save(); g.rotate(a * rad); g.translate(0, -R + (full ? 14 + (R - 14 - this.hub) / 2 : 50)); g.font = `800 ${/^\d+$/.test(this.labels[((j % n) + n) % n]) ? fs * 1.22 : fs}px ${this.font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = t > .5 ? '#d23c08' : '#2a2b2c'; g.fillText(this.labels[((j % n) + n) % n], 0, 0); g.restore();
    }
    const r = this.hub, c = g.createConicGradient(.3, 0, 0); ['#fafafa', '#b4b7b8', '#eff0f0', '#a0a3a4', '#f6f6f6', '#b9bcbd', '#e9eaea', '#a7aaab', '#fafafa'].forEach((s, i) => c.addColorStop(i / 8, s));
    if (full) { g.save(); g.shadowColor = 'rgba(20,24,26,.45)'; g.shadowBlur = 9 * k; g.shadowOffsetY = 4 * k; disc(g, 0, 0, r + 1, '#8b8e8f'); g.restore(); } disc(g, 0, 0, r + 1.5, '#8b8e8f'); disc(g, 0, 0, r, c); g.restore();
    g.fillStyle = '#d23c08'; g.beginPath(); g.moveTo(w / 2 - 9, 0); g.lineTo(w / 2 + 9, 0); g.lineTo(w / 2, 15); g.fill();
  }
  say1() { const p = clamp(Math.round(this.pos), this.min, this.max); if (p === this.last) return; const first = this.last === undefined; this.last = p;
    this.el.setAttribute('aria-valuenow', p); this.el.setAttribute('aria-valuetext', this.say(p)); if (!first) { try { navigator.vibrate?.(8); } catch {} } this.onStep?.(p); this.keys?.forEach((b, i) => { b.disabled = p === ((i ? 1 : -1) * (this.dir || 1) > 0 ? this.max : this.min); }); }
  set(p) { this.pos = p; this.draw(); this.onMove(p); this.say1(); }
  /** 화면에 들어오면 저절로 한 번만 돌아 보임. 먼저 만졌으면 하지 않음 */
  show(steps, until) {
    if (calm.matches || !('IntersectionObserver' in window)) return;
    const eye = new IntersectionObserver(async es => {
      if (!es.some(e => e.isIntersecting)) return; eye.disconnect(); await until;
      for (const s of steps) { await new Promise(r => setTimeout(r, 750)); if (this.used) return; this.go(this.goal + s); }
    }, { threshold: .6 });
    eye.observe(this.el);
  }
  /** 손으로 움직이는 동안: 끝에서는 뻑뻑하게 */
  nudge(d) { const over = (this.pos < this.min && d < 0) || (this.pos > this.max && d > 0); this.set(clamp(this.pos + d * (over ? .25 : 1), this.min - .4, this.max + .4)); }
  grab() { this.used = true; cancelAnimationFrame(this.raf); this.hold = true; this.v = 0; this.t = performance.now(); }
  move(d) { const n = performance.now(), dt = Math.max(n - this.t, 4); this.t = n; this.v = this.v * .7 + d / dt * .3; this.nudge(d); }
  drop() { if (!this.hold) return; this.hold = false; if (performance.now() - this.t > 90) this.v = 0; this.go(this.pos + clamp(this.v * 170, -this.throw, this.throw)); }
  go(p) {
    this.goal = clamp(Math.round(p), this.min, this.max); cancelAnimationFrame(this.raf);
    if (calm.matches) return this.set(this.goal);
    let v = this.v * 1000, t0 = performance.now(); this.v = 0;
    const f = t => { let dt = Math.min((t - t0) / 1000, .032); t0 = t; 
      for (let i = 0; i < 4; i++) { v += ((this.goal - this.pos) * 130 - v * 21) * dt / 4; this.pos += v * dt / 4; }
      if (Math.abs(this.goal - this.pos) < .002 && Math.abs(v) < .02) return this.set(this.goal);
      this.set(this.pos); this.raf = requestAnimationFrame(f); };
    this.raf = requestAnimationFrame(f);
  }
  listen() {
    const e = this.el, dir = this.dir || 1, ang = p => { const b = e.getBoundingClientRect(); return Math.atan2(p.clientX - b.left - b.width / 2, b.top + this.cy - p.clientY) * 180 / Math.PI; };
    let prev, from;
    e.onpointerdown = p => { e.setPointerCapture(p.pointerId); prev = from = ang(p); this.slid = false; this.grab(); };
    e.onpointermove = p => { if (!this.hold) return; const a = ang(p); if (Math.abs(a - from) > 1.5) this.slid = true; if (this.slid) this.move(((prev - a + 540) % 360 - 180) / this.deg * dir); prev = a; };
    // 숫자를 톡 누르면 그 자리로
    e.onpointerup = p => { if (!this.hold) return; const b = e.getBoundingClientRect(), mid = this.full && Math.hypot(p.clientX - b.left - b.width / 2, p.clientY - b.top - this.cy) < this.hub; if (this.slid) this.drop(); else if (mid) { this.hold = false; this.go(Math.round(this.pos) + 1); } else { this.hold = false; this.go(Math.round(this.pos + from / this.deg * dir)); } };
    e.onpointercancel = () => this.drop();
    e.onkeydown = k => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[k.key]; if (d) { k.preventDefault(); this.used = true; this.go(this.goal + d * dir); } };
  }
  end() { cancelAnimationFrame(this.raf); }
}
/** 사진 쪽을 좌우로 밀어도 다이얼과 똑같이 움직이게. per: 한 칸에 해당하는 픽셀 */
function swipe(el, dial, per, tap) {
  let x, x0, y0, moved;
  el.onpointerdown = p => { x = x0 = p.clientX; y0 = p.clientY; moved = false; el.setPointerCapture(p.pointerId); dial.grab(); };
  el.onpointermove = p => { if (!dial.hold) return; if (Math.abs(p.clientX - x0) > 6) moved = true; if (moved) dial.move((p.clientX - x) * per()); x = p.clientX; };
  el.onpointerup = p => { if (!dial.hold) return; if (moved) dial.drop(); else { dial.hold = false; const b = el.getBoundingClientRect(); if (Math.hypot(p.clientX - x0, p.clientY - y0) < 8) tap(p.clientX - b.left, p.clientY - b.top); else dial.go(dial.pos); } };
  el.onpointercancel = () => dial.drop();
}
