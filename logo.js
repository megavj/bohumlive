/*! 보험라이브 로고 "액체 크롬 3D" — WebGL2 직접 구현, 외부 파일·라이브러리 없음.
    글자 외곽선은 Pretendard Black(SIL OFL 1.1)에서 뽑아 변형. */
(function () {
'use strict';
if (window.boraLogo) return;

/* ───────── 1. 글자 데이터: 이름, 중심 x, 안쪽으로 좁힌 외곽선(화면에서 RHO 만큼 불려 모서리가 액체처럼 둥글어짐) ───────── */
var S = 1 / 2591.3, G = S * .965, RHO = 106, W = 3.64, BX = .34, BY = .18, CAM = 5, N = 128, TAU = Math.PI * 2;
var LET = [
  ['보', -3701, 'M779 -662L91 -662L91 -154L603 -154L603 838L415 838L415 516L-423 516L-423 838L-613 838L-613 -154L-95 -154L-95 -662L-779 -662L-779 -810L779 -810ZM-423 -38L-423 402L415 402L415 -38Z'],
  ['험', -1852, 'M732 874L554 874L554 264L398 264L398 158L554 158L554 -42L732 -42ZM732 -322L-400 -322L-400 -874L732 -874ZM-234 -390L566 -390L566 -806L-234 -806ZM228 760L-162 760L-162 874L-348 874L-348 760L-732 760L-732 670L228 670ZM-280 404C-506 404 -668 309 -668 177C-668 39 -506 -52 -280 -52C-55 -52 106 39 106 177C106 309 -53 404 -280 404ZM-277 370C-123 370 -28 315 -28 182C-28 37 -123 -21 -277 -18C-437 -21 -529 37 -525 182C-529 315 -437 370 -277 370Z'],
  ['라', 76, 'M526 874L334 874L334 -874L526 -874L526 20L770 20L770 158L526 158ZM-22 838L-770 838L-770 680L-216 680L-216 244L-770 244L-770 -810L58 -810L58 -650L-580 -650L-580 92L-22 92Z'],
  ['이', 1884, 'M700 874L504 874L504 -874L700 -874ZM-260 845C-513 848 -700 524 -700 16C-700 -499 -513 -820 -260 -820C-14 -820 172 -499 172 16C172 524 -14 848 -260 845ZM-260 617C-117 620 -18 424 -18 12C-18 -406 -117 -596 -260 -596C-414 -596 -510 -406 -510 12C-510 424 -414 620 -260 617Z'],
  ['브', 3701, 'M779 -660L-779 -660L-779 -810L779 -810ZM-423 838L-613 838L-613 -222L603 -222L603 838L415 838L415 494L-423 494ZM-447 -98L-447 364L425 364L425 -98Z']
];
var X = LET.map(function (l) { return l[1] * S; });

/* ───────── 2. 굽기: 외곽선 → 거리장 + 부푼 표면의 법선 (글자마다 128x128) ───────── */
function segs(d) {
  var o = [], re = /([MLCZ])([^MLCZ]*)/g, m, x = 0, y = 0, sx = 0, sy = 0, n, k;
  while ((m = re.exec(d))) {
    n = (m[2].match(/-?\d+/g) || []).map(function (v) { return v * G; });
    if (m[1] === 'M') { x = sx = n[0]; y = sy = n[1]; }
    else if (m[1] === 'L') { o.push(x, y, x = n[0], y = n[1]); }
    else if (m[1] === 'C') {
      var x0 = x, y0 = y;
      for (k = 1; k < 9; k++) {
        var t = k / 8, u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, e = t * t * t;
        o.push(x, y, x = a * x0 + b * n[0] + c * n[2] + e * n[4], y = a * y0 + b * n[1] + c * n[3] + e * n[5]);
      }
    } else if (x !== sx || y !== sy) { o.push(x, y, x = sx, y = sy); }
  }
  return o;
}
function dist(g, k, px, py) {
  var ax = g[k], ay = g[k + 1], bx = g[k + 2] - ax, by = g[k + 3] - ay, wx = px - ax, wy = py - ay, t = (wx * bx + wy * by) / (bx * bx + by * by);
  t = t < 0 ? 0 : t > 1 ? 1 : t; wx -= bx * t; wy -= by * t; return Math.sqrt(wx * wx + wy * wy);
}
function blur(F, T, times) {
  for (var p = 0, i, j, k; p < times; p++) {
    for (j = 1; j < N - 1; j++) for (i = 1; i < N - 1; i++) { k = j * N + i; T[k] = (F[k - 1] + 2 * F[k] + F[k + 1]) / 4; }
    for (j = 2; j < N - 2; j++) for (i = 1; i < N - 1; i++) { k = j * N + i; F[k] = (T[k - N] + 2 * T[k] + T[k + N]) / 4; }
  }
}
function bake(ix, out) {
  var g = segs(LET[ix][2]), m = g.length, n = N * N, h = 1 / N, r = RHO * G, KA = .8, i, j, k, q, a, b, c, l;
  var D = new Float32Array(n), U = new Float32Array(n), A = new Float32Array(n), B = new Float32Array(n), C = new Float32Array(n), T = new Float32Array(n);
  // 거리: 8x8 묶음마다 가까운 선분만 추려 계산
  for (b = 0; b < N; b += 8) for (a = 0; a < N; a += 8) {
    var cx = (a + 4) * h - .5, cy = (b + 4) * h - .5, best = 9, ds = [], near = [];
    for (k = 0; k < m; k += 4) { ds.push(l = dist(g, k, cx, cy)); if (l < best) best = l; }
    for (k = 0; k < m; k += 4) if (ds[k / 4] <= best + 11.4 * h) near.push(k);
    for (j = b; j < b + 8; j++) for (i = a; i < a + 8; i++) {
      for (best = 9, k = 0; k < near.length; k++) { l = dist(g, near[k], (i + .5) * h - .5, (j + .5) * h - .5); if (l < best) best = l; }
      D[j * N + i] = best;
    }
  }
  // 안팎: 줄마다 교차점 홀짝
  for (j = 0; j < N; j++) {
    var py = (j + .5) * h - .5, xs = [];
    for (k = 0; k < m; k += 4) if ((g[k + 1] <= py) !== (g[k + 3] <= py)) xs.push(g[k] + (py - g[k + 1]) * (g[k + 2] - g[k]) / (g[k + 3] - g[k + 1]));
    for (i = 0; i < N; i++) { for (c = 0, k = 0; k < xs.length; k++) if (xs[k] > (i + .5) * h - .5) c++; k = j * N + i; D[k] = (c & 1 ? -D[k] : D[k]) - r; }
  }
  blur(D, T, 2);
  // 부풀림: 안쪽에서 ∇²u=-2, 테두리 u=0 을 풀면 높이=√u 인 매끈한 관 모양이 된다
  var I = [], Q = [], nb = [-1, 1, -N, N];
  function ghost(k, q) { return D[q] < 0 ? U[q] : U[k] * Math.max(-3, D[q] / D[k]); }
  for (j = 1; j < N - 1; j++) for (i = 1; i < N - 1; i++) {
    k = j * N + i; if (D[k] >= 0) continue;
    for (c = 4, a = 0; a < 4; a++) { q = k + nb[a]; if (D[q] >= 0) c -= Math.max(-3, D[q] / D[k]); }
    I.push(k); Q.push(1 / c); U[k] = -D[k] * .08;
  }
  for (l = 0; l < 44; l++) for (a = 0; a < I.length; a++) { k = I[a]; U[k] += 1.7 * ((U[k - 1] + U[k + 1] + U[k - N] + U[k + N] + 2 * h * h) * Q[a] - U[k]); if (U[k] < 1e-6) U[k] = 1e-6; }
  for (j = 1; j < N - 1; j++) for (i = 1; i < N - 1; i++) {
    k = j * N + i;
    if (D[k] < 0) {
      a = (ghost(k, k + 1) - ghost(k, k - 1)) * N / 2; b = (ghost(k, k + N) - ghost(k, k - N)) * N / 2;
      l = Math.sqrt(KA * KA * (a * a + b * b) + 4 * KA * U[k]) || 1; A[k] = -KA * a / l; B[k] = -KA * b / l; C[k] = 2 * Math.sqrt(KA * U[k]) / l;
    } else { a = D[k + 1] - D[k - 1]; b = D[k + N] - D[k - N]; l = Math.sqrt(a * a + b * b) || 1; A[k] = a / l; B[k] = b / l; }
  }
  blur(A, T, 3); blur(B, T, 3); blur(C, T, 3);
  for (k = 0, q = ix * n * 4; k < n; k++) { out[q++] = D[k]; out[q++] = A[k]; out[q++] = B[k]; out[q++] = C[k]; }
}

/* ───────── 3. 셰이더 ───────── */
var HEAD = '#version 300 es\nprecision highp float;precision highp sampler2DArray;in vec2 v;out vec4 o;' +
'uniform sampler2DArray uA;uniform float uT,uPx;uniform vec2 uV;uniform vec4 uL,uW;uniform float uF,uS;' +
'float S(float a,float b,float x){return smoothstep(a,b,x);}float G(float x,float w){x/=w;return exp(-x*x);}' +
// 가상의 스튜디오: 단어 전체를 가로지르는 액체 수평선(흰 선) + 위는 파랑·하늘, 아래는 마젠타·분홍
'vec3 env(vec3 r,vec2 p,float heat){' +
' float hue=.5+.5*sin(p.x*1.15+1.75-uT*.9+r.x*.6+uL.x*1.5+heat*2.4);' +
' float wave=.20*sin(p.x*1.9-uT*1.5)+.10*sin(p.x*4.3+uT*2.1+1.);' +
' float y=r.y*uF-r.x*(.22-uL.x*.55)+p.y*1.2+wave-uL.y*.5;' +
' vec3 deep=mix(vec3(.13,.04,.60),vec3(.34,.01,.53),hue),low=mix(vec3(.50,.12,1.),vec3(1.,.08,.62),hue);' +
' vec3 c=mix(low,deep,S(-.70,-.02,y));' +
' c=mix(c,mix(vec3(.75,.45,1.),vec3(1.,.55,.80),hue),G(y+1.02,.20)*.85);' +
' vec3 up=mix(vec3(.10,.36,1.),vec3(.45,.18,.98),hue),sky=mix(vec3(.60,.52,1.),up,S(.12,.42,y));' +
' sky=mix(sky,mix(vec3(.10,.80,1.),vec3(.80,.40,1.),hue),S(.62,1.05,y));' +
' c=mix(c,sky,S(.03,.10,y));c=mix(c,mix(vec3(1.),vec3(.80,.80,1.),uS),G(y-.13,uL.w));' +
' c=mix(c,c*c*.6+vec3(.95,.16,.70)*(.35+.65*S(-.4,.6,y)),heat*.75);' +
// 크게 볼 때만: 천천히 도는 작은 조명(작은 크기에서는 획이 끊겨 보여 뺀다)
' {vec2 l=r.xy-vec2(-.42+.30*sin(uT*.8+p.x)+uL.x,.56+.16*cos(uT*1.1)+uL.y*.6);c=mix(c,vec3(1.),G(length(l*vec2(1.,1.25)),.24)*.9*(1.-uS));}' +
' float s=p.x+p.y*.45+r.x*.30;' +
' for(int i=0;i<2;i++){float a=s-(i==0?uW.x:uW.z);vec3 k=vec3(G(a-.05,.12),G(a,.10),G(a+.05,.12))*(i==0?uW.y:uW.w);c=mix(c,vec3(1.),k);}' +
' return c;}' +
'vec3 hot(vec3 c,vec3 n,float k){float l=dot(c,vec3(.3,.5,.2));vec3 h=mix(vec3(.34,.0,.40),vec3(.98,.02,.55),S(.06,.30,l));h=mix(h,vec3(1.,.20,.62),S(.30,.55,l));h=mix(h,vec3(1.,.93,.98),S(.62,.92,l));return mix(c,h,k);}' +
'float edge(vec2 p){vec2 e=uV-abs(p);return clamp(e.x/.10,0.,1.)*clamp(e.y/.05,0.,1.);}';

var FS_L = HEAD +
'uniform vec3 uC,uK;uniform mat3 uR;uniform vec4 uM,uD[3],uP[2],uH;uniform vec3 uE;uniform float uZ;uniform int uN;' +
'const float TT=.092,RR=.058;' +
'float gl(vec2 p){vec2 c=clamp(p,-.492,.492);return texture(uA,vec3(c+.5,uM.w)).r+length(p-c);}' +
'vec2 warp(vec2 p){return p+uM.y*vec2(sin(p.y*8.+uT*17.),sin(p.x*7.-uT*15.+1.));}' +
// 글자(두께 있는 거리장) ↔ 방울(공) ↔ 튀는 방울들의 부드러운 합
'float map(vec3 q){' +
' vec2 w=vec2(gl(warp(q.xy))+RR,abs(q.z)-TT+RR);' +
' float d=min(max(w.x,w.y),0.)+length(max(w,0.))-RR;' +
' if(uM.x<.999)d=mix(length(q*vec3(1.,1.15,1.25))-.27,d,uM.x);' +
' d*=uZ;' +
' for(int i=0;i<uN;i++){float e=length((q-uD[i].xyz)*uK)-uD[i].w,h=clamp(.5+.5*(d-e)/.08,0.,1.);d=mix(d,e,h)-.08*h*(1.-h);}' +
' return d;}' +
'void main(){' +
' vec3 ro=vec3(0.,0.,5.),rd=normalize(vec3(v,0.)-ro),lo=((ro-uC)*uR)/uK,ld=(rd*uR)/uK;' +
' vec3 b=uN>0?vec3(.72,.70,.62):uM.x<.999?vec3(.44,.44,.32):vec3(.44,.44,.13),a1=(-b-lo)/ld,a2=(b-lo)/ld,mn=min(a1,a2),mx=max(a1,a2);' +
' float t=max(max(mn.x,mn.y),mn.z),te=min(min(mx.x,mx.y),mx.z),px=uPx,m=9.,tm=t,d;' +
' if(t>te)discard;' +
' for(int i=0;i<52;i++){d=map(lo+ld*t)+px*.5;if(d<m){m=d;tm=t;}if(d<.0005){m=0.;break;}if(t>te)break;t+=i>24?max(d*1.7,.006):i>16?d*1.7:d*.9;}' +
// 아주 비스듬히 스치는 광선: 보폭을 키워 끝까지 가고, 횟수가 다 되면 표면 바로 앞이므로 닿은 것으로 본다(흰 틈 방지)
' if(t<te&&d<.003){m=0.;tm=t;}' +
' float al=clamp(1.-m/px,0.,1.)*edge(v);if(al<=0.)discard;' +
' vec3 q=lo+ld*tm,P=ro+rd*tm;' +
' vec3 n=texture(uA,vec3(warp(q.xy)+.5,uM.w)).gba;n.z=(n.z+.02)*S(-.01,RR,abs(q.z)-TT+RR)*(q.z<0.?-1.:1.)+1e-4;' +
' if(uN>0||uM.x<.999){vec2 e=vec2(.005,-.005);' +
'  vec3 g=normalize(e.xyy*map(q+e.xyy)+e.yyx*map(q+e.yyx)+e.yxy*map(q+e.yxy)+e.xxx*map(q+e.xxx));' +
'  float k=S(.55,1.,uM.x);for(int i=0;i<uN;i++)k*=S(-.02,.10,length((q-uD[i].xyz)*uK)-uD[i].w);' +
'  n=mix(g,normalize(n),k);}' +
' n=normalize(uR*(n/uK));' +
// 표면 잔물결: 출렁임 + 누른 자리에서 퍼지는 파문 + 포인터 자석 볼록
' vec2 g=uM.z*vec2(cos(P.x*17.+sin(P.y*9.+uT*5.)*1.3+uT*9.),cos(P.y*19.-sin(P.x*8.-uT*4.)*1.3-uT*8.))*.30;' +
' for(int i=0;i<2;i++){vec4 a=uP[i];if(a.w>0.){vec2 e=P.xy-a.xy;float l=length(e)+1e-4,s=l-a.z;g+=e/l*a.w*cos(s*24.)*exp(-s*s*26.);}}' +
' vec2 e=P.xy-uH.xy;g+=e*uH.z*exp(-dot(e,e)*uH.w);' +
' n.xy+=g*(.25+.75*abs(n.z));n=normalize(n);' +
' float f=max(dot(n,-rd),0.);' +
' vec3 c=env(reflect(rd,n),P.xy,uL.z);' +
' c=mix(c,vec3(1.,.14,.62),S(.55,.98,n.x)*.62);c=mix(c,vec3(.10,.66,1.),S(.55,.98,-n.x)*.55);' +
' for(int i=0;i<uN;i++)c=hot(c,n,uE[i]*S(.09,-.02,length((q-uD[i].xyz)*uK)-uD[i].w));' +
' c=mix(c,vec3(.15,.02,.46),pow(1.-f,2.2)*.9);' +
' o=vec4(c*al,al);}';

// 그림자(글자 거리장을 흐리게) · 방울(메타볼 + 끝이 가늘어지는 물방울)
var FS_X = HEAD +
'uniform int uO,uN;uniform vec4 uC,uK,uM,uB[16];' +
'void main(){vec2 p=v-uC.xy;float al=0.;vec3 c=vec3(0.);' +
' if(uO==0){vec2 q=p/uK.xy,k=clamp(q,-.492,.492);float d=(texture(uA,vec3(k+.5,uM.x)).r+length(q-k))*min(abs(uK.x),abs(uK.y));' +
'  float hue=.5+.5*sin(v.x*1.15+1.75-uT*.9);c=mix(vec3(.16,.22,.95),vec3(.72,.10,.80),hue);al=uM.y*(1.-S(-uM.z*.5,uM.z,d));}' +
' else{float f=1e-6,tn=0.;vec2 g=vec2(0.);' +
'  for(int i=0;i<uN;i++){vec2 d=v-uB[i].xy;float q=dot(d,d)+1e-6,k=uB[i].z*uB[i].z/q;k*=k;f+=k;g+=d*k/q;tn+=k*uB[i].w;}' +
'  if(uC.w>0.){vec2 b=uK.xy-uC.xy;float h=clamp(dot(p,b)/(dot(b,b)+1e-6),0.,1.),r=uC.w*(1.-h)*(1.-h)*(1.+2.*h)+.007;vec2 d=p-b*h;float q=dot(d,d)+1e-6,k=r*r/q;k*=k;f+=k;g+=d*k/q;tn+=k;}' +
'  float s=pow(f,-.25),gs=length(g)*s/f;al=clamp((1.-s)/(gs*uPx)+.5,0.,1.);if(al<=0.)discard;tn/=f;s=min(s,1.);' +
'  vec3 n=vec3(normalize(g+1e-9)*s,sqrt(max(1.-s*s,0.)));c=env(reflect(vec3(0.,0.,-1.),n)*1.15,v,0.);c=hot(c,n,tn);' +
'  c=mix(c,mix(vec3(.15,.02,.46),vec3(.46,.0,.36),tn),pow(1.-n.z,2.2)*.85);c=mix(c,vec3(1.),G(length(n.xy-vec2(-.34,.42)),.24)*.95);}' +
' al*=edge(v);o=vec4(c*al,al);}';
var VS = '#version 300 es\nin vec2 a;uniform vec4 uQ;uniform vec2 uV;out vec2 v;void main(){v=mix(uQ.xy,uQ.zw,a);gl_Position=vec4(v/uV,0.,1.);}';

/* ───────── 4. 시간표(모두 t 초의 순수 함수 → seek 가능) ───────── */
var HIT = [.20, .365, .53, .695, .86], FL = .66, LAND = HIT.map(function (h) { return h + FL; });
var SPIN = [[0, 1], [1, 0], [0, -1], [-1, 0], [0, 1]];          // 등장 회전축(x,y)
var T1 = 6.0, PER = 7.2;                                        // 첫 큰 동작, 반복 간격
var P = [0, 1, 2, 3, 4].map(function (i) { return { i: i, x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, sx: 1, sy: 1, sz: 1, m: 1, w: 0, r: 0, h: 0, v: 1, R: new Float32Array(9) }; });
var ORD = P.slice(), DROP = new Float32Array(17 * 6), nDrop = 0;
function cl(x, a, b) { return x < a ? a : x > b ? b : x; }
function ss(a, b, x) { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }
function rnd(n) { n = Math.sin(n * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); }
function hop(u) { return u > 0 && u < 1 ? 4 * u * (1 - u) : 0; }

// 착지 뒤의 젤리 감쇠 진동
function settle(p, a, A) {
  if (a < 0 || a > 1.6) return;
  var q = Math.exp(-5.6 * a) * Math.sin(24 * a - .6) * A;
  p.sy *= 1 - q; p.sx *= 1 + q * .62; p.sz *= 1 + q * .5;
  p.w += .040 * A * 3 * Math.exp(-4.6 * a) * ss(0, .06, a); p.r += 2.6 * A * Math.exp(-2.8 * a) * ss(0, .05, a); p.h += 1.9 * A * Math.exp(-10 * a) * ss(0, .03, a);
}
// 도약: 떠오르며 한 바퀴 돌고 착지
function leap(p, a, F, zm, tx, ty, A) {
  var u = a / F; if (u <= 0) return;
  if (u < 1) {
    var e = 1 - Math.pow(1 - u, 2.1), st = (1 - 2 * u);
    p.z += zm * hop(u); p.y += .07 * hop(u);
    p.rx -= TAU * tx * (1 - e) * (u < .02 ? 0 : 1); p.ry -= TAU * ty * (1 - e) * (u < .02 ? 0 : 1); p.rz += .16 * (tx + ty) * hop(u);
    p.sy *= 1 + .20 * st * st * A * 3; p.sx *= 1 - .10 * st * st * A * 3; p.w += .03 * (1 - u); p.r += .55;
  } else {
    a -= F; settle(p, a, A);
    var k = Math.exp(-6 * a) * Math.sin(15 * a) * A; p.ry += k * ty * 1.1; p.rx += k * tx * 1.1; p.z += .12 * hop(a / .2) * A * 3;
  }
}
function splash(a, x, y, seed, pw, n, f) {
  for (var q = 0; q < n && nDrop < 16; q++) {
    var s = seed * 7 + q, bg = q === (seed % n), life = bg ? .60 : .34 + .20 * rnd(s); if (a < 0 || a > life) continue;
    var d = ((q + .15 + .7 * rnd(s + .3)) / n) * 2 - 1, vx = d * (f ? 1.5 : .85) * pw, vy = (bg ? 2.2 : 1.25 + .9 * rnd(s + .6) - .4 * d * d) * pw, u = a / life, o = nDrop++ * 6;
    DROP[o] = x + d * (f ? .06 : .26) + vx * a; DROP[o + 1] = y + vy * a - 3.7 * a * a; DROP[o + 2] = f ? .5 : -.16;
    DROP[o + 3] = (bg ? .078 : .026 + .026 * rnd(s + .9)) * (f ? 1.2 : 1) * Math.pow(1 - u, .38) * ss(0, .1, u + .02); DROP[o + 4] = f ? 1 : .12;
  }
}
// 크롬 물수제비 방울: H=튀는 시각들, dir=방향
var DX = [0, 0, 0], YB = .12, YA = .26, ZA = .75; // 튀는 바닥 높이·솟는 높이·앞으로 나오는 정도
function skipPos(t, H, dir) {
  var n = 5, a, j, x0, x1, v, first = dir > 0 ? 0 : 4;
  if (t < H[0]) { v = (t - H[0] + .22) / .22; if (v < 0) return 0; x1 = X[first]; x0 = x1 - dir * .92; DX[0] = x0 + (x1 - x0) * v; DX[1] = YB + .30 - .30 * v * v; DX[2] = .25 + ZA * .6 * (1 - v); return 1; }
  for (j = 0; j < n - 1; j++) if (t < H[j + 1]) {
    a = dir > 0 ? j : 4 - j; v = (t - H[j]) / (H[j + 1] - H[j]); x0 = X[a]; x1 = X[a + dir];
    DX[0] = x0 + (x1 - x0) * v; DX[1] = YB + YA * hop(v); DX[2] = .25 + ZA * hop(v); return 1;
  }
  return 0;
}
// 머리(HX) → 꼬리(TX): 끝이 가늘어지는 한 방울. 꼬리에서 작은 방울 둘이 떨어져 나온다
var HX = [0, 0, 0, 0], TX = [0, 0, 0];
function skip(t, H, dir) {
  if (!skipPos(t, H, dir)) return;
  HX[0] = DX[0]; HX[1] = DX[1]; HX[2] = DX[2]; HX[3] = .142;
  if (!skipPos(t - .062, H, dir)) { DX[0] = HX[0] - dir * .3; DX[1] = HX[1] + .06; DX[2] = HX[2]; }
  var l = Math.min(1, .50 / (Math.abs(DX[0] - HX[0]) + Math.abs(DX[1] - HX[1]) + .001)); for (var j = 0; j < 3; j++) TX[j] = HX[j] + (DX[j] - HX[j]) * l;
  for (var k = 0; k < 2 && nDrop < 16; k++) if (skipPos(t - .092 - .036 * k, H, dir)) { var o = nDrop++ * 6; DROP[o] = DX[0]; DROP[o + 1] = DX[1]; DROP[o + 2] = DX[2]; DROP[o + 3] = .042 - .016 * k; DROP[o + 4] = 1; }
}
var AH = [new Float64Array(5), new Float64Array(5), new Float64Array(5)];
for (var ai = 0; ai < 5; ai++) { AH[0][ai] = .30 + .058 * ai; AH[1][ai] = .26 + .132 * ai; AH[2][ai] = .12 + .034 * ai; }

var SW = [0, 0, 0, 0], PR = [], NONE = { x: 0, y: 0, h: 0, gx: 0, gy: 0 };
function sweep(t, t0, dur, amp, slot) { var u = (t - t0) / dur; if (u > 0 && u < 1) { SW[slot] = -2.7 + 5.4 * u; SW[slot + 1] = amp * ss(0, .1, u) * (1 - ss(.9, 1, u)); } }

function pose(t, H) {
  var i, j, k, p, a, d, u, g, w = ss(1.5, 2.4, t);
  nDrop = 0; HX[3] = 0; SW[1] = SW[3] = 0;
  var na = Math.floor((t - T1) / PER), ta = na >= 0 ? t - T1 - na * PER : -1, ty = na % 3, AT = na >= 0 ? AH[ty] : null;
  // 빛줄기: 등장 마무리, 평상시 주기, 큰 동작 뒤
  var cyc = ((t - T1) % PER + PER) % PER, sd = 0, sa = 0;
  sweep(t, 1.60, .78, 1, 0);
  if (t > 2.4) { if (t < T1) { sd = t < 4.2 ? 1 : -1; sa = t - (sd > 0 ? 2.5 : 4.3); } else if (cyc > 5) { sd = -1; sa = cyc - 5.1; } else if (cyc > 3) { sd = 1; sa = cyc - 3.1; } if (sd) sweep(sa, 0, 1.05, .9, 0); if (sd < 0) SW[0] = -SW[0]; }
  if (na >= 0) sweep(ta, ty === 1 ? .15 : .75, .85, 1, 2);
  for (i = 0; i < 5; i++) {
    p = P[i]; p.x = X[i]; p.y = p.z = p.rx = p.ry = p.rz = p.w = p.h = 0; p.sx = p.sy = p.sz = p.m = p.v = 1; p.r = .10;
    // 평상시: 파도처럼 이어지는 일렁임
    a = t * 1.9 - i * .72;
    p.y += .046 * Math.sin(a) * w; p.z += .14 * Math.sin(a * .8 + 1) * w; p.rz += .045 * Math.sin(a + .9) * w; p.ry += .17 * Math.sin(t * 1.15 - i * .55) * w; p.rx += .13 * Math.sin(t * 1.45 - i * .5 + 1) * w;
    p.w = .006;
    if (sd) { a = sa - (X[i] * sd + 2.45) / 5.4 * 1.05; if (a > 0) { u = hop(a / .40); p.z += .42 * u; p.y += .045 * u; p.rx -= .34 * u; p.r += .5 * u; if (a > .34) settle(p, a - .34, .17); } }
    // 등장
    a = t - HIT[i];
    if (a < 0) { p.v = 0; continue; }
    if (t < 4) {
      if (a < FL) { u = a / FL; g = 1 - Math.pow(1 - cl(u / .62, 0, 1), 3); d = .26 + .74 * g; p.sx *= d; p.sy *= d; p.sz *= d; p.m = ss(.06, .60, u); p.y -= .20 * (1 - g); p.h += .62 * (1 - u) * ss(0, .25, u); }
      leap(p, a, FL, 1.35, SPIN[i][0], SPIN[i][1], .34);
      for (j = 0; j < 5; j++) if (j !== i) { a = t - LAND[j] - Math.abs(X[i] - X[j]) / 6.5; if (a > 0 && a < .8 && t > LAND[i]) { d = Math.exp(-7 * a) * Math.sin(20 * a) * (j === 4 ? 1 : .5); p.z += .30 * d; p.ry += .22 * d * (X[i] > X[j] ? 1 : -1); p.y += .05 * d; } }
      splash(t - HIT[i], X[i], -.12, i + 1, 1, 3); splash(t - LAND[i], X[i], .24, i + 11, .95, 3);
    }
    // 큰 동작
    if (na >= 0 && ta < 3) {
      j = ty === 1 ? 4 - i : i; a = ta - AT[j];
      if (ty === 0) { leap(p, a, .56, 1.1, 0, i & 1 ? -1 : 1, .28); splash(a - .56, X[i], .24, i + 21, .9, 3); }
      else if (ty === 1) {
        if (a > 0) { settle(p, a, .42); p.m = 1 - .24 * Math.exp(-6 * a) * ss(0, .07, a); p.z += .55 * hop((a - .06) / .42); p.ry += .5 * Math.exp(-4 * a) * Math.sin(13 * a); }
        splash(a, X[i], .24, i + 31, 1, 4);
      } else { leap(p, a, .66, .95, -1, 0, .30); splash(a - .66, X[i], .24, i + 41, .85, 2); }
    }
  }
  YB = .12; YA = .24; ZA = .60;
  if (t < .9) { skip(t, HIT, 1); if (t > .12 && skipPos(t, HIT, 1)) { SW[2] = DX[0] - .25; SW[3] = .85; } }
  else if (t < 1.6) sweep(t, .55, 1.12, .9 * ss(.9, 1, t), 2);
  if (na >= 0 && ta < 1.2 && ty < 2) YB = .29, YA = .13, ZA = .30, skip(ta, AT, ty === 1 ? -1 : 1);
  // 포인터: 자석처럼 끌려 나오고 기울어짐 / 누르면 그 자리에서 충격파
  if (H.h > .001) for (i = 0; i < 5; i++) {
    p = P[i]; d = H.x - X[i]; a = Math.exp(-d * d / .42) * H.h;
    p.z += .50 * a; p.y += .035 * a; p.ry += cl(d, -.9, .9) * .50 * H.h * Math.exp(-Math.abs(d) * .9); p.rx -= cl(H.y, -.6, .6) * 1.0 * a; p.r += .45 * a; p.sx *= 1 + .05 * a; p.sy *= 1 + .05 * a;
    p.x -= .15 * cl(d / .5, -1, 1) * H.h; // 이웃 전체를 같은 폭으로 밀어 겹치지 않게
  }
  for (k = 0; k < PR.length; k++) {
    var q = PR[k], b = t - q.t; if (b < 0 || b > 2.6) continue;
    for (i = 0; i < 5; i++) {
      p = P[i]; d = X[i] - q.x; a = b - Math.abs(d) / 7.5; if (a < 0 || !p.v) continue;
      if (q.a >= 1) leap(p, a, .56, 1.0, 0, d < 0 ? -1 : 1, .32);
      else { p.z += .60 * hop(a / .34) * q.a * 2; p.y += .05 * hop(a / .34); p.ry += .8 * q.a * Math.exp(-5 * a) * Math.sin(14 * a) * (d < 0 ? -1 : 1); if (a > .3) settle(p, a - .3, .34 * q.a * 1.6); }
    }
    if (q.a >= 1) { splash(b, q.x, q.y, 51, 1.15, 7, 1); }
    sweep(t, q.t, .7, q.a >= 1 ? 1 : .9, 2);
  }
  for (i = 0; i < 5; i++) if (P[i].z > .9) P[i].z -= (P[i].z - .9) * .55 * Math.min(1, H.h * 1.5);
  // 단어 전체가 한 덩어리로 기운다
  var gy = .17 * Math.sin(t * .78 + .4) * w * (1 - .6 * H.h) + H.gx * .44, gx = .07 * Math.sin(t * 1.02 + 1.2) * w - H.gy * .42 + .05;
  if (t < 2.6) gy -= .30 * Math.exp(-Math.max(0, t - 1.5) * 4) * Math.cos(Math.max(0, t - 1.5) * 8);
  var A = Math.cos(gy), B = Math.sin(gy), C = Math.cos(gx), D = Math.sin(gx);
  for (i = 0; i < 5; i++) {
    p = P[i]; if (!p.v) continue;
    var cy = Math.cos(p.ry), sy = Math.sin(p.ry), cx = Math.cos(p.rx), sx = Math.sin(p.rx), cz = Math.cos(p.rz), sz = Math.sin(p.rz), R = p.R;
    var m0 = cy * cz + sy * sx * sz, m1 = cx * sz, m2 = -sy * cz + cy * sx * sz, m3 = -cy * sz + sy * sx * cz, m4 = cx * cz, m5 = sy * sz + cy * sx * cz, m6 = sy * cx, m7 = -sx, m8 = cy * cx;
    // 전체 회전 = Rx(gx)·Ry(gy)
    var g0 = A, g1 = D * B, g2 = -C * B, g3 = 0, g4 = C, g5 = D, g6 = B, g7 = -D * A, g8 = C * A;
    R[0] = g0 * m0 + g3 * m1 + g6 * m2; R[1] = g1 * m0 + g4 * m1 + g7 * m2; R[2] = g2 * m0 + g5 * m1 + g8 * m2;
    R[3] = g0 * m3 + g3 * m4 + g6 * m5; R[4] = g1 * m3 + g4 * m4 + g7 * m5; R[5] = g2 * m3 + g5 * m4 + g8 * m5;
    R[6] = g0 * m6 + g3 * m7 + g6 * m8; R[7] = g1 * m6 + g4 * m7 + g7 * m8; R[8] = g2 * m6 + g5 * m7 + g8 * m8;
    a = p.x * (1 - Math.max(0, p.z) / CAM); b = p.y; d = p.z; p.x = g0 * a + g3 * b + g6 * d; p.y = g1 * a + g4 * b + g7 * d + .012; p.z = g2 * a + g5 * b + g8 * d;
  }
}

/* ───────── 5. 로고 하나(캔버스 + GL) ───────── */
var atlas = new Float32Array(N * N * 20), baked = 0, all = [], wait = [], ids = 0;
var VX = W / 2 + BX, VY = .5 + BY, GL = null, LX = 0, LY = 0, LINE = 0, UD = new Float32Array(12), UE = new Float32Array(3), UP = new Float32Array(8), UB = new Float32Array(64);
function Logo(host) {
  var me = this, c = this.c = document.createElement('canvas');
  this.h = host; this.on = true; this.in = false; this.low = this.slow = this.ad = this.avg = this.was = this.n = 0; this.box = null;
  this.H = { x: 0, y: 0, h: 0, gx: 0, gy: 0 }; this.V = new Float64Array(3);
  c.setAttribute('aria-hidden', 'true');
  c.style.cssText = 'position:absolute;left:' + -BX / W * 100 + '%;top:' + -BY * 100 + '%;width:' + (W + 2 * BX) / W * 100 + '%;height:' + (1 + 2 * BY) * 100 + '%;max-width:none;pointer-events:none;display:block';
  this.build(); host.appendChild(c);
  c.addEventListener('webglcontextlost', function (e) { e.preventDefault(); me.g = null; still(me.h, true); });
  c.addEventListener('webglcontextrestored', function () { me.build(); me.ready(); still(me.h, false); if (frozen || mq.matches) paint(mq.matches ? HERO : clock); else wake(); });
}
// 컴파일만 걸어 두고(드라이버가 뒤에서 처리) 결과는 ready() 에서 확인
Logo.prototype.build = function () {
  var g = this.c.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
  if (!g) throw new Error('webgl2'); this.gl = g;
  this.pr = [FS_L, FS_X].map(function (fs) {
    var p = g.createProgram(); [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, fs]].forEach(function (a) { var s = g.createShader(a[0]); g.shaderSource(s, a[1]); g.compileShader(s); g.attachShader(p, s); });
    g.bindAttribLocation(p, 0, 'a'); g.linkProgram(p); return p;
  });
};
Logo.prototype.ready = function () {
  var g = this.gl, u = this.pr.map(function (p) {
    if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error('shader ' + g.getProgramInfoLog(p) + g.getAttachedShaders(p).map(function (s) { return g.getShaderInfoLog(s); }).join(' '));
    for (var o = { p: p }, i = 0, s; i < g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i++) { s = g.getActiveUniform(p, i).name.replace('[0]', ''); o[s] = g.getUniformLocation(p, s); }
    return o;
  });
  this.L = u[0]; this.X = u[1];
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), g.STATIC_DRAW);
  g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
  g.bindTexture(g.TEXTURE_2D_ARRAY, g.createTexture()); g.texImage3D(g.TEXTURE_2D_ARRAY, 0, g.RGBA16F, N, N, 5, 0, g.RGBA, g.FLOAT, atlas);
  [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]].forEach(function (a) { g.texParameteri(g.TEXTURE_2D_ARRAY, a[0], a[1]); });
  g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.clearColor(0, 0, 0, 0);
  this.g = g; this.size();
};
Logo.prototype.size = function () {
  var r = this.box = this.h.getBoundingClientRect(); if (!r.height) return;
  // 화면 픽셀보다 조금 크게 그려 줄인다(고해상도 휴대폰은 그대로). 느린 기기에서는 low 가 올라가 해상도를 낮춘다
  var k = window.devicePixelRatio || 1, d = Math.min(k, 3) * r.height, q = this.low ? (k > 2 ? .75 : 1) : k > 2.4 ? 1 : d < 60 ? 2 : d < 110 ? 1.5 : d < 330 ? 1.25 : 1, w = Math.round(2 * VX * d * q), h = Math.round(2 * VY * d * q);
  this.q = d * q; this.small = this.h.offsetHeight < 80; if (this.c.width !== w || this.c.height !== h) { this.c.width = w; this.c.height = h; }
};
function quad(u, x0, y0, x1, y1) { GL.uniform4f(u, Math.max(x0, -VX), Math.max(y0, -VY), Math.min(x1, VX), Math.min(y1, VY)); GL.drawArrays(GL.TRIANGLE_STRIP, 0, 4); }
function far(a, b) { return a.z - b.z; }
function common(u, t, l) { GL.useProgram(u.p); GL.uniform2f(u.uV, VX, VY); GL.uniform1f(u.uT, t); GL.uniform1f(u.uPx, 1 / l.q); GL.uniform1f(u.uF, l.small ? .50 : .60); GL.uniform1f(u.uS, l.small ? 1 : 0); GL.uniform4f(u.uL, LX, LY, 0, LINE); GL.uniform4fv(u.uW, SW); }
// 방울들(뒤/앞): 전부 한 번에 메타볼로
function drops(u, back) {
  var n = 0, x0 = 9, x1 = -9, y0 = 9, y1 = -9, k, o, d, a, x, y, e, hd = !back && HX[3] > 0;
  for (k = 0; k < nDrop; k++) {
    o = k * 6; if ((DROP[o + 2] < 0) !== back || DROP[o + 3] < .008) continue; d = CAM / (CAM - DROP[o + 2]); a = DROP[o + 3] * d; x = DROP[o] * d; y = DROP[o + 1] * d;
    UB[n * 4] = x; UB[n * 4 + 1] = y; UB[n * 4 + 2] = a; UB[n * 4 + 3] = DROP[o + 4]; n++; a = a * 1.7 + .02; x0 = Math.min(x0, x - a); x1 = Math.max(x1, x + a); y0 = Math.min(y0, y - a); y1 = Math.max(y1, y + a);
  }
  if (!n && !hd) return; GL.useProgram(u.p); GL.uniform4f(u.uW, 0, 0, 0, 0); // 방울에는 글자용 빛줄기를 비추지 않는다
  if (hd) {
    d = CAM / (CAM - HX[2]); e = CAM / (CAM - TX[2]); a = HX[3] * d; x = HX[0] * d; y = HX[1] * d; GL.uniform4f(u.uC, x, y, 0, a); GL.uniform4f(u.uK, TX[0] * e, TX[1] * e, 0, 0); a = a * 1.5 + .02;
    x0 = Math.min(x0, x - a, TX[0] * e - .05); x1 = Math.max(x1, x + a, TX[0] * e + .05); y0 = Math.min(y0, y - a, TX[1] * e - .05); y1 = Math.max(y1, y + a, TX[1] * e + .05);
  } else GL.uniform4f(u.uC, 0, 0, 0, 0);
  GL.uniform1i(u.uO, 1); GL.uniform1i(u.uN, n); GL.uniform4fv(u.uB, UB); quad(u.uQ, x0, y0, x1, y1);
}
Logo.prototype.draw = function (t, H) {
  var g = GL = this.g, L = this.L, Q = this.X, i, j, k, p, o, a, d, n, R, x0, x1, y0, y1, ex, ey, ez, er, hz; if (!g || g.isContextLost()) return;
  pose(t, H); LX = H.gx * .55; LY = H.gy * .55; LINE = this.small ? .085 : .07;
  g.viewport(0, 0, this.c.width, this.c.height); g.clear(g.COLOR_BUFFER_BIT);
  // 1) 색 그림자: 뜨면 옅고 넓게, 착지하면 진하게
  common(Q, t, this); g.uniform1i(Q.uO, 0);
  for (i = 0; i < 5; i++) {
    p = P[i]; if (!p.v) continue; a = Math.max(0, p.z); er = CAM / (CAM - p.z); ex = er * p.sx * Math.max(.3, Math.abs(p.R[0])) * (p.R[0] < 0 ? -1 : 1); ey = er * p.sy * Math.max(.3, Math.abs(p.R[4])) * (p.R[4] < 0 ? -1 : 1);
    d = .36 * Math.exp(-2.6 * a) * p.m * p.m * Math.min(1, ex * ex * ey * ey * 1.2); if (d < .01) continue; x0 = p.x * er + .012 + .05 * a; y0 = p.y * er - .060 - .10 * a;
    g.uniform4f(Q.uC, x0, y0, 0, 0); g.uniform4f(Q.uK, ex, ey, 0, 0); g.uniform4f(Q.uM, i, d, .075 + .07 * a, 0); quad(Q.uQ, x0 - .5, y0 - .55, x0 + .5, y0 + .55);
  }
  // 2) 글자 뒤로 튀는 방울
  drops(Q, true);
  // 3) 글자: 먼 것부터
  common(L, t, this); g.uniform4f(L.uH, H.x, H.y, 7.5 * H.h, 9);
  for (k = 0; k < 8; k++) UP[k] = 0;
  for (j = 0, k = PR.length - 1; k >= 0 && j < 2; k--) { a = t - PR[k].t; if (a >= 0 && a < 1.3) { o = j++ * 4; UP[o] = PR[k].x; UP[o + 1] = PR[k].y; UP[o + 2] = a * 3.4; UP[o + 3] = 1.5 * PR[k].a * Math.exp(-2.4 * a); } }
  g.uniform4fv(L.uP, UP);
  if (HX[3] > 0) { DROP[96] = HX[0]; DROP[97] = HX[1]; DROP[98] = HX[2]; DROP[99] = HX[3]; DROP[100] = 1; }
  ORD.sort(far);
  for (j = 0; j < 5; j++) {
    p = ORD[j]; if (!p.v) continue; R = p.R; n = 0; x0 = y0 = 9; x1 = y1 = -9;
    // 가까운 방울 셋까지는 글자와 녹아 붙게 함께 계산
    for (k = HX[3] > 0 ? -1 : 0; k < nDrop && n < 3; k++) {
      o = k < 0 ? 96 : k * 6; ex = DROP[o] - p.x; ey = DROP[o + 1] - p.y; ez = DROP[o + 2] - p.z; er = DROP[o + 3]; if (ex * ex + ey * ey + ez * ez > .42 || er < .012) continue;
      UD[n * 4] = (ex * R[0] + ey * R[1] + ez * R[2]) / p.sx; UD[n * 4 + 1] = (ex * R[3] + ey * R[4] + ez * R[5]) / p.sy; UD[n * 4 + 2] = (ex * R[6] + ey * R[7] + ez * R[8]) / p.sz; UD[n * 4 + 3] = er; UE[n++] = DROP[o + 4];
      d = CAM / (CAM - DROP[o + 2]); a = er * d + .03; x0 = Math.min(x0, DROP[o] * d - a); x1 = Math.max(x1, DROP[o] * d + a); y0 = Math.min(y0, DROP[o + 1] * d - a); y1 = Math.max(y1, DROP[o + 1] * d + a);
    }
    // 화면에서 차지하는 네모만 그린다
    for (hz = p.m < .999 ? .3 : .11, k = 0; k < 8; k++) {
      ex = (k & 1 ? .40 : -.40) * p.sx; ey = (k & 2 ? .41 : -.41) * p.sy; ez = (k & 4 ? hz : -hz) * p.sz; d = CAM / (CAM - (p.z + R[2] * ex + R[5] * ey + R[8] * ez));
      a = (p.x + R[0] * ex + R[3] * ey + R[6] * ez) * d; er = (p.y + R[1] * ex + R[4] * ey + R[7] * ez) * d; if (a < x0) x0 = a; if (a > x1) x1 = a; if (er < y0) y0 = er; if (er > y1) y1 = er;
    }
    g.uniform3f(L.uC, p.x, p.y, p.z); g.uniform3f(L.uK, p.sx, p.sy, p.sz); g.uniform1f(L.uZ, Math.min(p.sx, p.sy, p.sz)); g.uniformMatrix3fv(L.uR, false, R);
    g.uniform4f(L.uM, p.m, p.w, p.r * (this.small ? .6 : 1), p.i); g.uniform1i(L.uN, n); g.uniform4f(L.uL, LX, LY, Math.min(p.h, 1), LINE); if (n) { g.uniform4fv(L.uD, UD); g.uniform3fv(L.uE, UE); }
    quad(L.uQ, x0 - .03, y0 - .03, x1 + .03, y1 + .03);
  }
  // 4) 앞으로 튀는 방울
  drops(Q, false);
};
// 포인터 용수철(살짝 넘쳤다 돌아옴)
Logo.prototype.step = function (dt) {
  var H = this.H, V = this.V, r = this.box, f = 0, wx = 0, wy = 0, tx = 0, ty = 0, k, s, h;
  if (ptr.on && r && r.height) {
    wx = (ptr.x - r.left - r.width / 2) / r.height; wy = -(ptr.y - r.top - r.height / 2) / r.height;
    f = this.in ? 1 : 0; k = f ? 1 : .75; tx = cl(wx / (f ? 1.8 : 9), -1, 1) * k; ty = cl(wy / (f ? .6 : 7), -1, 1) * k;
  }
  if (f) { k = H.h < .02 ? 1 : 1 - Math.exp(-dt * 26); H.x += (cl(wx, -2, 2) - H.x) * k; H.y += (cl(wy, -.7, .7) - H.y) * k; }
  for (s = Math.max(1, Math.ceil(dt / .009)), h = dt / s; s--;) {
    V[0] += ((f - H.h) * 210 - V[0] * 19) * h; H.h += V[0] * h; V[1] += ((tx - H.gx) * 130 - V[1] * 13) * h; H.gx += V[1] * h; V[2] += ((ty - H.gy) * 130 - V[2] * 13) * h; H.gy += V[2] * h;
  }
  if (H.h < 0) H.h = 0;
};

