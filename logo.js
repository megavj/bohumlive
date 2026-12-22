/*! 보험라이브 로고 "키네틱 온에어" — 의존 파일 없음. 글자 획은 Black Han Sans(SIL OFL 1.1) 외곽선을 획 단위로 나눠 다듬은 것 */
(function () {
  'use strict';
  if (window.boraLogo) return;

  /* ───────── 1. 글자 획: [글자, x0,y0,x1,y1, 모서리, 구멍 x0,y0,x1,y1] · y 는 위쪽이 +, 글자 높이 38 ───────── */
  var LX = [0, 30.2, 60.4, 92.4, 122.8, 0], TR = 155.4;
  var RAW = [
    [0, .5, 15.2, 8.7, 38], [0, 18.9, 15.2, 27.1, 38], [0, .5, 26.6, 27.1, 33.2], [0, .5, 15.2, 27.1, 21.8], [0, 9.8, 5, 17.8, 13.6], [0, 0, 0, 27.6, 7.4],
    [1, 5.2, 33, 13.4, 38], [1, 0, 29.8, 18, 35.2], [1, .3, 15.8, 17.7, 28.4, 6.3, 5.9, 20.3, 12.1, 23.9], [1, 15.5, 19.8, 22, 25.4], [1, 19.4, 15.8, 27.6, 38],
    [1, .4, 0, 8.6, 14.2], [1, 19.4, 0, 27.6, 14.2], [1, .4, 9.6, 27.6, 14.2], [1, .4, 0, 27.6, 4.9],
    [2, 0, 31.4, 16, 38], [2, 8.2, 16, 16, 38], [2, 0, 16, 16, 22.6], [2, 0, 0, 7.8, 22.6], [2, 0, 0, 16.8, 6.8], [2, 18.4, 0, 26.2, 38], [2, 24, 16, 29, 22.8],
    [3, 0, 0, 17.2, 38, 8.6, 6.1, 8.2, 11.1, 29.8], [3, 19.4, 0, 27.4, 38],
    [4, .5, 12.2, 8.7, 38], [4, 18.9, 12.2, 27.1, 38], [4, .5, 26.2, 27.1, 32.8], [4, .5, 12.2, 27.1, 18.8], [4, 0, 0, 27.6, 7.4],
    [5, TR, 0, TR + 3.4, 38], [5, TR + 5.1, 0, TR + 8.5, 38], [5, TR + 10.2, 0, TR + 13.6, 38]
  ];
  var BAR = [0, 2, 1, 1, 1, 1, 3, 3, 3, 4, 5, 3, 5, 4, 4, 6, 6, 6, 6, 6, 7, 8, 9, 10, 11, 13, 12, 12, 12, 14, 15, 15]; // 획 → 이퀄라이저 막대 번호
  var N = RAW.length, LAMPI = 22, STEM = [10, 20, 23], TRIO = 29;
  var W = 175, H = 48, BL = 14, BR = 22, BV = 8, CW = BL + W + BR, CH = H + BV * 2;
  var OX = BL + .6, OY = BV + 43, SK = Math.tan(10 * Math.PI / 180), MID = 19, PL = -11, PR = 174, PB = -5, PT = 43, CUT = 80;
  var LC = [13.8, 44, 75, 106, 136.6, TR + 6.8], LAMP = LX[3] + 8.6, FULL = [], HOLE = [], BO = [];

  /* ───────── 2. 셈 도구 ───────── */
  var TAU = Math.PI * 2, exp = Math.exp, sin = Math.sin, abs = Math.abs, min = Math.min, max = Math.max, floor = Math.floor;
  function cl(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function mix(a, b, k) { return a + (b - a) * k; }
  function sg(t, a, d) { return cl((t - a) / d); }
  function oE(x) { return x <= 0 ? 0 : x >= 1 ? 1 : (1 - Math.pow(2, -9 * x)) / .998047; }
  function ioQ(x) { return x < .5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2; }
  function ioC(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function wob(t, f, d) { return t <= 0 ? 0 : exp(-d * t) * sin(TAU * f * t); }
  function spr(t, f, d) { return t <= 0 ? 0 : 1 - exp(-d * t) * Math.cos(TAU * f * t); }
  function pop(t, d) { return t <= 0 ? 0 : (1 - exp(-t / .016)) * exp(-t / d) * 1.35; }
  function hop(t, d) { return t <= 0 || t >= d ? 0 : sin(Math.PI * t / d); }
  function rnd(n) { n = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); n ^= n >>> 13; n = Math.imul(n, 0xc2b2ae35); n ^= n >>> 16; return (n >>> 0) / 4294967296; } // 고정 씨앗

  RAW.forEach(function (r, i) {
    var x = LX[r[0]], l = r[0], yc = (r[2] + r[4]) / 2;
    FULL.push([x + r[1], r[2], x + r[3], r[4], r[5] || .75, r[5] ? 1 : 0]);
    HOLE.push(r[5] ? [r[6] - r[1], r[7] - r[2], r[3] - r[8], r[4] - r[9]] : null);
    if (l === 0 || l === 2) { x = (l ? 30.2 : 0) - 29.6; BO.push([x + r[1], r[2] - 19, x + r[3], r[4] - 19]); return; }
    // '보라'일 때 나머지 획은 이웃 획 속에 가는 선으로 숨는다
    if (l === 5) { BO.push([(r[1] - 83.2) / 1.82, 0, (r[3] - 83.2) / 1.82, 0]); return; }
    x = l === 1 ? -4.5 : 24.5; yc = l > 1 ? max(5, yc) : i < 11 ? min(28, max(18, yc)) : 5;
    BO.push([x, yc - 19.4, x, yc - 18.6]);
  });
  function hid(i) { var l = RAW[i][0]; return l === 1 || l > 2; }

  /* ───────── 3. 색 (넓은 색역 화면에서는 display-p3 로 더 진하게) ───────── */
  var P3 = false;
  var BLUE = [40, 92, 255], PURP = [109, 63, 216], VIO = [138, 48, 242], MAG = [212, 30, 214], PINK = [255, 48, 142], HOT = [255, 38, 108], ROSE = [255, 128, 184], PALE = [255, 196, 222];
  function css(c, a) {
    return P3 ? 'color(display-p3 ' + (c[0] / 255).toFixed(4) + ' ' + (c[1] / 255).toFixed(4) + ' ' + (c[2] / 255).toFixed(4) + (a == null ? ')' : ' / ' + a + ')')
      : 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + (a == null ? 1 : a) + ')';
  }
  var FLOW = [BLUE, PURP, PURP, VIO, MAG, VIO, PURP], HOTF = [BLUE, PURP, VIO, MAG, PINK, MAG, VIO, PURP];
  function pal(F, u) { u = (u - floor(u)) * F.length; var i = floor(u), f = u - i, a = F[i % F.length], b = F[(i + 1) % F.length]; return [mix(a[0], b[0], f), mix(a[1], b[1], f), mix(a[2], b[2], f)]; }
  function flow(c, F, T, span, v) { var g = c.createLinearGradient(OX - 8, 0, OX + 182, 0), i; for (i = 0; i <= 8; i++) g.addColorStop(i / 8, css(pal(F, i / 8 * span - T * v + .02))); return g; }

  /* ───────── 4. 상태: 막대(EQ) · 보라(BORA) · 보험라이브(WORD) ───────── */
  var HIT = .235, EQ = 0, BORA = 1, WORD = 2;
  function loud(b, t, step, d) { // 박자마다 정해진 소리 크기
    var n = floor(t / step), h = 0, j, s;
    for (j = max(0, n - 2); j <= n; j++) { s = t - j * step - (j & 1 ? abs(b - 7.5) : b) * d; if (s > 0) h = max(h, (.3 + .7 * rnd(j * 37 + b * 7 + 5)) * (1 - exp(-s / .02)) * exp(-s / .2)); }
    return h;
  }
  function sEq(i, t, q, end) { // end: 글자로 바뀌는 시각. 그 직전에 가는 선으로 눌린다
    var b = BAR[i], x = b * 10.8 - .6, on = sg(t, b * .006 - .02, .05), h = 1.2 * on + 31 * loud(b, t - .09, HIT, .008) * (1 - ioC(sg(t, end - .085, .085))), w = mix(10.9, 6.8, sg(t, .1 + b * .006, .12));
    q[0] = x + (6.8 - w) / 2; q[2] = q[0] + w * on; q[1] = MID - h; q[3] = MID + h; q[4] = 1.6; q[5] = 0;
  }
  function sBora(i, t, q, gap) {
    var l = RAW[i][0] > 1 ? 1 : 0, s = BO[i], u = t - l * gap, z = 1 + max(0, t - .2) * .06, y = (l ? -1 : 1) * 5 * wob(u - .02, 2.3, 8);
    var kx = (.8 + 1.02 * spr(u - .05, 2.4, 10)) * z, ky = (.7 + .82 * spr(u - .02, 2.7, 11)) * z;
    q[0] = 83.2 + s[0] * kx; q[2] = 83.2 + s[2] * kx; q[1] = MID + s[1] * ky + y; q[3] = MID + s[3] * ky + y; q[4] = 1; q[5] = 0;
  }
  function ping(T) { // 전파가 신호 막대에 닿는 순간의 힘(0~1)
    var u = T - AC0; function b(t) { return sin(Math.PI * Math.pow(cl((t - .16) / .62), .62)); }
    if (u < 0) return max(b(T - T4), b(u + 2)); u %= ACP; return max(b(u - .8), b(u - 1.4), b(u - 4));
  }
  function sWord(i, T, q) {
    var f = FULL[i], h; q[0] = f[0]; q[1] = f[1]; q[2] = f[2]; q[3] = f[3]; q[4] = f[4]; q[5] = f[5];
    if (i >= TRIO) { h = 3 + 17 * max(loud(i - TRIO, T, .25, .035), [.72, 1, .82][i - TRIO] * ping(T - (i - TRIO) * .03)); q[1] = MID - h; q[3] = MID + h; q[4] = 1.4; }
  }
  /* 앞변이 먼저, 뒷변이 나중에 — 획이 고무줄처럼 늘어났다가 붙는다 */
  function edge(a, b, t, dur, amp) { var d = b - a; return t <= 0 ? a : a + d * oE(t / dur) + (d > 0 ? 1 : -1) * min(abs(d) * .22, amp) * wob(t - dur * .3, 2.7, 7.5); }
  function whole(p, i, a, b, t, dur) { // 획들이 같은 비율로 움직여 글자 모양이 유지된다
    var j = i * 6, k = oE(t / dur) + .17 * wob(t - dur * .25, 2.7, 7.5), n; for (n = 0; n < 6; n++) p[j + n] = a[n] + (b[n] - a[n]) * (n < 4 ? k : cl(k));
  }
  function go(p, i, a, b, t, s, xd, yd) {
    var j = i * 6, dur = s[2], lag = s[3], amp = s[4], ya = RAW[i][0] === 1 ? 1.2 : amp * .4, dx = b[0] + b[2] - a[0] - a[2], dy = b[1] + b[3] - a[1] - a[3];
    p[j] = edge(a[0], b[0], t - xd - (dx > 0 ? lag : 0), dur, amp); p[j + 2] = edge(a[2], b[2], t - xd - (dx > 0 ? 0 : lag), dur, amp);
    p[j + 1] = edge(a[1], b[1], t - yd - (dy > 0 ? lag * .4 : 0), dur, ya); p[j + 3] = edge(a[3], b[3], t - yd - (dy > 0 ? 0 : lag * .4), dur, ya);
    p[j + 4] = mix(a[4], b[4], sg(t, yd + dur * .2, dur * .5)); p[j + 5] = mix(a[5], b[5], sg(t, yd + dur * .05, dur * .4));
  }

  /* ───────── 5. 시간표(초) ───────── */
  var T1 = .56, T2 = 1.16, T3 = 1.56, T4 = 2, IN = 2.4, AC0 = 4.5, ACP = 6, B = .5; // 뭉침·펼침·색면·온에어·평상시 / 큰 동작 시작·간격 / 한 박자
  var G1 = .2, G2 = .09, OUT = 2; // '보!' 와 '라!' 사이, 큰 동작 뒤 색면이 꺼지는 시각
  var INTRO = [[EQ, -1], [BORA, T1, .22, .045, 3, G1], [WORD, T2, .34, .07, 8]];
  var ACTS = [
    { seq: null, len: 2.5 },                                                                                  // 세 줄 색면이 맞물림
    { seq: [[WORD, -1], [BORA, 0, .17, .04, 4, G2], [WORD, .33, .26, .05, 7]], len: 2.5 },                     // 보! 라!
    { seq: [[WORD, -1], [EQ, 0, .12, .025, 2], [WORD, .36, .26, .05, 6]], len: 2.5 },                           // 막대로 부서졌다 붙음
    { seq: null, len: 2.5 }                                                                                   // 슬롯처럼 굴러 바뀜
  ];
  function act(T) { var a = T - AC0; if (a < 0) return null; var n = floor(a / ACP), k = n % ACTS.length, u = a - n * ACP; return u < ACTS[k].len ? { k: k, u: u, seq: ACTS[k].seq } : null; }
  function dly(i, st, s) { var l = RAW[i][0]; return st === WORD ? ([0, .02, 0, .03, .08, .15][l] + (i % 5) * .012) * s[2] / .34 : st === BORA ? (l > 1 ? s[5] : 0) + (i % 4) * .008 : BAR[i] * .004; }
  var qa = [0, 0, 0, 0, 0, 0], qb = [0, 0, 0, 0, 0, 0];
  function state(s, i, T, t, q) { s[0] === EQ ? (s === INTRO[0] ? sEq(i, t, q, T1 + (RAW[i][0] > 1 ? G1 : 0)) : sEq(i, t - s[1], q, .36)) : s[0] === BORA ? sBora(i, t - s[1], q, s[5]) : sWord(i, T, q); }

  function pose(T, o, I, lag) {
    var p = o.p, m = o.m, i, k, A = act(T), seq = T < IN ? INTRO : A && A.seq, t = T < IN ? T : A ? A.u : 0, s = 0;
    for (k = 0; k < 36; k++) m[k] = k % 6 < 2 ? 1 : 0; // 글자별 sx,sy,tx,ty,기울기
    if (seq) while (s < seq.length - 1 && t >= seq[s + 1][1]) s++;
    for (i = 0; i < N; i++) {
      if (!s) { if (seq) state(seq[0], i, T, t, qa); else sWord(i, T, qa); for (k = 0; k < 6; k++) p[i * 6 + k] = qa[k]; continue; }
      var f = seq[s - 1], g = seq[s], h = hid(i), a = f[0], b = g[0];
      state(f, i, T, t, qa); state(g, i, T, t, qb);
      if (h && a === BORA && i < TRIO) { k = (qb[1] + qb[3]) / 2; qa[1] = k - .5; qa[3] = k + .5; if (RAW[i][0] === 1) qa[0] = qa[2] = LC[1]; }
      // 나타날 때: 가로로 먼저 뻗고 두께가 나중 / 사라질 때·막대에서 올 때: 두께가 먼저 줄고 가로가 나중
      if (!h && a + b === 3) whole(p, i, qa, qb, t - g[1] - (b === BORA && RAW[i][0] > 1 ? g[5] : 0), g[2]);
      else go(p, i, qa, qb, t - g[1] - dly(i, b, g), g, b === BORA && h ? .07 : b === EQ ? .05 : 0, a === EQ ? .035 : a === BORA ? .1 : 0);
    }
    beat(T, A, t, p, m);
    if (I) touchPose(I, p, m, lag);
  }

  /* 박자 튕김: 글자 = 이퀄라이저. 12박(6초)이 한 바퀴 */
  function beat(T, A, t, p, m) {
    var l, j, b, bi, s, s0, w, k, g, D = [0, .05, 0, .05, .1], up = A ? .35 : 1;
    g = sg(T, 2.3, .35);
    function kick(l, s, a, ln, f) { m[l * 6 + 1] += a * wob(s, f || 2.6, 7); m[l * 6 + 4] += ln * wob(s, 2, 6.5); }
    if (T < IN) for (l = 0; l < 5; l++) { kick(l, T - T2 - .18 - D[l], .3, 0, 2.9); kick(l, T - T3 - .1 - l * .045, .16, .55); kick(l, T - T4 - abs(l - 3) * .045, .3, 0); }
    if (A) {
      t = A.u; if (A.seq) g = sg(t, .95, .25);
      for (l = 0; l < 5; l++) {
        if (A.k === 0) kick(l, t - .06 - l * .035, .22, .6);
        if (A.k === 1) kick(l, t - .5 - D[l], .3, 0, 2.9);
        if (A.k === 2) kick(l, t - .5 - l * .025, .34, 0, 2.9);
        if (A.k === 3) kick(l, t - .74 - l * .05, -.36, 0, 2.7);
        kick(l, t - OUT - .04 - (A.k & 1 ? abs(l - 2) : 4 - l) * .035, .12, A.k & 1 ? 0 : -.4);
      }
    }
    if (g <= 0) return;
    b = floor((T - AC0) / B);
    for (j = b - 1; j <= b; j++) {
      bi = ((j % 12) + 12) % 12; s0 = T - AC0 - j * B;
      for (l = 0; l < 5; l++) {
        if (bi === 8) { kick(l, s0 - abs(l - 3) * .04, .3 * g, .06 * (l - 3) * g); continue; }            // 전파가 지나가며 튕김
        if (bi === 6) { // 양쪽으로 벌어졌다가 부딪힘
          w = (s0 < .2 ? oE(s0 / .2) : 1 - Math.pow(sg(s0, .2, .13), 2)) * g; if (s0 > .5) w = 0;
          m[l * 6 + 2] += (l < 2 ? -8.5 : 4) * w; m[l * 6 + 4] += (l < 2 ? .16 : -.16) * w;
          s = s0 - .33 - abs(l - 1.5) * .02; m[l * 6 + 1] += .3 * wob(s, 2.9, 8) * g; m[l * 6] -= .08 * wob(s, 2.9, 8) * g; m[l * 6 + 2] += (l < 2 ? -3 : 3) * wob(s, 2.9, 8) * g; continue;
        }
        s = s0 - .028 * (j & 1 ? 4 - l : l); w = ((l + j) & 1 ? -1 : 1) * g; kick(l, s, .23 * w, .13 * (j & 1 ? -1 : 1) * g, 2.4);
      }
      for (k = 0; k < 3; k++) p[STEM[k] * 6 + 3] += up * g * (j & 1 ? 8 : 2.5) * (.5 + .5 * rnd(j * 11 + k)) * pop(s0 - k * .05 - .02, .14);
      if (bi === 11) for (k = 0; k < 3; k++) p[STEM[k] * 6 + 3] += g * 7 * pop(s0 - .25 - k * .04, .1);
      if (bi === 7 || bi === 3 || bi === 10) { w = 6 * up * hop(s0, .3) * g; p[37] += w; p[39] += w; }                                      // ㅎ 꼭지가 튀어오름
      if (bi === 5 || bi === 10) { w = 3.6 * up * hop(s0 - .04, .28) * g; for (k = 0; k < 4; k++) { p[k * 6 + 1] += w; p[k * 6 + 3] += w; } } // 보: ㅂ 이 들썩
      if (bi === 9 || bi === 4) { w = pop(s0, .17) * g; p[170] += 2.4 * w; p[168] -= 3 * w; p[32] += 1.6 * w; p[30] -= 5 * w; }           // 바닥 획이 좌우로 늘어남
    }
    s = ((T - AC0) % ACP + ACP) % ACP - ACP; // 큰 동작 직전 웅크림
    if (T > IN && s > -.2) for (l = 0; l < 5; l++) { w = ioC(sg(s, -.2, .18)); m[l * 6 + 1] -= .24 * w; m[l * 6] += .04 * w; }
  }

  /* ───────── 6. 색면 ───────── */
  var FRONT = [], TINT = [], GLINT = [], pool = [], pn = 0;
  function add(L, l, r, y0, y1, a, b, cv) { if (r - l < (cv ? .15 : 1.2)) return; var o = pool[pn] || (pool[pn] = {}); pn++; o.l = l; o.r = r; o.b = y0; o.t = y1; o.A = a; o.B = b; o.c = cv || 0; o.e = 0; L.push(o); }
  function strip(t, dir, d, tail, y0, y1, a, b, keep) { // 가로로 스쳐 지나가는 색면. keep 이면 채운 채 머무름
    var h = ioC(sg(t, 0, d)), z = keep ? 0 : ioC(sg(t, tail, d)), l, r; if (h <= 0 || z >= 1) return;
    l = mix(PL, PR, z); r = mix(PL, PR, h); if (dir < 0) { var q = PL + PR - l; l = PL + PR - r; r = q; }
    add(FRONT, l, r, y0, y1, a, b);
  }
  function halves(t, gap, open, wipe) { // 보! → 왼쪽 색면, 라! → 오른쪽 색면, 그리고 가운데부터 갈라져 열림
    var a = oE(sg(t, 0, .26)), b = oE(sg(t, gap, .26)), z = ioC(sg(t, open, .26)); if (z >= 1) return;
    if (a > 0) add(FRONT, max(wipe, mix(CUT, PL, a)), mix(CUT, PL, z), PB, PT, BLUE, VIO);
    if (b > 0) add(FRONT, max(wipe, mix(CUT, PR, z)), mix(CUT, PR, b), PB, PT, MAG, PINK);
  }
  function wave(t, x, w) { // 온에어 전파: 괄호 모양이 양옆으로 퍼지며 끝에 닿기 전에 얇아져 사라진다
    var u = t / .8; if (u <= 0 || u >= 1) return;
    var e = 1 - (1 - u) * (1 - u), th = w * (1 - u * u) * min(1, u * 8), f = max(0, u - .35) / .65, k = [255, mix(HOT[1], ROSE[1], f), mix(HOT[2], ROSE[2], f)], R, c, h;
    R = 8 + max(14, 182 - x) * e; c = min(9, R * .35); h = min(23.9, R * .9); add(TINT, x + R - th - c, x + R - c, MID - h, MID + h, k, k, c);
    R = 8 + max(14, x + 6) * e; c = min(9, R * .35); h = min(23.9, R * .9); add(TINT, x - R + c, x - R + th + c, MID - h, MID + h, k, k, -c);
  }
  function planes(T, A) {
    var j, u, h = [[27, PT], [11, 27], [PB, 11]];
    if (T < IN + .5) {
      halves(T - T1, G1, 9, mix(PL, PR, ioC(sg(T, T3 + .3, .34))));
      strip(T - T3, 1, .34, .12, PB, PT, MAG, PINK); strip(T - T3 - .1, 1, .34, .12, PB, PT, BLUE, VIO); strip(T - T3 - .2, 1, .34, .11, PB, PT, VIO, PINK);
      wave(T - T4, LAMP, 13); wave(T - T4 - .15, LAMP, 9);
    }
    u = T - AC0; j = floor(u / ACP); u -= j * ACP; if (T > IN) { wave(u - 4, LAMP, 13); wave(u - 4.15, LAMP, 8); }
    if (T > IN + .2) for (j = 0; j < 2; j++) { // 평상시 글자 속을 가르는 색 띠
      var q = sg(u, (j ? 5 : 2.55) + .02, .62), dr = j ? -1 : 1, x0 = 75 + dr * mix(-118, 118, q * (.35 + .65 * q)); if (q <= 0 || q >= 1) continue;
      add(GLINT, x0 - 11, x0 + 11, PB, 52, j ? BLUE : PINK, 0); add(GLINT, x0 - dr * 24 - 3.5, x0 - dr * 24 + 3.5, PB, 52, j ? BLUE : PINK, 0);
    }
    if (!A) return; u = A.u;
    wave(u - .8, LAMP, 15); wave(u - .94, LAMP, 10); wave(u - 1.4, LAMP, 15); wave(u - 1.54, LAMP, 10);
    if (A.k === 0 && u > .4 && u < OUT) add(FRONT, PL, PR, PB, PT, 0, 0);
    else if (A.k === 0) for (j = 0; j < 3; j++) { // 세 줄이 엇갈려 들어와 색면이 되고, 엇갈려 빠져나간다
      var a = ioC(sg(u, j * .05, .3)), z = ioC(sg(u, OUT + j * .05, .3)), l = PL, r = PR; if (a <= 0 || z >= 1) continue;
      if (j & 1) { l = mix(PR, PL, a); r = mix(PR, PL, z); } else { r = mix(PL, PR, a); l = mix(PL, PR, z); }
      add(FRONT, l, r, h[j][0] - .1, h[j][1] + .1, 0, 0);
    }
    if (A.k === 1) halves(u, G2, OUT, PL);
    if (A.k === 2) { strip(u - .42, -1, .3, .16, PB, PT, BLUE, VIO); strip(u - .54, -1, .3, OUT - .54, PB, PT, 0, 0); }
    if (A.k === 3) { r = 24 * min(ioC(sg(u, 0, .22)), 1 - ioC(sg(u, OUT, .24))); add(FRONT, PL, PR, MID - r, MID + r, 0, 0); } // 가로 틈이 벌어지는 창
  }

  /* ───────── 7. 그리기 ───────── */
  function rr(c, x0, y0, x1, y1, r) {
    var w = x1 - x0, h = y1 - y0; if (w < .05 || h < .05) return; r = min(r, w / 2, h / 2); var k = r * .45;
    c.moveTo(x0 + r, y0); c.lineTo(x1 - r, y0); c.bezierCurveTo(x1 - k, y0, x1, y0 + k, x1, y0 + r); c.lineTo(x1, y1 - r); c.bezierCurveTo(x1, y1 - k, x1 - k, y1, x1 - r, y1);
    c.lineTo(x0 + r, y1); c.bezierCurveTo(x0 + k, y1, x0, y1 - k, x0, y1 - r); c.lineTo(x0, y0 + r); c.bezierCurveTo(x0, y0 + k, x0 + k, y0, x0 + r, y0); c.closePath();
  }
  function rh(c, x0, y0, x1, y1, r) { // 구멍(반대 방향)
    var w = x1 - x0, h = y1 - y0; if (w < .05 || h < .05) return; r = min(r, w / 2, h / 2); var k = r * .45;
    c.moveTo(x0 + r, y0); c.bezierCurveTo(x0 + k, y0, x0, y0 + k, x0, y0 + r); c.lineTo(x0, y1 - r); c.bezierCurveTo(x0, y1 - k, x0 + k, y1, x0 + r, y1);
    c.lineTo(x1 - r, y1); c.bezierCurveTo(x1 - k, y1, x1, y1 - k, x1, y1 - r); c.lineTo(x1, y0 + r); c.bezierCurveTo(x1, y0 + k, x1 - k, y0, x1 - r, y0); c.closePath();
  }
  function setM(c, s, m, l, ty) { var k = l * 6, sx = m[k], sy = m[k + 1]; c.setTransform(s * sx, 0, s * (SK + m[k + 4]) * sy, -s * sy, s * (OX + LC[l] * (1 - sx) + m[k + 2]), s * (OY - m[k + 3] - (ty || 0))); }
  function flat(c, s) { c.setTransform(s, 0, 0, s, 0, 0); }
  var qh = [0, 0, 0, 0];
  function hole(i, p, q) {
    var j = i * 6, h = HOLE[i], f = FULL[i], z = p[j + 5], kx = (p[j + 2] - p[j]) / (f[2] - f[0]), ky = (p[j + 3] - p[j + 1]) / (f[3] - f[1]), cx, cy; if (z <= .02) return false;
    q[0] = p[j] + h[0] * kx; q[1] = p[j + 1] + h[1] * ky; q[2] = p[j + 2] - h[2] * kx; q[3] = p[j + 3] - h[3] * ky;
    cx = (q[0] + q[2]) / 2; cy = (q[1] + q[3]) / 2; q[0] = mix(cx, q[0], z); q[2] = mix(cx, q[2], z); q[1] = mix(cy, q[1], z); q[3] = mix(cy, q[3], z); return true;
  }
  function path(c, s, o, a, b, R, n) { // R: 글자별 굴림 높이, n: 몇 번째 판. 그린 획 수를 돌려준다
    var p = o.p, L = -1, i, j, l, d = 0; c.beginPath();
    for (i = a; i < b; i++) {
      if (o !== MAIN && same(o, i)) continue; d++; j = i * 6; l = RAW[i][0]; if (l !== L) setM(c, s, o.m, L = l, R ? R[l] - n * 50 : 0);
      rr(c, p[j], p[j + 1], p[j + 2], p[j + 3], p[j + 4]); if (HOLE[i] && hole(i, p, qh)) rh(c, qh[0], qh[1], qh[2], qh[3], 2.5);
    }
    return d;
  }
  function band(c, b) {
    if (b.e) { c.moveTo(b.x + b.l, b.y); c.ellipse(b.x, b.y, b.l, b.r, 0, 0, TAU); c.closePath(); return; }
    var y = (b.b + b.t) / 2; c.moveTo(b.l, b.b); c.lineTo(b.r, b.b); if (b.c) c.quadraticCurveTo(b.r + 2 * b.c, y, b.r, b.t); else c.lineTo(b.r, b.t);
    c.lineTo(b.l, b.t); if (b.c) c.quadraticCurveTo(b.l + 2 * b.c, y, b.l, b.b); c.closePath();
  }
  function slant(c, s) { c.setTransform(s, 0, s * SK, -s, s * OX, s * OY); }
  function bands(c, s, L) { slant(c, s); c.beginPath(); for (var i = 0; i < L.length; i++) band(c, L[i]); }
  function mk() { return { p: new Float32Array(N * 6), m: new Float32Array(36) }; }
  var MAIN = mk(), ECHO = [mk(), mk(), mk(), mk()], ECOL = [BLUE, MAG, PINK, ROSE], ELAG = [.026, .052, .08, .11], ROLL = [0, 0, 0, 0, 0, 0];

  function white(c, s, a) { flat(c, s); c.fillStyle = 'rgba(255,255,255,' + a + ')'; c.fill(); }
  function paint(I, T, calm) {
    var c = I.c, s = I.s, i, j, b, g, A = act(T), p = MAIN.p, on = T >= T4, roll = A && A.k === 3 && A.u > .22 && A.u < 1.05, full = false, high = 0, out = 10 * burst(T, A); if (out < 1.6) out = 0;
    pn = 0; FRONT.length = TINT.length = GLINT.length = 0;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, I.cv.width, I.cv.height);
    pose(T, MAIN, I, 0); planes(T, A); touchPlanes(I);
    if (calm) for (i = 0; i < 3; i++) { p[(TRIO + i) * 6 + 1] = MID - [8, 17, 12][i]; p[(TRIO + i) * 6 + 3] = MID + [8, 17, 12][i]; }
    for (g = PL + .2, j = 0; j < 4; j++) for (i = 0; i < FRONT.length; i++) { b = FRONT[i]; if (!b.e && b.b < PB + .2 && b.t > PT - .2 && b.l <= g && b.r > g) g = b.r; } full = g > PR - .2;
    for (i = 0; i < 4 && !roll; i++) if (T > ELAG[i]) pose(T - ELAG[i], ECHO[i], I, ELAG[i]);
    if (full && out > 0) for (j = calm ? 4 : 0; j < 5; j++) { b = j < 4 ? ECHO[j] : MAIN; for (i = 0; i < TRIO; i++) { g = b.m[RAW[i][0] * 6 + 1]; high = max(high, b.p[i * 6 + 3] * g - PT, PB - b.p[i * 6 + 1] * g); } }
    full = roll || full && high < .3; // 색면이 글자를 다 덮으면 아래층은 건너뛴다
    for (i = 3; i >= 0; i--) if (T > ELAG[i] && !roll) {
      if (full || calm || !path(c, s, ECHO[i], 0, N)) continue;
      flat(c, s); c.fillStyle = css(ECOL[i]); c.fill();
    }
    if (!full) {
      path(c, s, MAIN, 0, N); flat(c, s); c.fillStyle = flow(c, FLOW, T, .72, .11); c.fill();
      c.globalCompositeOperation = 'source-atop'; for (i = 0; i < 2; i++) { b = i ? GLINT : TINT; if (b.length) { bands(c, s, b); c.fillStyle = css(i ? b[0].A : PINK); c.fill(); } }
      c.globalCompositeOperation = 'destination-over'; arcs(c, s, -2.6, TR + 15.4); c.globalCompositeOperation = 'source-over';
      if (on) accents(c, s, p, css(HOT));
    }
    if (!FRONT.length) return; if (!full) trim(c, s, out);
    c.save(); if (!full || roll) { bands(c, s, FRONT); c.clip(); }
    for (i = 0; i < FRONT.length; i++) {
      b = FRONT[i]; slant(c, s); c.beginPath(); band(c, b);
      if (b.A) { g = b.e ? c.createLinearGradient(b.x - b.l, 0, b.x + b.l, 0) : c.createLinearGradient(b.l, 0, b.r, 0); g.addColorStop(0, css(b.A)); g.addColorStop(1, css(b.B)); c.fillStyle = g; } else { flat(c, s); c.fillStyle = flow(c, HOTF, calm ? 4.98 : T, .62, .42); }
      c.fill();
    }
    if (A) { slant(c, s); c.beginPath(); for (j = 0; j < 4; j++) { b = ((A.u * 210 + j * 61) % 244) - 40; g = min(PR, b + 8 + 9 * (j & 1)); b = max(PL, b); if (g > b) c.rect(b, PB, g - b, PT - PB); } c.fillStyle = 'rgba(255,255,255,.13)'; c.fill(); } // 색면 안을 달리는 사선
    if (TINT.length) { bands(c, s, TINT); white(c, s, .3); }
    if (roll) rollPaint(c, s, A.u); else {
      if (!calm && path(c, s, ECHO[2], 0, N)) white(c, s, .28);
      if (!calm && path(c, s, ECHO[1], 0, N)) white(c, s, .36);
      path(c, s, MAIN, 0, N); white(c, s, 1);
      if (on && hole(LAMPI, p, qh)) lamp(c, s, MAIN.m, qh, css(HOT));
    }
    c.restore(); if (full && !calm) arcs(c, s, PL, PR);
  }
  function arcs(c, s, l, r) { // 전파: 글자(색면) 바깥에서만 호로 보인다. 글자 안에서는 색 띠로 흐른다
    if (!TINT.length) return; var i, b; c.save(); slant(c, s); c.beginPath(); c.rect(-40, -14, l + 40, 70); c.rect(r, -14, 60, 70); c.clip();
    for (i = 0; i < TINT.length; i++) { b = TINT[i]; c.beginPath(); band(c, b); c.fillStyle = css(b.A); c.fill(); } c.restore();
  }
  function burst(T, A) { // '보라' 가 색면을 뚫고 나와도 되는 정도: 1 → 0
    var t = T < IN ? T - T2 : A && A.k === 1 ? A.u - .33 : 9; return 1 - ioC(sg(t, 0, .09));
  }
  function trim(c, s, e) {
    if (e > 9) return; slant(c, s); for (var i = 0, b; i < FRONT.length; i++) { b = FRONT[i]; if (b.e) continue; if (b.t > PT - .2) c.clearRect(b.l, PT + e, b.r - b.l, 20); if (b.b < PB + .2) c.clearRect(b.l, PB - e - 20, b.r - b.l, 20); }
  }
  function same(o, i) { // 본체에 가려 안 보이는 잔상 획
    var j = i * 6, a = o.p, b = MAIN.p, k; for (k = 0; k < 6; k++) if (abs(a[j + k] - b[j + k]) > .1) return false;
    j = RAW[i][0] * 6; a = o.m; b = MAIN.m; for (k = 0; k < 5; k++) if (abs(a[j + k] - b[j + k]) > (k === 2 || k === 3 ? .1 : .004)) return false; return true;
  }
  function lamp(c, s, m, q, col) { setM(c, s, m, 3); c.beginPath(); rr(c, q[0] - .25, q[1] - .25, q[2] + .25, q[3] + .25, 2.75); c.fillStyle = col; c.fill(); }
  function accents(c, s, p, col) { // 온에어 등(ㅇ 속) · 솟은 획의 최고점 · 오른쪽 신호 막대
    if (hole(LAMPI, p, qh)) lamp(c, s, MAIN.m, qh, col);
    c.fillStyle = col;
    for (var i = 0; i < 3; i++) { var j = STEM[i] * 6; if (p[j + 3] > 38.6) { setM(c, s, MAIN.m, RAW[STEM[i]][0]); c.beginPath(); rr(c, p[j], 37.8, p[j + 2], p[j + 3], .75); c.fill(); } }
    path(c, s, MAIN, TRIO, N); c.fill();
  }
  function rollPaint(c, s, u) { // 색면이 창이 되고 글자가 그 안에서 슬롯처럼 돈다
    var l, n, k; for (k = 1; k >= 0; k--) {
      for (l = 0; l < 5; l++) ROLL[l] = 200 * ioC(sg(u - k * .028, .22 + l * .05, .56)); ROLL[5] = 0;
      for (n = 0; n < 5; n++) { path(c, s, MAIN, 0, TRIO, ROLL, n); white(c, s, k ? .38 : 1); if (!k && hole(LAMPI, MAIN.p, qh)) { setM(c, s, MAIN.m, 3, ROLL[3] - n * 50); c.beginPath(); rr(c, qh[0] - .25, qh[1] - .25, qh[2] + .25, qh[3] + .25, 2.75); c.fillStyle = css(HOT); c.fill(); } }
    }
    path(c, s, MAIN, TRIO, N); white(c, s, 1);
  }

  /* ───────── 8. 올리기·누르기 (용수철) ───────── */
  // q: 글자 5개 솟음, 5 눌림, 6 기울기, 7 렌즈 x, 8 렌즈 크기
  var STIFF = [430, 430, 430, 430, 430, 900, 260, 420, 330], DAMP = [15, 15, 15, 15, 15, 21, 13, 30, 20];
  function step(I, dt) {
    var q = I.q, v = I.v, i, d, g, n = max(1, Math.ceil(dt / .005)), h = dt / n, busy = I.on || I.dn, tg = I.g; if (!busy && !I.busy) return;
    for (i = 0; i < 5; i++) { d = (I.px - LC[i]) / 21; tg[i] = I.on ? exp(-d * d / 2) * 1.12 - .16 : 0; }
    tg[5] = I.dn ? 1 : 0; tg[6] = 0; tg[7] = I.px; tg[8] = I.on ? 21 : 0;
    while (n--) for (i = 0; i < 9; i++) { v[i] += ((tg[i] - q[i]) * STIFF[i] - v[i] * DAMP[i]) * h; q[i] += v[i] * h; }
    g = 0; for (i = 0; i < 9; i++) if (i !== 7) g = max(g, abs(q[i]) * (i === 8 ? .05 : 1), abs(v[i]) * .02);
    g = max(g, I.now - I.tu < .6 ? 1 : 0, I.w.length); I.busy = busy || g > .004;
    var o = I.hist[I.hn = (I.hn + 1) % 16]; for (i = 0; i < 7; i++) o[i] = q[i]; o[7] = I.now;
    for (i = I.w.length; i--;) if (I.now - I.w[i].t > .8) I.w.splice(i, 1);
    if (!I.busy) { for (i = 0; i < 9; i++) if (i !== 7) q[i] = v[i] = 0; }
  }
  function touchPose(I, p, m, lag) {
    if (!I.busy) return; var o = I.hist[I.hn], i, l, k; for (i = 1; i < 16 && lag && o[7] > I.now - lag; i++) o = I.hist[(I.hn + 16 - i) % 16];
    for (l = 0; l < 6; l++) { k = l * 6; m[k + 1] *= max(.3, 1 + (l < 5 ? .24 * o[l] : 0) - .34 * o[5]); m[k] *= 1 + .05 * o[5]; m[k + 2] += (LC[l] - 78) * .045 * o[5]; m[k + 4] += o[6]; }
    for (i = 0; i < 3; i++) p[STEM[i] * 6 + 3] += 4 * max(0, o[i + 1]);
  }
  function touchPlanes(I) {
    if (!I.busy) return; var i, a, z, x = I.dx, n = I.now, r = I.q[8], s = min(.35, abs(I.v[7]) * .0011), o;
    for (i = 0; i < I.w.length; i++) wave(n - I.w[i].t, I.w[i].x, I.w[i].k);
    if (r > 1) { add(FRONT, 0, 9, 0, 0, MAG, HOT); o = FRONT[FRONT.length - 1]; o.e = 1; o.x = I.q[7]; o.y = MID + (I.py - MID) * .2; o.l = r * (1 + s); o.r = r * (1 - s * .6); }
    a = 200 * oE((n - I.td) / .3); z = 200 * ioC((n - I.tu) / .36); if (I.dn) z = 0; if (I.td < 0 || a <= 0 || z >= 199) return; // 누르면 그 자리에서 색면이 퍼지고, 떼면 그 자리부터 갈라진다
    if (z <= 0) add(FRONT, max(PL, x - a), min(PR, x + a), PB, PT, 0, 0); else { add(FRONT, max(PL, x - a), max(PL, x - z), PB, PT, 0, 0); add(FRONT, min(PR, x + z), min(PR, x + a), PB, PT, 0, 0); }
  }
  function listen(I) {
    var a = I.host.closest('a,button') || I.host, off = [];
    function on(t, n, f) { t.addEventListener(n, f, { passive: true }); off.push(function () { t.removeEventListener(n, f); }); }
    function now() { return performance.now() / 1000; }
    function at(e) { var r = I.host.getBoundingClientRect(), k = H / r.height, y = 43 - (e.clientY - r.top) * k; I.py = max(-5, min(43, y)); I.px = max(-6, min(170, (e.clientX - r.left) * k - .6 - y * SK)); }
    function kick(a) { for (var l = 0; l < 5; l++) { var d = (I.px - LC[l]) / 34; I.v[l] += a * exp(-d * d / 2) * (l & 1 ? .8 : 1.1); } }
    function wv(k, d) { if (I.w.length < 7) I.w.push({ x: I.px, t: I.now + (d || 0), k: k }); }
    function enter() { if (I.on) return; I.now = now(); I.on = 1; if (!I.busy) I.q[7] = I.px; I.busy = true; kick(13); wv(12); }
    function leave() { if (I.dn) up(); if (!I.on) return; I.on = 0; I.now = now(); kick(-7); }
    function down() { I.now = now(); I.dn = 1; I.busy = true; I.td = I.now; I.dx = I.px; I.v[5] += 14; }
    function up() { if (!I.dn) return; I.now = now(); I.tu = max(I.now, I.td + .16); I.dn = 0; for (var l = 0; l < 5; l++) I.v[l] += l & 1 ? 11 : 17; I.v[6] += 3; wv(14); wv(11, .09); wv(8, .18); }
    on(a, 'pointerenter', function (e) { if (still.matches) return; if (e.pointerType === 'mouse' || e.pointerType === 'pen') { at(e); enter(); } });
    on(a, 'pointermove', function (e) { if (!I.on) return; var x = I.px; at(e); I.v[6] += max(-.9, min(.9, (I.px - x) * .05)); });
    on(a, 'pointerleave', leave);
    on(a, 'pointerdown', function (e) { if (still.matches) return; at(e); if (e.pointerType === 'touch') { enter(); } down(); });
    on(window, 'pointerup', function (e) { up(); if (e.pointerType === 'touch') leave(); });
    on(window, 'pointercancel', function () { up(); leave(); });
    on(a, 'focus', function () { if (still.matches || !a.matches(':focus-visible')) return; I.px = LAMP; I.py = MID; enter(); });
    on(a, 'blur', leave);
    on(a, 'keydown', function (e) { if (e.key === 'Enter' && !still.matches) { down(); setTimeout(up, 170); } });
    I.off = off;
  }

  /* ───────── 9. 붙이기 · 멈춤 ───────── */
  var LIVE = [], clock = 0, last = 0, raf = 0, frozen = false, still = matchMedia('(prefers-reduced-motion: reduce)'), STILL = 5.49;
  function mount(host) {
    if (host.__bora) return; var cv = document.createElement('canvas'), c = null, i;
    try { P3 = matchMedia('(color-gamut: p3)').matches; c = cv.getContext('2d', P3 ? { colorSpace: 'display-p3' } : undefined); if (P3 && !(c.getContextAttributes && c.getContextAttributes().colorSpace === 'display-p3')) P3 = false; } catch (e) { c = null; }
    if (P3) { PURP[0] = 102.6; PURP[1] = 65.2; PURP[2] = 208.1; } // #6d3fd8 을 display-p3 좌표로
    if (!c) { host.classList.add('is-still'); return; } // 캔버스가 없으면 logo.css 의 정지 SVG
    var I = host.__bora = { host: host, cv: cv, c: c, s: 1, vis: true, busy: false, on: 0, dn: 0, px: LAMP, py: MID, dx: LAMP, td: -9, tu: -9, now: 0, hn: 0, w: [], q: new Float64Array(9), v: new Float64Array(9), g: new Float64Array(9), hist: [] };
    for (i = 0; i < 16; i++) I.hist.push(new Float64Array(8));
    cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'position:absolute;pointer-events:none;max-width:none;display:block'; if (getComputedStyle(host).position === 'static') host.style.position = 'relative'; host.appendChild(cv);
    I.size = function () {
      var k = host.clientHeight / H, d = I.d = window.devicePixelRatio || 1, w, h; d = d < 2 ? d * 2 : min(4, d); w = Math.round(CW * k * d); h = Math.round(CH * k * d); I.s = k * d; if (!w || cv.width === w && cv.height === h) return;
      cv.width = w; cv.height = h; w = cv.style; w.width = cv.width / d + 'px'; w.height = h / d + 'px'; w.left = -Math.round(BL * k * d) / d + 'px'; w.top = -Math.round(BV * k * d) / d + 'px';
    };
    I.size(); listen(I); LIVE.push(I);
    if (window.ResizeObserver) { I.ro = new ResizeObserver(function () { I.size(); draw(I); }); I.ro.observe(host); }
    if (window.IntersectionObserver) { I.io = new IntersectionObserver(function (e) { I.vis = e[e.length - 1].isIntersecting; start(); }); I.io.observe(host); }
  }
  function drop(I) { I.off.forEach(function (f) { f(); }); if (I.ro) I.ro.disconnect(); if (I.io) I.io.disconnect(); LIVE.splice(LIVE.indexOf(I), 1); I.host.__bora = null; }
  function draw(I) { if (I.d !== (window.devicePixelRatio || 1)) I.size(); var q = still.matches && !frozen; paint(I, q ? STILL : clock, q); }
  function drawAll() { for (var i = 0; i < LIVE.length; i++) draw(LIVE[i]); }
  function tick(now) {
    raf = 0; if (frozen || document.hidden || still.matches) return;
    var dt = min(.05, max(0, now - (last || now)) / 1000), i, I, any = false; last = now; clock += dt;
    for (i = LIVE.length; i--;) { I = LIVE[i]; if (!I.host.isConnected) { drop(I); continue; } if (!I.vis) continue; any = true; I.now = performance.now() / 1000; step(I, dt); draw(I); }
    if (any) raf = requestAnimationFrame(tick);
  }
  function start() { if (!raf && !frozen && !document.hidden && !still.matches) { last = 0; raf = requestAnimationFrame(tick); } }
  function init() {
    try { if (sessionStorage.getItem('bora-logo')) clock = 2.4; else sessionStorage.setItem('bora-logo', '1'); } catch (e) {}
    document.querySelectorAll('[data-bora-logo]').forEach(mount); drawAll(); start();
    document.addEventListener('visibilitychange', start); window.addEventListener('pageshow', start);
    if (still.addEventListener) still.addEventListener('change', function () { drawAll(); start(); });
  }
  window.boraLogo = {
    scan: function () { document.querySelectorAll('[data-bora-logo]').forEach(mount); drawAll(); start(); }, // 머리줄을 새로 그린 뒤 다시 붙인다
    replay: function (from) { frozen = false; clock = typeof from === 'number' ? max(0, from) / 1000 : 0; drawAll(); start(); },
    seek: function (ms) { frozen = true; if (raf) cancelAnimationFrame(raf); raf = 0; clock = max(0, ms) / 1000; for (var i = 0; i < LIVE.length; i++) LIVE[i].busy = false; drawAll(); }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