/* ───────── 6. 대체 화면(SVG): WebGL2 가 없거나 끊기면 ───────── */
function still(h, on) {
  var s = h.querySelector('svg'), id = 'bora-g' + ids++, body = '', k; if (!on) { if (s) s.remove(); return; } if (s) return;
  function layer(attr, dx, dy) { return LET.map(function (l) { return '<path transform="translate(' + (l[1] + dx) + ' ' + dy + ') scale(1 -1)" d="' + l[2] + '" ' + attr + '/>'; }).join(''); }
  for (k = 6; k > 0; k--) body += layer('stroke-width="' + 2 * RHO + '"', k * 12, k * 13);
  body = '<g fill="#23066e" stroke="#23066e">' + body + layer('stroke-width="' + (2 * RHO + 26) + '"', 0, 0) + '</g><g fill="url(#' + id + ')" stroke="url(#' + id + ')" stroke-width="' + (2 * RHO - 34) + '">' + layer('', 0, 0) + '</g>';
  h.insertAdjacentHTML('beforeend', '<svg aria-hidden="true" viewBox="' + [-W / 2 / S, -.5 / S, W / S, 1 / S].map(Math.round).join(' ') + '" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible"><linearGradient id="' + id + '" gradientUnits="userSpaceOnUse" x1="-260" y1="980" x2="260" y2="-980">' +
    [[0, '#37c6ff'], [.2, '#2f5bff'], [.42, '#8a6bff'], [.5, '#fff'], [.55, '#2a0a86'], [.74, '#5b14c4'], [.9, '#ff2fa8'], [1, '#ff9bd6']].map(function (a) { return '<stop offset="' + a[0] + '" stop-color="' + a[1] + '"/>'; }).join('') + '</linearGradient><g fill-rule="evenodd" stroke-linejoin="round">' + body + '</g></svg>');
}

/* ───────── 7. 구동: 시계 하나, 보일 때만 그림 ───────── */
var clock = 0, last = 0, raf = 0, frozen = false, moved = false, ptr = { x: 0, y: 0, on: false }, mq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false }, HERO = 15.95;
function active() { if (frozen || mq.matches || document.hidden) return false; for (var i = 0; i < all.length; i++) if (all[i].on && all[i].g) return true; return false; }
function tick(now) {
  raf = 0; if (!active()) { last = 0; return; }
  var raw = last ? (now - last) / 1000 : 0, dt = Math.min(.05, raw), i, l; last = now; clock += dt;
  while (PR.length && clock - PR[0].t > 3) PR.shift();
  for (i = 0; i < all.length; i++) {
    l = all[i]; if (!l.on || !l.g) continue; if (moved) l.box = l.h.getBoundingClientRect();
    // 1초 가까이 계속 밀리면 해상도를 낮춰 보고, 나아지지 않으면(절전 모드처럼 화면 자체가 30fps 인 기기) 되돌린다
    if (l.ad < 2 && raw && raw < .25) {
      l.avg += (raw - l.avg) * .06; l.slow = raw > .024 ? l.slow + 1 : Math.max(0, l.slow - 2); l.n++;
      if (l.ad ? l.n > 70 : l.slow > 50) { if (l.ad++) l.low = l.avg > l.was * .92 ? 0 : 1; else { l.low = 1; l.was = l.avg; l.n = 0; } l.size(); }
    }
    l.step(dt); l.draw(clock, l.H);
  }
  moved = false; raf = requestAnimationFrame(tick);
}
function wake() { if (!raf && active()) { last = 0; raf = requestAnimationFrame(tick); } }
function paint(t, H) { for (var i = 0; i < all.length; i++) if (all[i].g) { all[i].size(); all[i].draw(t, H || NONE); } }
function press(l, a) { if (frozen || mq.matches || clock < 1.6 || !l.box) return; var r = l.box; PR.push({ t: clock, x: cl((ptr.x - r.left - r.width / 2) / r.height, -1.9, 1.9), y: cl(-(ptr.y - r.top - r.height / 2) / r.height, -.4, .4), a: a }); if (PR.length > 4) PR.shift(); }
function resize() { all.forEach(function (l) { l.size(); }); if (frozen || mq.matches) paint(mq.matches ? HERO : clock); }
function seen(l) { moved = true; ptr.on = l.in = true; l.box = l.h.getBoundingClientRect(); }

var io = window.IntersectionObserver ? new IntersectionObserver(function (es) { es.forEach(function (e) { all.concat(wait).forEach(function (l) { if (l.h === e.target) l.on = e.isIntersecting; }); }); wake(); }, { rootMargin: '20px' }) : null;
function start() {
  [].slice.call(document.querySelectorAll('[data-bora-logo]')).forEach(function (h) {
    if (h.firstElementChild) return; var l, a = h.closest('a') || h;
    try { l = new Logo(h); } catch (e) { h.textContent = ''; still(h, true); return; }
    wait.push(l); if (io) io.observe(h);
    a.addEventListener('pointerenter', function (e) { ptr.x = e.clientX; ptr.y = e.clientY; seen(l); if (e.pointerType !== 'touch') press(l, .5); });
    a.addEventListener('pointerleave', function () { l.in = false; });
    a.addEventListener('pointerdown', function (e) { ptr.x = e.clientX; ptr.y = e.clientY; seen(l); press(l, 1); });
  });
  if (wait.length) prep(false);
}
// 글자를 하나씩 나눠 구워 메인 스레드를 오래 막지 않는다
function prep(now) {
  while (baked < 5) { bake(baked++, atlas); if (!now) { setTimeout(prep, 0, false); return; } }
  if (!wait.length) return;
  wait.splice(0).forEach(function (l) { try { l.ready(); all.push(l); } catch (e) { l.c.remove(); l.g = null; still(l.h, true); if (window.console) console.warn('boraLogo', e.message); } });
  if (frozen) paint(clock); else if (mq.matches) paint(HERO); else wake();
}
function move(e) { var p = e.touches ? e.touches[0] : e; if (p) { ptr.x = p.clientX; ptr.y = p.clientY; ptr.on = true; } }
function off() { ptr.on = false; all.forEach(function (l) { l.in = false; }); }
var pas = { passive: true };
addEventListener('pointermove', move, pas); addEventListener('touchmove', move, pas); addEventListener('touchend', off, pas); addEventListener('touchcancel', off, pas); document.addEventListener('mouseleave', off);
addEventListener('scroll', function () { moved = true; }, pas); addEventListener('resize', resize, pas); document.addEventListener('visibilitychange', wake);
if (mq.addEventListener) mq.addEventListener('change', function () { if (mq.matches) paint(HERO); else wake(); });

window.boraLogo = {
  // 처음(또는 ms 시각)부터 다시 재생
  replay: function (ms) { clock = (ms || 0) / 1000; PR.length = 0; frozen = false; if (mq.matches) paint(HERO); else wake(); },
  // 그 시각의 장면을 그대로 그리고 멈춘다. o={x,y,h,gx,gy,press:[{t,x,y,a}]} 는 촬영용 가상 포인터
  seek: function (ms, o) { frozen = true; clock = ms / 1000; PR.length = 0; if (o && o.press) o.press.forEach(function (q) { PR.push(q); }); if (wait.length) prep(true); paint(clock, o); },
  play: function () { frozen = false; wake(); },
  // 나중에 끼워 넣은 자리에도 붙이기
  scan: start, mount: start
};
var st = document.createElement('style');
st.textContent = '[data-bora-logo]{display:inline-block;position:relative;height:var(--bora-h,48px);width:calc(var(--bora-h,48px)*3.64);vertical-align:middle}@media(max-width:640px){[data-bora-logo]{--bora-h:34px}}';
document.head.insertBefore(st, document.head.firstChild);
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
