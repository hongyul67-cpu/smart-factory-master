/* ══════════════════════════════════════════════════════════════
   스마트공장기능사 마스터 — 그림 모음 (그림22 · 2026-10-01)
   공용 그리기 도우미 links/fig.js 를 쓴다. index.html(배우기 카드) · lesson.js(수업 슬라이드)가 함께 부른다.

   한 칸의 모양
     키: { cap:'캡션 한 줄', cards:['카드 제목'…], draw:function(){ … } }
       cards — data/learn/chNN.js 의 카드 제목(t)과 **똑같이**. 그 카드의 요약 줄 아래에 그림이 붙는다.
               같은 챕터에서 이미 나온 그림은 「🖼️ 그림 보기」 단추로만 붙는다(index.html).
     순서 = 챕터 순서.

   그림 내용은 배우기 카드(data/learn) 본문과 교재 전사본(_작업/스마트공장 전사/_src/이론/)을 보고 새로 짠 것이다.
   교재 그림을 따라 그리지 않았다. 카드·교재에 없는 수치는 넣지 않았다(예시 숫자는 캡션에 「예시」).
   정답 이름표 — 슬라이드 빈칸의 답이 되는 글자는 ans:true 로 그려 두고, 슬라이드에서는 labels:false 로 가린다.
   ══════════════════════════════════════════════════════════════ */
var FIGS = (function () {
  var F = window.FIG;
  if (!F) return {};
  var C = F.C;
  var t = F.t, box = F.box, line = F.line, arrow = F.arrow, callout = F.callout, poly = F.poly, path = F.path;
  var R = {};
  function add(key, cards, cap, draw) { R[key] = { cards: cards, cap: cap, draw: draw }; }

  /* ── 작은 도우미 ─────────────────────────── */
  function T(x, y, s, o) { o = o || {}; if (o.a == null) o.a = 'm'; return t(x, y, s, o); }
  function S(x, y, s, o) { o = o || {}; o.size = o.size || 13; o.c = o.c || C.sub; if (o.a == null) o.a = 'm'; return t(x, y, s, o); }
  function dev(x, y, w, h, label, col, fill, o) {
    o = o || {};
    return box(x, y, w, h, { fill: fill || C.grayL, c: col || C.ink, label: label, size: o.size || 15, lc: o.lc || col || C.ink, b: o.b, r: o.r, ans: o.ans });
  }
  function dot(x, y, r, c) { return '<circle cx="' + x + '" cy="' + y + '" r="' + (r || 3) + '" fill="' + (c || C.ink) + '"/>'; }
  function ell(cx, cy, rx, ry, o) {
    o = o || {};
    return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + (o.fill || 'none') +
      '" stroke="' + (o.c || C.ink) + '" stroke-width="' + (o.w || 1.6) + '"' + (o.dash ? ' stroke-dasharray="' + o.dash + '"' : '') + '/>';
  }
  function circ(cx, cy, r, o) { return F.circle(cx, cy, r, o || {}); }
  /* 정답 이름표인데 슬라이드(labels:false)에서 ? 대신 다른 표지(㉮ 등)를 보이고 싶을 때 */
  function alt(x, y, s, mark, o) {
    o = o || {};
    return '<g class="fig-ans">' + t(x, y, s, o) + '</g>' + '<g class="fig-q">' + t(x, y, mark, { size: (o.size || 16) + 4, b: 1, c: o.c, a: o.a }) + '</g>';
  }
  /* 사인 곡선 점들 — x0 부터 w 만큼, cycles 번 떨림 */
  function sinePts(x0, w, cy, amp, cycles, phase) {
    var p = [], k = Math.max(8, Math.round(w / 2));
    for (var i = 0; i <= k; i++) { var u = i / k; p.push([x0 + w * u, cy - amp * Math.sin(2 * Math.PI * cycles * u + (phase || 0))]); }
    return p;
  }
  function cloud(cx, cy, w, h, o) {
    o = o || {};
    var rx = w / 2, ry = h / 2;
    var d = 'M' + (cx - rx * 0.7) + ',' + (cy + ry * 0.6) +
      ' C' + (cx - rx * 1.15) + ',' + (cy + ry * 0.6) + ' ' + (cx - rx * 1.1) + ',' + (cy - ry * 0.4) + ' ' + (cx - rx * 0.6) + ',' + (cy - ry * 0.35) +
      ' C' + (cx - rx * 0.5) + ',' + (cy - ry * 1.1) + ' ' + (cx + rx * 0.3) + ',' + (cy - ry * 1.15) + ' ' + (cx + rx * 0.35) + ',' + (cy - ry * 0.45) +
      ' C' + (cx + rx * 1.1) + ',' + (cy - ry * 0.7) + ' ' + (cx + rx * 1.2) + ',' + (cy + ry * 0.6) + ' ' + (cx + rx * 0.7) + ',' + (cy + ry * 0.6) + ' Z';
    return path(d, { fill: o.fill || C.grayL, c: o.c || C.sub, w: 1.6 }) + (o.label ? T(cx, cy + 4, o.label, { size: o.size || 15, b: 1, c: o.lc || C.ink, halo: false }) : '');
  }
  /* 그래프 축 — 원점(x0,y0), 가로 길이 w, 세로 길이 h */
  function axes(x0, y0, w, h, xl, yl, o) {
    o = o || {};
    var c = o.c || C.sub;
    return arrow(x0, y0, x0 + w, y0, { c: c, w: 1.4, head: 9 }) + arrow(x0, y0, x0, y0 - h, { c: c, w: 1.4, head: 9 }) +
      (xl ? t(x0 + w, y0 + 16, xl, { size: 13, c: c, a: 'e' }) : '') +
      (yl ? t(x0 + 8, y0 - h + 2, yl, { size: 13, c: c, a: 's' }) : '');
  }

  /* ═══════════ CH01 통신 네트워크 설치 ═══════════ */

  add('dataInfo', ['정보통신의 기본 개념', '스마트공장 시스템 데이터'],
    '데이터 → 정보 → 지식 → 의사 결정 — 가공하고 분석해야 판단에 쓸 수 있다',
    function () {
      var xs = [14, 130, 246, 362], tops = [164, 128, 92, 56], name = ['데이터', '정보', '지식', '의사 결정'],
        sub = [['78℃', '잰 값 그대로'], ['기준 70℃ 넘음', '→ 점검 필요'], ['쌓인 정보에서', '찾은 규칙'], ['무엇을 할지', '정한다']],
        fill = [C.grayL, C.blueL, C.blueL, C.orangeL], col = [C.sub, C.blue, C.blue, C.orange], via = ['가공', '분석', '판단'];
      var s = '';
      for (var i = 0; i < 4; i++) {
        s += box(xs[i], tops[i], 104, 252 - tops[i], { fill: fill[i], c: col[i] });
        s += T(xs[i] + 52, tops[i] + 22, name[i], { b: 1, c: i ? col[i] : C.ink, halo: false });
        s += S(xs[i] + 52, tops[i] + 48, sub[i][0], { c: C.ink, halo: false }) + S(xs[i] + 52, tops[i] + 66, sub[i][1], { c: C.ink, halo: false });
        if (i < 3) {
          s += arrow(xs[i] + 70, tops[i] - 12, xs[i + 1] + 34, tops[i + 1] - 12, { c: C.sub, w: 1.6, head: 9 });
          s += S(xs[i] + 104, tops[i] - 36, via[i], { b: 1 });
        }
      }
      return F.svg(480, 266, s);
    });

  add('protocol', ['프로토콜 — 통신의 약속'],
    '프로토콜의 세 요소 — 구문(형식) · 의미(값의 뜻) · 순서(언제·어떤 차례로)',
    function () {
      var s = dev(14, 64, 88, 70, '기계 A', C.ink, C.grayL) + dev(378, 64, 88, 70, '기계 B', C.ink, C.grayL);
      var cells = ['주소', '명령', '값', '끝'];
      for (var i = 0; i < 4; i++) s += dev(122 + i * 59, 70, 59, 30, cells[i], C.blue, i === 1 ? C.blueL : '#fff', { size: 14 });
      s += line(122, 58, 122, 64, { c: C.blue, w: 1.4 }) + line(122, 58, 358, 58, { c: C.blue, w: 1.4 }) + line(358, 58, 358, 64, { c: C.blue, w: 1.4 });
      s += F.num(240, 42, '①') + F.num(210, 116, '②', { c: C.orange });
      s += arrow(108, 124, 372, 124, { c: C.sub, w: 1.6, head: 9 }) + S(240, 138, '요청', { a: 'm' });
      s += arrow(372, 150, 108, 150, { c: C.sub, w: 1.6, head: 9 }) + S(240, 164, '응답');
      s += F.num(398, 150, '③', { c: C.green });
      s += t(24, 190, '① 구문 — 어떤 형식 · 구조로 쓰나', { size: 15 }) +
        t(24, 214, '② 의미 — 각 칸의 값이 무슨 뜻인가', { size: 15 }) +
        t(24, 238, '③ 순서 — 언제, 어떤 차례로, 얼마나 빠르게', { size: 15 });
      return F.svg(480, 256, s);
    });

  add('osi', ['OSI 7 계층 모델'],
    'OSI 7계층 — 아래 1 물리부터 위 7 응용까지, 층마다 대표 예와 그 층에서 일하는 장비',
    function () {
      var names = ['7 응용', '6 표현', '5 세션', '4 전송', '3 네트워크', '2 데이터링크', '1 물리'],
        ex = ['HTTP · FTP · SMTP', 'JPEG · MPEG · SSL', 'NetBIOS · RPC', 'TCP · UDP', 'IP · ICMP · ARP', 'Ethernet · Wi-Fi', '케이블'],
        devs = ['', '', '', '', '라우터', '스위치 · 브리지', '허브 · 리피터'];
      var s = t(226, 18, '대표 예', { size: 13, c: C.sub }) + t(466, 18, '장비', { size: 13, c: C.sub, a: 'e' });
      for (var i = 0; i < 7; i++) {
        var y = 32 + i * 31, up = i <= 2;
        s += box(16, y, 190, 26, { fill: up ? C.purpleL : C.blueL, c: up ? C.purple : C.blue, r: 6 }) +
          t(30, y + 13, names[i], { b: 1, c: up ? C.purple : C.blue, halo: false });
        s += t(226, y + 13, ex[i], { size: 15, ans: true });
        if (devs[i]) s += t(466, y + 13, devs[i], { size: 14, b: 1, c: C.orange, a: 'e', ans: true });
      }
      return F.svg(480, 256, s);
    });

  add('osiTcp', ['TCP/IP 4 계층과 OSI 비교'],
    'OSI 7계층(이론 모델)과 TCP/IP 4계층(실무 모델)이 어떻게 겹치나',
    function () {
      var names = ['7 응용', '6 표현', '5 세션', '4 전송', '3 네트워크', '2 데이터링크', '1 물리'];
      var s = T(100, 22, 'OSI (이론)', { b: 1, c: C.sub }) + T(372, 22, 'TCP/IP (실무)', { b: 1, c: C.blue });
      var y0 = 40, rh = 30;
      for (var i = 0; i < 7; i++) s += dev(24, y0 + i * rh, 152, 26, names[i], C.sub, C.grayL, { size: 14, r: 6 });
      var tcp = [[0, 3, '애플리케이션', 'HTTP · FTP · DNS'], [3, 1, '전송', 'TCP · UDP'], [4, 1, '인터넷', 'IP · ICMP'], [5, 2, '네트워크 접근', 'Ethernet · Wi-Fi']];
      tcp.forEach(function (r, k) {
        var ya = y0 + r[0] * rh, yb = ya + r[1] * rh - 4;
        s += poly([[176, ya], [270, ya], [270, yb], [176, yb]], { close: 1, fill: k % 2 ? C.blueL : C.purpleL, c: 'none', w: 0, op: 0.55 });
        s += box(270, ya, 196, yb - ya, { fill: '#fff', c: C.blue, r: 6 });
        if (r[1] > 1) { s += T(368, (ya + yb) / 2 - 10, r[2], { b: 1, c: C.blue, halo: false }) + S(368, (ya + yb) / 2 + 12, r[3], { halo: false }); }
        else s += t(282, (ya + yb) / 2, r[2], { b: 1, c: C.blue, halo: false }) + t(456, (ya + yb) / 2, r[3], { size: 13, c: C.sub, a: 'e', halo: false });
      });
      return F.svg(480, 262, s);
    });

  add('cables', ['전송선로 — 동축·트위스트 페어·광섬유'],
    '전송 선로 세 가지 — 동축(바깥 도체가 차폐) · 트위스트 페어(꼬아서 잡음↓) · 광섬유(빛으로)',
    function () {
      var s = '';
      /* 동축 — 단면 */
      s += circ(82, 104, 50, { fill: C.grayM, c: C.sub }) + circ(82, 104, 42, { fill: '#fff', c: C.orange, w: 3, dash: '4 3' }) +
        circ(82, 104, 36, { fill: C.yellowL, c: C.sub, w: 1 }) + circ(82, 104, 9, { fill: C.orange, c: C.orange });
      s += callout(82, 104, 40, 30, '중심 도체', { a: 's', size: 14 }) + callout(112, 76, 124, 34, '외부 도체(차폐)', { a: 's', size: 14 });
      /* 트위스트 페어 — 옆모습 */
      s += box(168, 74, 144, 60, { fill: C.grayL, c: C.sub, r: 22 });
      s += poly(sinePts(176, 128, 104, 17, 3.5, 0), { c: C.blue, w: 3.4 }) + poly(sinePts(176, 128, 104, 17, 3.5, Math.PI), { c: C.orange, w: 3.4 });
      /* 광섬유 — 옆모습, 빛이 안쪽에서 튕기며 나아감 */
      s += box(326, 72, 142, 64, { fill: C.blueL, c: C.blue, r: 10 }) + box(326, 90, 142, 28, { fill: '#fff', c: C.blue, w: 1, r: 0 });
      var zz = [[330, 104], [352, 92], [382, 116], [412, 92], [442, 116]];
      s += poly(zz, { c: C.orange, w: 2 }) + arrow(442, 116, 462, 100, { c: C.orange, w: 2, head: 9 });
      var nm = [['동축 케이블', '바깥 도체가 차폐'], ['트위스트 페어', '두 가닥을 꼬아 잡음↓'], ['광섬유', '빛으로 · 간섭 없음']], cx = [82, 240, 397];
      for (var i = 0; i < 3; i++) s += T(cx[i], 180, nm[i][0], { b: 1 }) + S(cx[i], 204, nm[i][1], { ans: true });
      return F.svg(480, 224, s);
    });

  add('lineCode', ['통신속도·대역폭과 전송 부호'],
    '같은 비트 1 0 1 1 0 — NRZ 는 1이 이어지면 평평, 맨체스터는 비트마다 가운데서 한 번 바뀐다(모양은 약속의 한 예)',
    function () {
      var b = [1, 0, 1, 1, 0], x0 = 110, cw = 70, s = '';
      for (var i = 0; i <= 5; i++) s += line(x0 + i * cw, 36, x0 + i * cw, 190, { c: C.grayM, w: 1, dash: '4 4' });
      for (i = 0; i < 5; i++) s += T(x0 + i * cw + cw / 2, 26, String(b[i]), { b: 1, size: 17 });
      /* NRZ */
      var hi = 60, lo = 98, p = [];
      for (i = 0; i < 5; i++) { var y = b[i] ? hi : lo; p.push([x0 + i * cw, y]); p.push([x0 + (i + 1) * cw, y]); }
      s += t(16, 80, 'NRZ', { b: 1 }) + poly(p, { c: C.blue, w: 2.6 });
      /* 맨체스터 — 1 은 아래→위, 0 은 위→아래 (가운데서 바뀜) */
      var h2 = 132, l2 = 170; p = [];
      for (i = 0; i < 5; i++) {
        var a = b[i] ? l2 : h2, c = b[i] ? h2 : l2, xm = x0 + i * cw + cw / 2;
        p.push([x0 + i * cw, a]); p.push([xm, a]); p.push([xm, c]); p.push([x0 + (i + 1) * cw, c]);
        s += dot(xm, (h2 + l2) / 2, 4, C.orange);
      }
      s += t(16, 144, '맨체스터', { b: 1 }) + S(16, 166, '자체 동기화', { a: 's' }) + poly(p, { c: C.green, w: 2.6 });
      s += S(240, 212, '● 비트 가운데의 바뀜 — 받는 쪽이 이것으로 박자를 찾는다', { c: C.ink });
      return F.svg(480, 230, s);
    });

  add('modulation', ['변조와 복조 — ASK·FSK·PSK·QAM'],
    '디지털 1 0 1 1 을 실어 보내기 — ASK 는 진폭, FSK 는 주파수, PSK 는 위상을 바꾼다',
    function () {
      var b = [1, 0, 1, 1], x0 = 120, cw = 84, s = '';
      for (var i = 0; i <= 4; i++) s += line(x0 + i * cw, 30, x0 + i * cw, 240, { c: C.grayM, w: 1, dash: '4 4' });
      for (i = 0; i < 4; i++) s += T(x0 + i * cw + cw / 2, 20, String(b[i]), { b: 1, size: 17 });
      var rows = [['디지털', ''], ['ASK', '진폭'], ['FSK', '주파수'], ['PSK', '위상']], cy = [58, 112, 166, 220];
      for (i = 0; i < 4; i++) { s += t(16, cy[i] - (rows[i][1] ? 9 : 0), rows[i][0], { b: 1 }); if (rows[i][1]) s += t(16, cy[i] + 12, rows[i][1], { size: 13, c: C.orange, b: 1, ans: true }); }
      var p = [];
      for (i = 0; i < 4; i++) { var y = b[i] ? cy[0] - 16 : cy[0] + 16; p.push([x0 + i * cw, y], [x0 + (i + 1) * cw, y]); }
      s += poly(p, { c: C.ink, w: 2.4 });
      var ask = [], fsk = [], psk = [];
      for (i = 0; i < 4; i++) {
        ask = ask.concat(sinePts(x0 + i * cw, cw, cy[1], b[i] ? 18 : 5, 2, 0));
        fsk = fsk.concat(sinePts(x0 + i * cw, cw, cy[2], 16, b[i] ? 4 : 2, 0));
        psk = psk.concat(sinePts(x0 + i * cw, cw, cy[3], 16, 2, b[i] ? 0 : Math.PI));
      }
      s += poly(ask, { c: C.blue, w: 2 }) + poly(fsk, { c: C.blue, w: 2 }) + poly(psk, { c: C.blue, w: 2 });
      return F.svg(480, 250, s);
    });

  add('dteDce', ['DTE와 DCE'],
    '연결 순서 — DTE(컴퓨터) → DCE(모뎀) → 통신 회선 → DCE → CCU(통신제어장치) → 호스트 컴퓨터',
    function () {
      var s = T(66, 36, 'DTE', { b: 1, c: C.blue }) + dev(16, 52, 100, 48, '컴퓨터', C.blue, C.blueL);
      s += arrow(116, 76, 146, 76, { w: 1.8, head: 9 });
      s += T(198, 36, 'DCE', { b: 1, c: C.orange }) + dev(148, 52, 100, 48, '모뎀', C.orange, C.orangeL);
      s += poly(sinePts(250, 84, 76, 6, 4, 0), { c: C.sub, w: 2 }) + S(292, 50, '통신 회선', { b: 1 });
      s += T(384, 36, 'DCE', { b: 1, c: C.orange }) + dev(334, 52, 100, 48, '모뎀', C.orange, C.orangeL);
      s += arrow(384, 100, 384, 138, { w: 1.8, head: 9 });
      s += dev(334, 140, 100, 48, '통신제어장치', C.ink, C.grayL, { size: 14 }) + S(384, 204, 'CCU', { b: 1 });
      s += arrow(334, 164, 250, 164, { w: 1.8, head: 9 });
      s += dev(148, 140, 100, 48, '호스트', C.ink, C.grayL);
      s += S(240, 236, 'DCE 가 하는 일 — 신호 변환 · 클록 제공 · 회선 제어 · 에러 검출', { c: C.ink });
      return F.svg(480, 254, s);
    });

  add('mux', ['다중화와 역다중화'],
    '다중화 — FDM 은 주파수 띠로, TDM 은 시간 칸으로 나눠 선 하나를 여럿이 쓴다',
    function () {
      var s = T(128, 22, 'FDM — 주파수로 나눔', { b: 1 }) + T(362, 22, 'TDM — 시간으로 나눔', { b: 1 });
      s += axes(40, 190, 196, 132, '시간', '주파수') + axes(266, 190, 200, 132, '시간', '주파수');
      var lab = ['A', 'B', 'C'], fl = [C.blueL, C.greenL, C.orangeL], cl = [C.blue, C.green, C.orange];
      for (var i = 0; i < 3; i++) s += box(52, 72 + i * 40, 170, 30, { fill: fl[i], c: cl[i], label: 'A B C'.split(' ')[i], lc: cl[i], r: 4 });
      for (i = 0; i < 6; i++) s += box(278 + i * 30, 72, 28, 110, { fill: fl[i % 3], c: cl[i % 3], label: lab[i % 3], lc: cl[i % 3], r: 3 });
      s += S(128, 218, '예 — 라디오 · TV') + S(362, 218, '예 — 디지털 통신');
      return F.svg(480, 234, s);
    });

  add('switching', ['교환 방식 — 회선·패킷·메시지'],
    '회선 교환은 전용 길을 통째로 잡아 두고, 패킷 교환은 조각이 제각각 길로 가서 도착한 뒤 다시 맞춘다',
    function () {
      function net(dy, hot) {
        var P = { A: [44, 72], n1: [170, 46], n2: [170, 100], n3: [310, 46], n4: [310, 100], B: [436, 72] };
        var L = [['A', 'n1'], ['A', 'n2'], ['n1', 'n3'], ['n2', 'n4'], ['n1', 'n4'], ['n3', 'B'], ['n4', 'B']], o = '';
        L.forEach(function (l) {
          var on = hot && hot.indexOf(l[0] + l[1]) >= 0;
          o += line(P[l[0]][0], P[l[0]][1] + dy, P[l[1]][0], P[l[1]][1] + dy, { c: on ? C.blue : C.grayM, w: on ? 6 : 2 });
        });
        ['n1', 'n2', 'n3', 'n4'].forEach(function (k) { o += circ(P[k][0], P[k][1] + dy, 11, { fill: '#fff', c: C.sub }); });
        o += dev(22, 56 + dy, 44, 32, 'A', C.ink, C.grayL) + dev(414, 56 + dy, 44, 32, 'B', C.ink, C.grayL);
        return o;
      }
      function pk(x, y, n) { return box(x - 11, y - 10, 22, 20, { fill: C.orangeL, c: C.orange, label: n, lc: C.orange, size: 13, r: 3 }); }
      var s = t(16, 18, '회선 교환', { b: 1, c: C.blue }) + t(100, 18, '— 전용 길을 잡아 둔다', { b: 1, c: C.blue, ans: true }) + net(0, ['An1', 'n1n3', 'n3B']);
      s += t(16, 144, '패킷 교환', { b: 1, c: C.orange }) + t(100, 144, '— 조각이 제각각 길로', { b: 1, c: C.orange, ans: true }) + net(126);
      s += pk(106, 184, '1') + pk(240, 228, '2') + pk(240, 197, '3');
      s += S(458, 244, '도착해서 다시 맞춤', { a: 'e', ans: true });
      return F.svg(480, 258, s);
    });

  add('jitter', ['네트워크 품질 지표와 측정 도구'],
    '패킷 도착 모양 — 고르게 오면 정상, 간격이 흔들리면 지터, 아예 안 오면 손실',
    function () {
      var rows = [['고른 도착', [130, 190, 250, 310, 370, 430], C.blue], ['지터', [130, 172, 262, 296, 392, 430], C.orange], ['손실', [130, 190, -250, 310, 370, 430], C.red]];
      var s = '';
      rows.forEach(function (r, k) {
        var y = 44 + k * 52;
        s += t(16, y, r[0], { b: 1, c: k ? r[2] : C.ink }) + line(110, y + 14, 462, y + 14, { c: C.grayM, w: 1.4 });
        r[1].forEach(function (x) {
          if (x < 0) { x = -x; s += box(x - 13, y - 10, 26, 20, { fill: '#fff', c: C.red, dash: '4 3', r: 3 }) + line(x - 8, y - 6, x + 8, y + 6, { c: C.red, w: 2 }) + line(x + 8, y - 6, x - 8, y + 6, { c: C.red, w: 2 }); }
          else s += box(x - 13, y - 10, 26, 20, { fill: k === 1 ? C.orangeL : C.blueL, c: k === 1 ? C.orange : C.blue, r: 3 });
        });
      });
      s += t(462, 188, '시간 →', { size: 13, c: C.sub, a: 'e' });
      s += S(240, 210, '기준 — 손실률 1% 이하 · 지터 30ms 이하(허용)', { c: C.ink });
      return F.svg(480, 228, s);
    });

  add('fwIds', ['네트워크 보안 장비 — 방화벽·IDS·IPS'],
    '방화벽은 들어오는 문에서 막고, IPS 는 길 한가운데서 찾으면 바로 끊고, IDS 는 옆에서 복사본을 보고 알린다',
    function () {
      var s = cloud(56, 84, 84, 58, { label: '바깥 망' });
      s += arrow(100, 84, 124, 84, { w: 1.8, head: 9 });
      /* 방화벽 — 벽돌 */
      s += box(126, 52, 44, 64, { fill: C.orangeL, c: C.orange, r: 2 });
      for (var k = 0; k < 4; k++) s += line(126, 52 + 16 * k, 170, 52 + 16 * k, { c: C.orange, w: 1 }) + line(k % 2 ? 140 : 156, 52 + 16 * k, k % 2 ? 140 : 156, 68 + 16 * k, { c: C.orange, w: 1 });
      s += T(148, 136, '방화벽', { b: 1, c: C.orange }) + S(148, 156, '막는다');
      s += arrow(170, 84, 200, 84, { w: 1.8, head: 9 });
      s += dev(202, 62, 64, 44, 'IPS', C.red, C.redL) + S(234, 128, '찾고 바로 끊음', { c: C.red, b: 1 });
      s += arrow(266, 84, 296, 84, { w: 1.8, head: 9 });
      s += dev(298, 62, 70, 44, '스위치', C.ink, C.grayL, { size: 14 });
      s += arrow(368, 84, 390, 84, { w: 1.8, head: 9 }) + dev(392, 58, 76, 52, '안쪽 망', C.ink, '#fff', { size: 14 });
      s += line(333, 106, 333, 176, { c: C.blue, w: 1.6, dash: '5 4' }) + S(340, 140, '복사본', { a: 's', c: C.blue });
      s += dev(298, 178, 70, 40, 'IDS', C.blue, C.blueL);
      s += arrow(368, 198, 404, 198, { c: C.blue, w: 1.6, head: 9 }) + t(408, 190, '알림', { size: 14, b: 1, c: C.blue }) + t(408, 210, '→ 관리자', { size: 13, c: C.sub });
      s += S(150, 200, 'IDS — 찾아서 알리기만(수동적)', { c: C.ink }) + S(150, 222, 'IPS — 그 자리에서 차단(능동적)', { c: C.ink });
      return F.svg(480, 240, s);
    });

  /* ═══════════ CH02 통신 네트워크 유지관리 ═══════════ */

  add('netParts', ['정보통신망의 구성요소'],
    '정보통신망의 네 구성요소 — ① 단말기 ② 전송 매체(선·무선) ③ 통신장비 ④ 제어장치',
    function () {
      var s = cloud(420, 44, 90, 52, { label: '인터넷', size: 14 });
      s += line(366, 44, 376, 44, { c: C.sub }) + line(318, 62, 318, 96, { c: C.sub });
      s += dev(270, 26, 96, 36, '방화벽', C.purple, C.purpleL, { size: 14 }) + dev(16, 26, 116, 36, '관리 서버', C.purple, C.purpleL, { size: 14 });
      s += dev(270, 96, 96, 36, '라우터', C.orange, C.orangeL, { size: 14 }) + dev(120, 96, 110, 36, '스위치', C.orange, C.orangeL, { size: 14 });
      s += line(74, 62, 150, 96, { c: C.sub }) + line(230, 114, 270, 114, { c: C.sub });
      var dv = [['HMI', 16], ['PLC', 126], ['센서', 236], ['액추에이터', 346]];
      s += line(150, 132, 66, 190, { c: C.sub }) + line(175, 132, 176, 190, { c: C.sub }) + line(200, 132, 286, 190, { c: C.sub, dash: '5 4' });
      s += line(226, 208, 346, 208, { c: C.sub });
      dv.forEach(function (d) { s += dev(d[1], 190, 100, 36, d[0], C.blue, C.blueL, { size: 14 }); });
      s += S(262, 160, '무선', { a: 's', b: 1 }) + S(126, 160, '유선', { a: 's', b: 1 });
      s += F.num(150, 44, '④', { c: C.purple }) + F.num(254, 82, '③', { c: C.orange }) + F.num(462, 208, '①', { c: C.blue }) + F.num(62, 150, '②', { c: C.sub });
      s += t(16, 250, '①', { size: 14, b: 1, c: C.blue }) + t(34, 250, '단말기', { size: 14 }) +
        t(110, 250, '②', { size: 14, b: 1, c: C.sub }) + t(128, 250, '전송 매체', { size: 14 }) +
        t(222, 250, '③', { size: 14, b: 1, c: C.orange }) + t(240, 250, '통신장비', { size: 14 }) +
        t(334, 250, '④', { size: 14, b: 1, c: C.purple }) + t(352, 250, '제어장치', { size: 14 });
      return F.svg(480, 268, s);
    });

  add('netScale', ['정보통신망의 종류 — LAN·MAN·WAN·PAN'],
    '잇는 범위로 나눈 통신망 — PAN(개인 주변) < LAN(건물) < MAN(도시) < WAN(국가·대륙)',
    function () {
      var cx = 168, cy = 134, s = '';
      s += ell(cx, cy, 158, 114, { fill: C.grayL, c: C.sub }) + ell(cx, cy, 118, 84, { fill: C.purpleL, c: C.purple }) +
        ell(cx, cy, 80, 56, { fill: C.blueL, c: C.blue }) + ell(cx, cy, 40, 28, { fill: '#fff', c: C.orange });
      s += T(cx, cy - 8, 'PAN', { b: 1, c: C.orange, halo: false }) + S(cx, cy + 12, '약 10m', { halo: false });
      s += T(cx, cy - 42, 'LAN · 건물', { b: 1, c: C.blue, size: 15, halo: false });
      s += T(cx, cy - 69, 'MAN · 도시', { b: 1, c: C.purple, size: 15, halo: false });
      s += T(cx, cy - 98, 'WAN · 국가·대륙', { b: 1, c: C.ink, size: 15, halo: false });
      var ux = 342, lines = [['스마트공장에서', C.sub, 1], ['WAN  본사–지사', C.ink], ['MAN  공장 간', C.purple], ['LAN  생산라인', C.blue], ['PAN  웨어러블 센서', C.orange]];
      lines.forEach(function (l, k) { s += t(ux, 60 + k * 34, l[0], { size: k ? 14 : 13, c: l[1], b: k ? 1 : 0 }); });
      return F.svg(480, 262, s);
    });

  add('mtbf', ['정보통신망의 네 가지 특성'],
    '안정성 지표 — MTBF(고장 사이 가동 시간)는 길수록, MTTR(수리 시간)은 짧을수록 좋다',
    function () {
      var seg = [[20, 170, 1], [170, 212, 0], [212, 362, 1], [362, 404, 0], [404, 460, 1]], s = '';
      seg.forEach(function (g) {
        s += box(g[0], 88, g[1] - g[0], 32, { fill: g[2] ? C.greenL : C.redL, c: g[2] ? C.green : C.red, r: 0, w: 1.4, label: g[2] ? '가동' : '수리', lc: g[2] ? C.green : C.red, size: 14 });
      });
      function brk(x1, x2, y, up) { var d = up ? 8 : -8; return poly([[x1, y + d], [x1, y], [x2, y], [x2, y + d]], { c: C.green, w: 1.6 }); }
      s += brk(22, 168, 78, 1) + brk(214, 360, 78, 1) + T(240, 56, 'MTBF — 고장과 고장 사이의 가동 시간', { b: 1, c: C.green, size: 15 });
      s += poly([[172, 122], [172, 132], [210, 132], [210, 122]], { c: C.red, w: 1.6 }) + poly([[364, 122], [364, 132], [402, 132], [402, 122]], { c: C.red, w: 1.6 });
      s += T(290, 154, 'MTTR — 평균 수리 시간', { b: 1, c: C.red, size: 15 });
      s += box(60, 180, 360, 42, { fill: '#fff', c: C.ink, r: 10 }) + T(240, 201, '가용성 = MTBF ÷ (MTBF + MTTR)', { b: 1, size: 18, halo: false });
      s += S(240, 240, '전체 시간 가운데 정상으로 돈 시간의 비율', { c: C.ink });
      return F.svg(480, 256, s);
    });

  add('rssi', ['점검 기준 항목 — 성능과 물리'],
    '무선 신호강도(dBm) — 음수이고 0에 가까울수록 강하다: −50 이상 우수 · −50~−70 양호 · −70~−85 보통 · −85 이하 불량',
    function () {
      function X(db) { return 30 + (db + 100) * 6; }
      var z = [[-100, -85, '불량', C.redL, C.red], [-85, -70, '보통', C.orangeL, C.orange], [-70, -50, '양호', C.greenL, C.green], [-50, -30, '우수', C.green, '#fff']], s = '';
      z.forEach(function (q) { s += box(X(q[0]), 66, X(q[1]) - X(q[0]), 42, { fill: q[3], c: q[4] === '#fff' ? C.green : q[4], r: 0, w: 1.2, label: q[2], lc: q[4], size: 16 }); });
      [-85, -70, -50].forEach(function (d) { s += line(X(d), 108, X(d), 118, { c: C.ink, w: 1.4 }) + T(X(d), 132, d + ' dBm', { size: 14, b: 1 }); });
      s += arrow(210, 34, 40, 34, { c: C.sub, w: 1.6, head: 9 }) + t(44, 20, '약하다', { size: 13, c: C.sub });
      s += arrow(270, 34, 440, 34, { c: C.sub, w: 1.6, head: 9 }) + t(436, 20, '강하다(0에 가까움)', { size: 13, c: C.sub, a: 'e' });
      s += S(240, 162, 'RSSI 로 잰다 · −50dBm 이 −85dBm 보다 강하다', { c: C.ink });
      return F.svg(480, 180, s);
    });

  /* ═══════════ CH03 데이터 수집장치 설치 ═══════════ */

  add('collect', ['데이터 수집장치의 구성과 데이터 종류'],
    '수집장치 — 제조 데이터(PLC·센서)와 제조 환경 데이터(센서)를 사람 손 대신 자동으로 모은다',
    function () {
      var s = t(16, 18, '제조 데이터', { b: 1, c: C.blue, size: 15 }) + t(16, 172, '제조 환경 데이터', { b: 1, c: C.green, size: 15 });
      s += dev(16, 32, 130, 36, 'PLC · 컴퓨터', C.blue, C.blueL, { size: 14 }) + S(81, 82, '자동화된 설비');
      s += dev(16, 98, 130, 36, '센서 덧붙임', C.blue, C.blueL, { size: 14 }) + S(81, 148, '자동화 안 된 설비');
      s += dev(16, 186, 130, 36, '환경 센서', C.green, C.greenL, { size: 14 }) + S(81, 236, '전압·전류·진동·온도');
      s += box(196, 92, 124, 62, { fill: C.orangeL, c: C.orange }) + T(258, 112, '수집', { b: 1, c: C.orange, halo: false }) + T(258, 134, '인터페이스', { b: 1, c: C.orange, halo: false });
      s += arrow(146, 50, 194, 104, { w: 1.6, head: 9, c: C.blue }) + arrow(146, 116, 194, 120, { w: 1.6, head: 9, c: C.blue }) + arrow(146, 204, 194, 140, { w: 1.6, head: 9, c: C.green });
      s += arrow(320, 123, 356, 123, { w: 1.8, head: 9 }) + dev(358, 99, 104, 48, '서버 · DB', C.ink, C.grayL, { size: 15 });
      s += S(258, 176, '자동으로 모은다', { b: 1, c: C.orange }) + S(258, 196, '(손으로 적으면 빠뜨림)');
      return F.svg(480, 254, s);
    });

  add('twin', ['디지털 트윈'],
    '디지털 트윈 — 현실 설비를 가상 공간에 쌍둥이로 만들고, 실시간 데이터로 이어 미리 시뮬레이션한다',
    function () {
      function mach(x, y, virt) {
        var c = virt ? C.blue : C.ink, f = virt ? 'none' : C.grayL, d = virt ? '5 4' : 0, o = '';
        o += box(x, y + 70, 150, 16, { fill: f, c: c, r: 8, dash: d });
        for (var i = 0; i < 5; i++) o += circ(x + 15 + i * 30, y + 78, 5, { fill: virt ? 'none' : '#fff', c: c, w: 1.2, dash: d });
        o += box(x + 88, y + 48, 30, 22, { fill: virt ? 'none' : C.orangeL, c: virt ? C.blue : C.orange, r: 3, dash: d });
        o += box(x + 14, y + 52, 26, 18, { fill: f, c: c, r: 3, dash: d });
        o += line(x + 27, y + 52, x + 45, y + 16, { c: c, w: 3, dash: d }) + line(x + 45, y + 16, x + 92, y + 22, { c: c, w: 3, dash: d }) + line(x + 92, y + 22, x + 100, y + 44, { c: c, w: 2, dash: d });
        o += circ(x + 45, y + 16, 5, { fill: '#fff', c: c, w: 1.4 });
        return o;
      }
      var s = mach(14, 40, false) + mach(316, 40, true);
      s += T(89, 154, '현실 설비', { b: 1 }) + T(391, 154, '가상 설비', { b: 1, c: C.blue }) + S(391, 174, '(디지털 트윈)', { c: C.blue });
      s += arrow(176, 72, 304, 72, { c: C.green, w: 2.2, flow: 1 }) + T(240, 56, '실시간 데이터', { size: 14, b: 1, c: C.green });
      s += arrow(304, 112, 176, 112, { c: C.orange, w: 2.2 }) + T(240, 130, '시뮬레이션 결과', { size: 14, b: 1, c: C.orange });
      s += S(240, 206, '설계 · 생산 · 유지보수를 가상에서 먼저 돌려 보고 결정한다', { c: C.ink });
      return F.svg(480, 224, s);
    });

  add('edge', ['스마트 센서와 에지 컴퓨팅', '꼭 알아 둘 용어 정리'],
    '에지 컴퓨팅 — 현장 가까이에서 먼저 처리하고, 필요한 것만 클라우드로 보낸다(지연↓ · 네트워크 부하↓)',
    function () {
      var s = T(62, 20, '현장', { b: 1, c: C.sub }) + T(226, 20, '에지', { b: 1, c: C.orange, ans: true }) + T(404, 20, '클라우드', { b: 1, c: C.sub });
      var ys = [48, 96, 144, 192], nm = ['센서', '센서', '센서', 'PLC'];
      ys.forEach(function (y, k) {
        s += dev(20, y - 16, 84, 32, nm[k], k === 3 ? C.ink : C.blue, k === 3 ? C.grayL : C.blueL, { size: 14 });
        if (k < 3) s += arrow(104, y, 168, 108 + (k - 1) * 10, { c: C.blue, w: 1.8, head: 8 });
      });
      s += box(170, 82, 112, 72, { fill: C.orangeL, c: C.orange }) + T(226, 108, '에지 서버', { b: 1, c: C.orange, halo: false, ans: true }) + S(226, 132, '먼저 처리', { c: C.orange, halo: false });
      s += route([[226, 154], [226, 192], [108, 192]], { c: C.green, w: 2, head: 9 }) + S(166, 208, '빠른 피드백', { c: C.green, b: 1 });
      s += cloud(404, 118, 104, 64, { label: '클라우드', size: 14 });
      s += arrow(282, 112, 346, 112, { c: C.sub, w: 1.4, head: 8 }) + S(314, 94, '필요한 것만', { b: 1 });
      s += S(404, 172, '저장 · 빅데이터 분석');
      return F.svg(480, 230, s);
    });
  function route(p, o) { return F.route(p, o); }

  add('adc', ['ADC 특성 — 해상도·샘플링 속도·정확도·정밀도'],
    'ADC — 아날로그 곡선을 일정 간격으로 떠서(샘플링) 정해진 계단(해상도) 가운데 가장 가까운 값으로 바꾼다',
    function () {
      var x0 = 42, y0 = 214, W = 256, st = 22, s = '';
      for (var L = 0; L <= 7; L++) s += line(x0, y0 - L * st, x0 + W, y0 - L * st, { c: C.edge, w: 1 });
      s += axes(x0, y0, W + 14, 7 * st + 22, '시간', '');
      s += t(x0 - 8, y0, '0', { size: 13, c: C.sub, a: 'e' }) + t(x0 - 8, y0 - 7 * st, '7', { size: 13, c: C.sub, a: 'e' });
      function v(u) { return 3.6 + 3.1 * Math.sin(2 * Math.PI * 0.95 * u + 0.25); }
      var cur = [];
      for (var i = 0; i <= 100; i++) cur.push([x0 + W * i / 100, y0 - v(i / 100) * st]);
      var n = 12, stp = [];
      for (i = 0; i < n; i++) {
        var u = i / n, q = Math.max(0, Math.min(7, Math.round(v(u)))), xa = x0 + W * u, xb = x0 + W * (i + 1) / n;
        stp.push([xa, y0 - q * st], [xb, y0 - q * st]);
      }
      s += poly(stp, { c: C.orange, w: 2.6 }) + poly(cur, { c: C.blue, w: 2 });
      for (i = 0; i < n; i++) { var uu = i / n; s += dot(x0 + W * uu, y0 - v(uu) * st, 3.5, C.ink); }
      s += t(x0 + 6, 20, '— 아날로그', { size: 13, c: C.blue, b: 1 }) + t(x0 + 104, 20, '— 디지털(계단)', { size: 13, c: C.orange, b: 1 }) + t(x0 + 220, 20, '● 샘플', { size: 13 });
      var ux = 318;
      s += t(ux, 58, '해상도', { b: 1, c: C.orange }) + t(ux, 80, '3비트 = 2³ = 8단계', { size: 14 }) + t(ux, 100, '12비트 = 4096단계', { size: 14, ans: true });
      s += t(ux, 122, '0~10V 면 한 칸이', { size: 13, c: C.sub }) + t(ux, 140, '10 ÷ 4096 ≈ 2.44mV', { size: 13, c: C.sub });
      s += t(ux, 172, '샘플링', { b: 1 }) + t(ux, 194, '신호 주파수의', { size: 14 }) + t(ux, 214, '2배 이상으로 뜬다', { size: 14 }) + t(ux, 232, '(나이퀴스트)', { size: 13, c: C.sub });
      return F.svg(480, 250, s);
    });

  add('bias', ['ADC 특성 — 해상도·샘플링 속도·정확도·정밀도', '측정 시스템 분석(MSA)과 데이터 변동'],
    '정확도는 참값(가운데)에 가까운가, 정밀도는 값끼리 모여 있는가 — 모여 있어도 치우치면 그 차이가 편의(bias)',
    function () {
      var cx = [62, 178, 294, 410], cy = 88, s = '';
      var sets = [
        [[0, 0], [5, -4], [-4, 5], [3, 6], [-5, -3]],
        [[22, -20], [27, -24], [18, -15], [25, -14], [20, -26]],
        [[-26, 8], [20, 20], [8, -28], [-14, -18], [24, -6]],
        [[30, 20], [-8, 34], [20, -30], [36, -4], [12, 30]]
      ];
      var lab = [['정확 ○', '정밀 ○'], ['정확 ✕', '정밀 ○'], ['정확 ○', '정밀 ✕'], ['정확 ✕', '정밀 ✕']];
      for (var i = 0; i < 4; i++) {
        s += circ(cx[i], cy, 50, { fill: '#fff', c: C.sub, w: 1.2 }) + circ(cx[i], cy, 33, { fill: 'none', c: C.sub, w: 1.2 }) + circ(cx[i], cy, 15, { fill: C.redL, c: C.red, w: 1.2 });
        sets[i].forEach(function (p) { s += dot(cx[i] + p[0], cy + p[1], 4.5, C.blue); });
        s += T(cx[i], 160, lab[i][0], { size: 15, b: 1, c: lab[i][0].indexOf('○') > 0 ? C.green : C.red }) +
          T(cx[i], 182, lab[i][1], { size: 15, b: 1, c: lab[i][1].indexOf('○') > 0 ? C.green : C.red });
      }
      s += arrow(178, 88, 196, 70, { c: C.orange, w: 2, head: 8 }) + T(178, 20, '편의(bias)', { size: 14, b: 1, c: C.orange });
      s += line(178, 28, 188, 72, { c: C.orange, w: 1 });
      s += S(240, 212, '가운데 빨간 원 = 참값(기준값) · 파란 점 = 여러 번 잰 값', { c: C.ink });
      return F.svg(480, 230, s);
    });

  add('cast', ['통신 네트워크의 기본과 구성 기기'],
    '보내는 방식 — 유니캐스트 1:1 · 멀티캐스트 1:정해진 여럿 · 브로드캐스트 1:네트워크 전체',
    function () {
      var s = '', tg = [[1], [0, 2, 3], [0, 1, 2, 3, 4]], ttl = [['유니캐스트', '1 : 1'], ['멀티캐스트', '1 : 정해진 여럿'], ['브로드캐스트', '1 : 전체']];
      for (var i = 0; i < 3; i++) {
        var x0 = 10 + i * 157, sx = x0 + 26, sy = 108;
        s += T(x0 + 72, 20, ttl[i][0], { b: 1, c: C.blue, size: 15 }) + S(x0 + 72, 40, ttl[i][1], { b: 1 });
        s += dev(sx - 20, sy - 16, 40, 32, '나', C.blue, C.blueL, { size: 14 });
        for (var k = 0; k < 5; k++) {
          var rx = x0 + 124, ry = 60 + k * 26, on = tg[i].indexOf(k) >= 0;
          if (on) s += arrow(sx + 20, sy, rx - 12, ry, { c: C.blue, w: 1.6, head: 8 });
          s += circ(rx, ry, 10, { fill: on ? C.blueL : '#fff', c: on ? C.blue : C.grayM, w: 1.6 });
        }
        if (i === 1) s += '';
        if (i < 2) s += line(x0 + 150, 20, x0 + 150, 190, { c: C.edge, w: 1.4 });
      }
      s += S(240, 206, '파란 동그라미 = 받는 쪽', { c: C.ink });
      return F.svg(480, 222, s);
    });

  /* ═══════════ CH04 로봇 인터페이스 시스템 ═══════════ */

  /* 수직 다관절 로봇 팔 — 바닥 가운데가 (0,0). F.g 로 옮기고 키운다 */
  function armShape(c, fill) {
    c = c || C.ink;
    var o = box(-26, -14, 52, 14, { fill: C.grayM, c: c, r: 3, w: 1.4 }) + box(-14, -32, 28, 18, { fill: fill || C.grayL, c: c, r: 4, w: 1.4 });
    o += line(0, -34, 24, -88, { c: c, w: 9 }) + line(24, -88, 76, -76, { c: c, w: 8 }) + line(76, -76, 90, -60, { c: c, w: 5 });
    o += line(84, -56, 81, -46, { c: c, w: 3 }) + line(95, -60, 97, -49, { c: c, w: 3 });
    [[0, -34], [24, -88], [76, -76]].forEach(function (p) { o += circ(p[0], p[1], 6, { fill: '#fff', c: c, w: 2 }); });
    return o;
  }
  function person(x, y, c) {
    c = c || C.ink;
    return circ(x, y - 40, 8, { fill: '#fff', c: c, w: 2 }) + line(x, y - 32, x, y - 12, { c: c, w: 3 }) +
      line(x, y - 12, x - 8, y, { c: c, w: 3 }) + line(x, y - 12, x + 8, y, { c: c, w: 3 }) + line(x - 10, y - 26, x + 10, y - 26, { c: c, w: 3 });
  }
  function fence(x, y, w, h) {
    var o = box(x, y, w, h, { fill: 'none', c: C.orange, r: 2, w: 2, dash: '8 5' });
    [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].forEach(function (p) { o += box(p[0] - 4, p[1] - 4, 8, 8, { fill: C.orange, c: C.orange, r: 1, w: 1 }); });
    return o;
  }

  add('robotSys', ['로봇 인터페이스 시스템의 구성'],
    '로봇 인터페이스 시스템의 기본 셋 — 로봇(매니퓰레이터 + 말단 장치) · 제어기 · 티칭 펜던트',
    function () {
      var s = F.g(armShape(C.blue, C.blueL), { x: 84, y: 214, s: 1.35 });
      s += callout(150, 104, 180, 44, '말단 장치', { a: 's' }) + callout(98, 128, 20, 60, '매니퓰레이터', { a: 's' });
      s += box(236, 104, 86, 110, { fill: C.grayL, c: C.ink, r: 6 }) + box(248, 118, 62, 26, { fill: '#fff', c: C.sub, r: 3, w: 1 }) +
        circ(262, 168, 5, { fill: C.green, c: C.green }) + circ(280, 168, 5, { fill: C.red, c: C.red });
      s += T(279, 232, '제어기', { b: 1 }) + S(279, 250, 'CPU·메모리·I/O·드라이버');
      s += box(386, 118, 58, 86, { fill: C.orangeL, c: C.orange, r: 10 }) + box(394, 128, 42, 32, { fill: '#fff', c: C.orange, r: 3, w: 1 }) +
        circ(403, 176, 4, { fill: C.orange, c: C.orange }) + circ(415, 176, 4, { fill: C.orange, c: C.orange }) + circ(427, 176, 4, { fill: C.red, c: C.red });
      s += T(415, 222, '티칭 펜던트', { b: 1, c: C.orange }) + S(415, 240, '동작 교시');
      s += path('M118,210 C160,232 206,232 236,200', { c: C.sub, w: 2 }) + path('M322,170 C350,170 360,184 386,176', { c: C.sub, w: 2 });
      s += dev(352, 26, 112, 38, '주변 설비 · PLC', C.ink, '#fff', { size: 14 }) + line(300, 104, 380, 64, { c: C.sub, w: 2 });
      return F.svg(480, 262, s);
    });

  add('cobot', ['산업용 로봇 · 협동 로봇 · 이동 로봇', '협동작업 가이드'],
    '제조용 로봇은 울타리로 사람과 공간을 나누고, 협동 로봇은 같은 공간에서 일한다(대신 따로 안전 기준)',
    function () {
      var s = T(118, 20, '제조용 로봇', { b: 1 }) + T(362, 20, '협동 로봇', { b: 1, c: C.green });
      s += fence(22, 40, 176, 150) + F.g(armShape(C.ink), { x: 90, y: 180 }) + person(222, 190, C.ink);
      s += S(110, 212, '울타리로 공간을 나눔', { c: C.orange, b: 1, ans: true }) + line(240, 16, 240, 222, { c: C.edge, w: 1.4 });
      s += ell(362, 150, 104, 50, { fill: C.greenL, c: C.green, dash: '6 4' }) + F.g(armShape(C.ink), { x: 314, y: 180 }) + person(420, 190, C.ink);
      s += S(362, 212, '같은 공간 — 힘·거리 감시', { c: C.green, b: 1, ans: true });
      return F.svg(480, 230, s);
    });

  add('arm', ['로봇 팔의 구성 — 액추에이터·감속기·동력전달'],
    '로봇 팔 = 링크(뼈대) + 관절. 관절은 회전 관절과 직선 관절이 있고, 모터 → 감속기로 속도를 줄여 힘(토크)을 키운다',
    function () {
      var s = F.g(armShape(C.blue, C.blueL), { x: 88, y: 226, s: 1.5 });
      s += callout(88, 175, 16, 130, '관절', { a: 's' }) + callout(112, 128, 60, 64, '링크(뼈대)', { a: 's' }) + callout(222, 138, 186, 40, '말단 장치', { a: 's' });
      s += T(372, 22, '관절 두 가지', { b: 1, size: 15 });
      s += circ(318, 70, 16, { fill: C.blueL, c: C.blue }) + line(318, 70, 318, 34, { c: C.blue, w: 5 }) + path('M296,88 A28,28 0 0 1 296,52', { c: C.orange, w: 2 }) +
        F.poly([[296, 52], [290, 62], [302, 60]], { close: 1, fill: C.orange, c: C.orange, w: 1 });
      s += S(318, 108, '회전 관절', { c: C.ink, b: 1 });
      s += box(390, 50, 70, 26, { fill: C.grayL, c: C.ink, r: 4 }) + line(404, 63, 470, 63, { c: C.blue, w: 6 }) + arrow(420, 90, 462, 90, { c: C.orange, w: 2, head: 8, both: 1 });
      s += S(424, 108, '직선 관절', { c: C.ink, b: 1 });
      s += box(290, 138, 60, 32, { fill: C.grayL, c: C.ink, label: '모터', size: 14 }) + arrow(350, 154, 370, 154, { w: 1.6, head: 8 }) +
        box(372, 138, 72, 32, { fill: C.orangeL, c: C.orange, label: '감속기', lc: C.orange, size: 14 });
      s += S(366, 190, '속도 ↓  토크 ↑', { b: 1, c: C.orange, ans: true }) + S(366, 214, '어느 자세든 → 보통 6축(6자유도)', { c: C.ink });
      return F.svg(480, 244, s);
    });

  add('encoder', ['로봇 센서 — 내부 센서와 외부 센서'],
    '엔코더 — 원판의 슬릿을 빛이 지날 때마다 펄스가 하나씩 나온다. 펄스를 세면 각도, 빠르기를 보면 속도',
    function () {
      var cx = 104, cy = 118, s = circ(cx, cy, 78, { fill: C.grayL, c: C.ink, w: 2 }) + circ(cx, cy, 12, { fill: '#fff', c: C.ink, w: 2 });
      for (var k = 0; k < 24; k++) {
        var a = k * Math.PI / 12, a2 = a + Math.PI / 30;
        s += F.poly([[cx + 58 * Math.cos(a), cy + 58 * Math.sin(a)], [cx + 72 * Math.cos(a), cy + 72 * Math.sin(a)], [cx + 72 * Math.cos(a2), cy + 72 * Math.sin(a2)], [cx + 58 * Math.cos(a2), cy + 58 * Math.sin(a2)]], { close: 1, fill: '#fff', c: C.sub, w: 0.8 });
      }
      s += path('M' + (cx + 40) + ',' + (cy + 96) + ' A100,100 0 0 0 ' + (cx + 96) + ',' + (cy + 40), { c: C.orange, w: 2 }) + T(cx + 96, cy + 92, '회전', { size: 14, b: 1, c: C.orange });
      s += box(cx - 12, 14, 24, 18, { fill: C.orangeL, c: C.orange, r: 3 }) + S(cx - 20, 22, '빛', { a: 'e', b: 1, c: C.orange });
      s += line(cx, 32, cx, 52, { c: C.orange, w: 2, dash: '3 3' });
      s += arrow(196, 118, 232, 118, { w: 1.8, head: 9 });
      var p = [], x = 246;
      for (k = 0; k < 7; k++) { p.push([x, 150], [x, 96], [x + 14, 96], [x + 14, 150], [x + 30, 150]); x += 30; }
      s += poly(p, { c: C.blue, w: 2.4 }) + T(350, 76, '펄스', { b: 1, c: C.blue });
      s += S(350, 180, '펄스 수 → 돌아간 각도', { c: C.ink, b: 1 }) + S(350, 202, '펄스 빠르기 → 속도', { c: C.ink, b: 1 }) + S(350, 226, '디지털이라 잡음에 강하다');
      return F.svg(480, 244, s);
    });

  add('frames', ['로봇의 좌표계'],
    '월드 좌표계는 로봇 베이스에 고정(변하지 않음), 툴 좌표계는 말단 장치의 TCP 가 원점, 사용자 좌표계는 작업 대상에 맞춰 정한다',
    function () {
      function ax(x, y, ang, len, c, lx, lz) {
        var r = ang * Math.PI / 180, o = '';
        o += arrow(x, y, x + len * Math.cos(r), y + len * Math.sin(r), { c: c, w: 2.2, head: 9 }) + t(x + (len + 12) * Math.cos(r), y + (len + 12) * Math.sin(r), lx, { size: 14, b: 1, c: c, a: 'm' });
        o += arrow(x, y, x + len * Math.cos(r - Math.PI / 2), y + len * Math.sin(r - Math.PI / 2), { c: c, w: 2.2, head: 9 }) + t(x + (len + 12) * Math.cos(r - Math.PI / 2), y + (len + 12) * Math.sin(r - Math.PI / 2), lz, { size: 14, b: 1, c: c, a: 'm' });
        return o + dot(x, y, 4, c);
      }
      var s = F.g(armShape(C.sub), { x: 96, y: 206, s: 1.4 });
      s += ax(60, 224, 0, 44, C.blue, 'X', 'Z') + t(16, 250, '월드 좌표계 — 베이스에 고정', { size: 14, b: 1, c: C.blue });
      s += ax(223, 154, 45, 34, C.orange, 'X', 'Z') + t(214, 182, 'TCP', { size: 14, b: 1, c: C.orange, a: 'e' })   /* X 축 글자와 겹쳐 원점 왼쪽 아래로 */ + t(270, 128, '툴 좌표계', { size: 14, b: 1, c: C.orange, a: 's' });
      s += F.g(box(-80, -9, 160, 18, { fill: C.grayL, c: C.ink, r: 9 }) + ax(-40, -9, 0, 34, C.green, 'X', 'Z'), { x: 380, y: 196, r: -14 });
      s += t(380, 240, '사용자 좌표계', { size: 14, b: 1, c: C.green, a: 'm' }) + S(380, 258, '비스듬한 컨베이어에 맞춤', { ans: true });
      return F.svg(480, 272, s);
    });

  add('robotTypes', ['로봇의 형태 — 직교·원통·극·다관절·스카라'],
    '로봇의 형태 다섯 가지 — 축을 어떻게 짜느냐에 따라 작업 영역(점선) 모양이 다르다',
    function () {
      var c = C.blue, s = '';
      function lab(cx, y, a, b) { return T(cx, y, a, { b: 1, size: 15 }) + S(cx, y + 20, b); }
      function cell(i, x0, y0) {
        var cx = x0 + 80, by = y0 + 116, o = '';
        if (i === 0) {
          o += box(cx - 46, by - 42, 92, 36, { fill: C.blueL, c: C.blue, dash: '5 4', r: 2, w: 1.4 });
          o += line(cx - 52, by, cx - 52, by - 84, { c: C.ink, w: 4 }) + line(cx + 52, by, cx + 52, by - 84, { c: C.ink, w: 4 }) + line(cx - 58, by - 84, cx + 58, by - 84, { c: C.ink, w: 5 });
          o += box(cx - 10, by - 92, 20, 16, { fill: C.grayL, c: C.ink, r: 2 }) + line(cx, by - 76, cx, by - 46, { c: C.ink, w: 4 });
          o += lab(cx, y0 + 136, '직교좌표형', '직선 3축 · 영역 직육면체');
        } else if (i === 1) {
          o += ell(cx, by - 92, 56, 10, { c: C.blue, dash: '5 4' }) + ell(cx, by - 14, 56, 10, { c: C.blue, dash: '5 4', fill: C.blueL }) +
            line(cx - 56, by - 92, cx - 56, by - 14, { c: C.blue, w: 1.4, dash: '5 4' }) + line(cx + 56, by - 92, cx + 56, by - 14, { c: C.blue, w: 1.4, dash: '5 4' });
          o += box(cx - 14, by - 8, 28, 10, { fill: C.grayM, c: C.ink, r: 2 }) + line(cx, by - 8, cx, by - 96, { c: C.ink, w: 6 }) + line(cx, by - 60, cx + 46, by - 60, { c: C.ink, w: 5 });
          o += lab(cx, y0 + 136, '원통좌표형', '직선 2 + 회전 1');
        } else if (i === 2) {
          o += path('M' + (cx - 58) + ',' + (by - 40) + ' A64,64 0 0 1 ' + (cx + 60) + ',' + (by - 60), { c: C.blue, w: 1.4, dash: '5 4', fill: 'none' });
          o += box(cx - 16, by - 12, 32, 12, { fill: C.grayM, c: C.ink, r: 2 }) + line(cx, by - 12, cx, by - 40, { c: C.ink, w: 6 }) + circ(cx, by - 40, 6, { fill: '#fff', c: C.ink, w: 2 });
          o += line(cx, by - 40, cx + 36, by - 74, { c: C.ink, w: 7 }) + line(cx + 36, by - 74, cx + 54, by - 90, { c: C.ink, w: 3.5 });
          o += lab(cx, y0 + 136, '극좌표형', '직선 1 + 회전 2');
        } else if (i === 3) {
          o += path('M' + (cx - 66) + ',' + (by - 6) + ' A84,84 0 0 1 ' + (cx + 84) + ',' + (by - 30), { c: C.blue, w: 1.4, dash: '5 4', fill: 'none' });
          o += F.g(armShape(C.ink), { x: cx - 26, y: by, s: 0.85 });
          o += lab(cx, y0 + 136, '수직 다관절형', '회전 6축');
        } else {
          o += ell(cx - 20, by - 62, 70, 14, { c: C.blue, dash: '5 4', fill: C.blueL });
          o += box(cx - 36, by - 8, 32, 10, { fill: C.grayM, c: C.ink, r: 2 }) + line(cx - 20, by - 8, cx - 20, by - 72, { c: C.ink, w: 6 }) +
            line(cx - 20, by - 72, cx + 14, by - 72, { c: C.ink, w: 7 }) + line(cx + 14, by - 68, cx + 46, by - 68, { c: C.ink, w: 6 }) + line(cx + 46, by - 68, cx + 46, by - 34, { c: C.ink, w: 3 });
          o += circ(cx - 20, by - 72, 5, { fill: '#fff', c: C.ink, w: 2 }) + circ(cx + 14, by - 70, 5, { fill: '#fff', c: C.ink, w: 2 });
          o += lab(cx, y0 + 136, '스카라(수평 다관절)', '수평 회전 3 + 수직 직선 1');
        }
        return o;
      }
      s += cell(0, 0, 0) + cell(1, 160, 0) + cell(2, 320, 0) + cell(3, 80, 170) + cell(4, 240, 170);
      return F.svg(480, 340, s);
    });

  add('motion', ['동작 명령어와 안전장치'],
    '같은 두 점 사이 — PTP 는 각 축이 제각각 가장 빠르게(길 예측 어려움), 직선은 곧은 길, 원호는 경유점을 지나는 둥근 길',
    function () {
      var P1 = [70, 150], P2 = [410, 150], s = '';
      s += path('M70,150 C150,236 330,236 410,150', { c: C.orange, w: 2.6, dash: '8 5' });
      s += line(70, 150, 410, 150, { c: C.blue, w: 2.8 });
      s += path('M70,150 A170,120 0 0 1 410,150', { c: C.green, w: 2.6 });
      s += circ(240, 30, 6, { fill: C.green, c: C.green }) + t(250, 26, '경유점', { size: 13, c: C.green, a: 's' });
      s += circ(P1[0], P1[1], 7, { fill: '#fff', c: C.ink, w: 2.4 }) + circ(P2[0], P2[1], 7, { fill: '#fff', c: C.ink, w: 2.4 });
      s += T(56, 176, '시작', { size: 14, b: 1 }) + T(424, 176, '끝', { size: 14, b: 1 });
      s += t(254, 140, '직선(Linear)', { size: 15, b: 1, c: C.blue, a: 'm' }) + t(240, 72, '원호(Circular)', { size: 15, b: 1, c: C.green, a: 'm' }) +
        t(240, 190, 'PTP — 빠르지만 길이 제각각', { size: 15, b: 1, c: C.orange, a: 'm' });
      s += S(240, 238, '장애물이 있는 구간에는 PTP 를 쓰지 않는다', { c: C.ink });
      return F.svg(480, 254, s);
    });

  /* ═══════════ CH05 감시 제어 시스템(SCADA) ═══════════ */

  add('scada', ['SCADA — 감시 제어 시스템', 'SCADA의 구성요소', 'SCADA와 HMI'],
    'SCADA 의 구성 — 현장(센서·PLC·RTU) → 통신망 → 서버 → HMI(운영자), 위로는 MES·ERP 와 이어진다',
    function () {
      var s = '';
      s += dev(16, 22, 124, 42, 'HMI', C.blue, C.blueL) + S(78, 78, '운영자가 보고 조작');
      s += dev(180, 22, 110, 42, 'SCADA 서버', C.purple, C.purpleL, { size: 14 }) + S(235, 78, '처리 · 저장 · 알람');
      s += dev(330, 22, 110, 42, 'MES · ERP', C.ink, '#fff', { size: 14 }) + S(385, 78, '상위 시스템');
      s += arrow(142, 43, 178, 43, { w: 1.6, head: 8, both: 1 }) + arrow(292, 43, 328, 43, { w: 1.6, head: 8, both: 1 });
      s += line(235, 64, 235, 100, { c: C.sub, w: 2 });
      s += box(16, 100, 424, 28, { fill: C.grayL, c: C.sub, r: 14, label: '통신망 — 이더넷 · 시리얼 · 무선', size: 14, lc: C.ink });
      s += line(90, 128, 90, 156, { c: C.sub, w: 2 }) + line(290, 128, 290, 156, { c: C.sub, w: 2 });
      s += dev(30, 156, 120, 40, 'PLC', C.orange, C.orangeL) + dev(230, 156, 120, 40, 'RTU', C.orange, C.orangeL) + S(290, 212, '멀리 있는 설비의 원격 단말기');
      s += line(60, 196, 50, 226, { c: C.sub, w: 1.6 }) + line(120, 196, 130, 226, { c: C.sub, w: 1.6 });
      s += dev(14, 226, 72, 30, '센서', C.ink, '#fff', { size: 14 }) + dev(96, 226, 72, 30, '모터', C.ink, '#fff', { size: 14 });
      return F.svg(480, 270, s);
    });

  add('serialNet', ['통신 방식과 프로토콜', '데이터 통신과 프로토콜'],
    'RS-232C 는 1:1(약 15m), RS-422 는 1:N(최대 10대), RS-485 는 N:N(최대 32대) — 422·485 는 차동 신호로 약 1.2km',
    function () {
      function nd(x, y, l, c) { return dev(x - 24, y - 15, 48, 30, l, c || C.ink, c === C.blue ? C.blueL : '#fff', { size: 13 }); }
      var s = '';
      s += t(16, 36, 'RS-232C', { b: 1 }) + S(16, 56, '1 : 1 · 약 15m', { a: 's' }) + nd(200, 44, 'PC', C.blue) + line(224, 44, 336, 44, { c: C.ink, w: 2 }) + nd(360, 44, '기기');
      s += t(16, 110, 'RS-422', { b: 1 }) + S(16, 130, '1 : N · 최대 10대', { a: 's' }) + nd(200, 120, '마스터', C.blue);
      s += line(224, 120, 256, 120, { c: C.ink, w: 2 }) + line(256, 86, 256, 154, { c: C.ink, w: 2 });
      [86, 120, 154].forEach(function (y, k) { s += line(256, y, 300, y, { c: C.ink, w: 2 }) + nd(324, y, k === 2 ? '…' : '기기'); });
      s += t(16, 196, 'RS-485', { b: 1 }) + S(16, 216, 'N : N · 최대 32대', { a: 's' });
      s += line(170, 226, 460, 226, { c: C.ink, w: 3 });
      [196, 262, 328, 394].forEach(function (x, k) { s += line(x, 210, x, 226, { c: C.ink, w: 2 }) + nd(x, 196, k === 3 ? '…' : '기기', k === 0 ? C.blue : null); });
      s += S(315, 248, '한 줄(버스)에 여럿 · 반이중(보내기와 받기를 번갈아)');
      return F.svg(480, 262, s);
    });

  add('zone', ['SCADA 보안'],
    '망 분리 — 인터넷과 이어진 사무용망과 설비를 제어하는 SCADA 전용망 사이에 방화벽을 두고, 원격 접속은 VPN 으로만',
    function () {
      var s = box(12, 30, 170, 170, { fill: C.grayL, c: C.sub, r: 12 }) + T(97, 50, '사무용망(업무망)', { b: 1, size: 15, halo: false });
      s += dev(30, 70, 60, 34, 'PC', C.ink, '#fff', { size: 14 }) + dev(104, 70, 60, 34, 'PC', C.ink, '#fff', { size: 14 }) + dev(56, 124, 84, 34, '메일·웹', C.ink, '#fff', { size: 13 });
      s += cloud(97, 232, 90, 44, { label: '인터넷', size: 13 });
      s += box(214, 30, 36, 170, { fill: C.orangeL, c: C.orange, r: 2 });
      for (var k = 1; k < 10; k++) s += line(214, 30 + k * 17, 250, 30 + k * 17, { c: C.orange, w: 1 });
      s += T(232, 214, '방화벽', { b: 1, c: C.orange });
      s += box(282, 30, 186, 170, { fill: C.blueL, c: C.blue, r: 12 }) + T(375, 50, 'SCADA 전용망', { b: 1, size: 15, c: C.blue, halo: false });
      s += dev(300, 70, 70, 34, '서버', C.blue, '#fff', { size: 14 }) + dev(384, 70, 70, 34, 'HMI', C.blue, '#fff', { size: 14 }) + dev(342, 124, 70, 34, 'PLC', C.blue, '#fff', { size: 14 });
      s += arrow(182, 100, 212, 100, { c: C.red, w: 2, head: 9 }) + line(196, 90, 206, 110, { c: C.red, w: 2 }) + line(206, 90, 196, 110, { c: C.red, w: 2 });
      s += path('M140,240 C220,272 340,266 375,200', { c: C.green, w: 5, op: 0.35 }) + path('M140,240 C220,272 340,266 375,200', { c: C.green, w: 1.6 });
      s += t(310, 282, 'VPN — 안전한 원격 접속', { size: 13, b: 1, c: C.green, a: 'm' });
      return F.svg(480, 296, s);
    });

  add('ipPlan', ['통신 설정과 계정 권한 설정', '설치와 통신 설정'],
    '장치마다 고유 IP — 스위치(허브)에 이더넷으로 잇고, 서버·HMI·PLC 같은 주요 장치는 고정 IP 로 둔다(주소는 예시)',
    function () {
      var s = dev(180, 116, 120, 44, '스위치', C.orange, C.orangeL);
      var d = [['서버', '192.168.1.10', 30, 42], ['HMI', '192.168.1.20', 330, 42], ['PLC', '192.168.1.30', 30, 196], ['RTU', '192.168.1.40', 330, 196]];
      d.forEach(function (q) {
        var top = q[3] < 100;
        s += line(q[2] + 60, q[3] + (top ? 40 : 0), 240, top ? 116 : 160, { c: C.sub, w: 2 });
        s += dev(q[2], q[3], 120, 40, q[0], C.blue, C.blueL) + T(q[2] + 60, top ? q[3] - 16 : q[3] + 58, q[1], { b: 1, size: 14 });
      });
      s += S(240, 280, '포트 번호도 약속대로 (예: Modbus TCP 502)', { c: C.ink });
      return F.svg(480, 296, s);
    });

  /* ═══════════ CH06 데이터 인터페이스 설치 ═══════════ */

  function dbCyl(x, y, w, h, label, c, fill) {
    c = c || C.ink; fill = fill || C.grayL;
    var ry = 8, o = '';
    o += path('M' + x + ',' + (y + ry) + ' V' + (y + h - ry) + ' A' + (w / 2) + ',' + ry + ' 0 0 0 ' + (x + w) + ',' + (y + h - ry) + ' V' + (y + ry), { fill: fill, c: c, w: 1.6 });
    o += ell(x + w / 2, y + ry, w / 2, ry, { fill: fill, c: c });
    return o + (label ? T(x + w / 2, y + h / 2 + 6, label, { size: 14, b: 1, c: c, halo: false }) : '');
  }

  add('ifChain', ['데이터 인터페이스 시스템이란'],
    '데이터 인터페이스의 순서 — 수집 → 변환(표준 형식 + 태그) → 전송 → 저장·활용 (태그 이름은 예시)',
    function () {
      var st = [['수집', '센서 · PLC', '재는 사람'], ['변환', '표준 형식', '+ 태그'], ['전송', 'OPC UA · MQTT', '실어 나르는 길'], ['저장·활용', 'MES · DB', '창고']], s = '';
      for (var i = 0; i < 4; i++) {
        var x = 8 + i * 118;
        s += box(x, 22, 104, 74, { fill: i === 1 ? C.orangeL : C.blueL, c: i === 1 ? C.orange : C.blue }) + F.num(x + 14, 22, String(i + 1), { c: i === 1 ? C.orange : C.blue });
        s += T(x + 52, 42, st[i][0], { b: 1, halo: false }) + S(x + 52, 64, st[i][1], { c: C.ink, halo: false }) + S(x + 52, 82, st[i][2], { halo: false });
        if (i < 3) s += arrow(x + 105, 59, x + 117, 59, { w: 1.6, head: 7 });
      }
      s += box(24, 138, 60, 46, { fill: '#fff', c: C.sub, r: 6 }) + T(54, 162, '78', { b: 1, size: 20, halo: false }) + S(54, 200, '값만 있음');
      s += arrow(90, 161, 138, 161, { c: C.orange, w: 2, head: 9 });
      s += box(142, 124, 180, 76, { fill: C.orangeL, c: C.orange, r: 8 });
      s += t(154, 142, '태그  라인1_온도', { size: 14, b: 1, c: C.orange, halo: false }) + t(154, 164, '값  78 ℃', { size: 14, halo: false }) + t(154, 186, '시각 · 장비 ID · 품질', { size: 13, c: C.sub, halo: false });
      s += S(232, 216, '메타데이터를 붙인다', { b: 1, c: C.orange });
      s += arrow(326, 161, 380, 161, { w: 2, head: 9 }) + dbCyl(386, 132, 76, 60, 'DB');
      return F.svg(480, 230, s);
    });

  add('rdbTsdb', ['데이터 인터페이스의 요구 사항'],
    'RDB 는 행과 열의 표로 관계를 다루고, TSDB 는 센서 값을 시간 순서대로 쌓아 빠르게 꺼내 본다 (값은 예시)',
    function () {
      var s = T(118, 20, '관계형 DB (RDB)', { b: 1, size: 15 }) + T(356, 20, '시계열 DB (TSDB)', { b: 1, size: 15, c: C.blue });
      var hd = ['품번', '품명', '수량'], rows = [['A01', '브래킷', '120'], ['A02', '샤프트', '80'], ['A03', '커버', '45']];
      for (var c = 0; c < 3; c++) {
        s += box(22 + c * 64, 38, 64, 28, { fill: C.grayM, c: C.sub, r: 0, w: 1, label: hd[c], size: 14 });
        for (var r = 0; r < 3; r++) s += box(22 + c * 64, 66 + r * 28, 64, 28, { fill: '#fff', c: C.sub, r: 0, w: 1, label: rows[r][c], size: 14, b: 0 });
      }
      s += S(118, 186, '행 × 열 표 · SQL 로 관계를 묻는다', { c: C.ink });
      s += axes(262, 150, 200, 112, '시간', '');
      var pts = [], v = [70, 76, 72, 84, 90, 86, 96, 92, 104, 100];
      for (var i = 0; i < v.length; i++) { pts.push([276 + i * 18, 150 - v[i] + 40]); }
      s += poly(pts, { c: C.blue, w: 2 });
      pts.forEach(function (p) { s += dot(p[0], p[1], 3.5, C.blue); });
      s += S(356, 186, '센서 값이 시간 순서대로 쌓인다', { c: C.ink });
      s += S(240, 214, 'MES 와 이으려면 실시간 처리가 되는 TSDB 가 필요', { b: 1, c: C.blue });
      return F.svg(480, 232, s);
    });

  add('opcua', ['OPC UA — 이기종 장비를 잇는 국제 표준'],
    'OPC UA — 제조사가 다른 장비들이 하나의 규격으로 데이터를 내고, 상위 시스템은 그 하나만 알면 된다',
    function () {
      var s = '', L = [['A사 PLC', 40], ['B사 PLC', 100], ['C사 로봇', 160]], Rr = [['MES', 40], ['SCADA', 100], ['클라우드', 160]];
      L.forEach(function (q, k) {
        s += dev(14, q[1] - 18, 104, 36, q[0], C.ink, [C.grayL, C.yellowL, C.greenL][k], { size: 14 }) + arrow(118, q[1], 176, 100 + (k - 1) * 18, { c: C.sub, w: 1.6, head: 8 });
      });
      s += box(180, 58, 120, 84, { fill: C.blueL, c: C.blue, r: 14 }) + T(240, 90, 'OPC UA', { b: 1, size: 18, c: C.blue, halo: false }) + S(240, 116, '하나의 규격', { c: C.blue, halo: false });
      Rr.forEach(function (q, k) { s += arrow(302, 100 + (k - 1) * 18, 360, q[1], { c: C.blue, w: 1.6, head: 8 }) + dev(362, q[1] - 18, 104, 36, q[0], C.blue, '#fff', { size: 14 }); });
      s += S(66, 200, '말이 제각각', { b: 1 }) + S(240, 200, '실시간 값 · 알람 · 이력', { b: 1, c: C.blue }) + S(414, 200, '하나만 알면 됨', { b: 1 });
      return F.svg(480, 218, s);
    });

  add('opcTier', ['OPC UA 기반 연계 구조와 요구 사항', '꼭 알아 둘 용어 정리'],
    'OPC UA 연계 3단 — ① 현장 장비가 원시 데이터를 올리고 ② OPC UA 서버가 표준 형식·태그로 바꾸고 ③ 상위 시스템이 구독해 받는다',
    function () {
      var s = '';
      var col = [[16, '① 현장 장비', C.ink, C.grayL], [176, '② OPC UA 서버', C.orange, C.orangeL], [336, '③ 상위 시스템', C.blue, C.blueL]];
      col.forEach(function (q) { s += box(q[0], 20, 130, 190, { fill: q[3], c: q[2], r: 12 }) + T(q[0] + 65, 40, q[1], { b: 1, size: 15, c: q[2], halo: false }); });
      ['PLC', '센서', '액추에이터'].forEach(function (n, k) { s += dev(32, 58 + k * 42, 98, 32, n, C.ink, '#fff', { size: 14 }); });
      s += S(81, 192, '온도·압력·진동 원시값', { c: C.ink, halo: false });
      s += dev(192, 64, 98, 32, '에지 서버', C.orange, '#fff', { size: 13 }) + S(241, 110, '(있기도 함)', { halo: false });
      s += S(241, 138, '정규화', { c: C.ink, b: 1, halo: false }) + S(241, 158, 'XML · Binary', { c: C.ink, halo: false }) + S(241, 178, '메타데이터 · 태그', { c: C.ink, halo: false });
      ['MES · ERP', 'SCADA', '클라우드 · DB'].forEach(function (n, k) { s += dev(352, 58 + k * 42, 98, 32, n, C.blue, '#fff', { size: 13 }); });
      s += S(401, 192, '클라이언트로 구독', { c: C.ink, halo: false });
      s += arrow(146, 115, 174, 115, { w: 2, head: 9 }) + arrow(306, 115, 334, 115, { w: 2, head: 9 });
      s += S(240, 228, '이더넷 · RS-485 · 무선(Wi-Fi, LoRa) 무엇으로 들어와도 받는다', { c: C.ink });
      return F.svg(480, 246, s);
    });

  add('flow5', ['단계적 데이터 흐름'],
    '데이터 흐름 다섯 단계 — ① 래더 작성 ② PLC → OPC ③ 태그 생성 ④ DB 저장 ⑤ MES 연계',
    function () {
      var nd = [['PC', 12], ['PLC', 108], ['OPC 서버', 204], ['DB', 300], ['MES', 396]], s = '';
      nd.forEach(function (q, k) {
        if (q[0] === 'DB') s += dbCyl(q[1] + 8, 60, 56, 52, 'DB', C.ink, C.grayL);
        else s += dev(q[1], 66, 72, 42, q[0], k === 2 ? C.orange : C.ink, k === 2 ? C.orangeL : C.grayL, { size: 14, ans: k === 2 });
      });
      var lab = ['래더 작성', '데이터 전달', '', 'DB 저장', 'MES 연계'];
      [[84, 106], [180, 202], [276, 302], [372, 394]].forEach(function (a, k) {
        var n = [1, 2, 4, 5][k];
        s += arrow(a[0], 87, a[1], 87, { c: C.blue, w: 2, head: 8 }) + F.num((a[0] + a[1]) / 2, 50, String(n), { c: C.blue, r: 11 }) + S((a[0] + a[1]) / 2, 24, lab[n - 1], { c: C.ink, b: 1 });
      });
      s += F.num(240, 128, '3', { c: C.orange, r: 11 }) + S(240, 152, '태그 생성', { c: C.orange, b: 1 });
      s += path('M262,108 C300,196 420,196 432,110', { c: C.blue, w: 1.6, dash: '5 4' }) + S(360, 196, '⑤ OPC 클라이언트로', { c: C.blue });
      return F.svg(480, 214, s);
    });

  /* ═══════════ CH07 스마트공장 시스템 안전관리 ═══════════ */

  add('law', ['「산업안전보건법」의 개념과 체계'],
    '법령의 층 — 위로 갈수록 상위 법. 산업안전보건법은 국회가, 시행령은 대통령이, 시행규칙·고시는 고용노동부가 만든다',
    function () {
      var cx = 160, s = '', lv = ['헌법', '산업안전보건법', '시행령', '시행규칙', '고시·예규·훈령'],
        who = ['국회', '국회', '대통령', '고용노동부', '고용노동부'], pen = ['헌법재판소', '형사처벌', '과태료 등', '과태료 등', '과태료 등'];
      function hw(y) { return 24 + (y - 34) * 0.62; }
      s += t(326, 20, '만드는 곳', { size: 13, c: C.sub }) + t(406, 20, '어기면', { size: 13, c: C.sub });
      for (var i = 0; i < 5; i++) {
        var y1 = 34 + i * 42, y2 = y1 + 42, key = i === 1;
        s += poly([[cx - hw(y1), y1], [cx + hw(y1), y1], [cx + hw(y2), y2], [cx - hw(y2), y2]], { close: 1, fill: key ? C.orangeL : C.blueL, c: key ? C.orange : C.blue, w: 1.6 });
        s += T(cx, (y1 + y2) / 2 + (i === 0 ? 8 : 0), lv[i], { b: 1, size: i === 1 ? 14 : 15, c: key ? C.orange : C.blue, halo: false });
        s += t(326, (y1 + y2) / 2, who[i], { size: 14, b: 1 }) + t(406, (y1 + y2) / 2, pen[i], { size: 13, c: key ? C.red : C.ink, b: key ? 1 : 0 });
      }
      return F.svg(480, 256, s);
    });

  add('rates', ['안전관리 지표 — 계산 문제가 나옵니다'],
    '재해 지표 세 가지 — 무엇을 세서(분자) 무엇으로 나누고(분모) 얼마를 곱하나',
    function () {
      var rw = [['도수율', C.blue, '재해 건수', '연 근로 총시간', '× 1,000,000'], ['강도율', C.green, '근로 손실 일수', '연 근로 총시간', '× 1,000'], ['천인율', C.orange, '연간 재해 건수', '연평균 근로자 수', '× 1,000']], s = '';
      rw.forEach(function (r, k) {
        var y = 48 + k * 70;
        s += box(12, y - 26, 456, 56, { fill: '#fff', c: C.edge, r: 10 });
        s += t(26, y, r[0], { b: 1, size: 18, c: r[1] }) + t(122, y, '=', { size: 18, b: 1 });
        s += T(232, y - 13, r[2], { size: 15, b: 1 }) + line(148, y, 316, y, { c: C.ink, w: 1.8 }) + T(232, y + 13, r[3], { size: 15 });
        s += t(330, y, r[4], { size: 17, b: 1, c: C.red, ans: true });
      });
      return F.svg(480, 240, s);
    });

  add('riskMatrix', ['위험성 평가'],
    '위험성 = 가능성(빈도) × 중대성(피해 크기) — 둘 다 클수록 먼저 줄인다 (3단계 눈금은 예시)',
    function () {
      var x0 = 96, y0 = 184, cw = 64, ch = 46, s = '';
      for (var a = 1; a <= 3; a++) for (var b = 1; b <= 3; b++) {
        var p = a * b, fl = p <= 2 ? C.greenL : (p <= 4 ? C.orangeL : C.redL), lc = p <= 2 ? C.green : (p <= 4 ? C.orange : C.red);
        s += box(x0 + (b - 1) * cw, y0 - a * ch, cw, ch, { fill: fl, c: '#fff', r: 0, w: 2, label: String(p), lc: lc, size: 17 });
      }
      for (var k = 1; k <= 3; k++) { s += T(x0 - 12, y0 - k * ch + ch / 2, String(k), { size: 14, c: C.sub }) + T(x0 + (k - 1) * cw + cw / 2, y0 + 14, String(k), { size: 14, c: C.sub }); }
      s += t(16, 30, '가능성(빈도) ↑', { size: 14, b: 1 }) + T(x0 + 96, y0 + 36, '중대성(피해 크기) →', { size: 14, b: 1 });
      var lx = 316;
      s += t(lx, 44, '위험성 크기', { b: 1 }) + t(lx, 66, '= 가능성 × 중대성', { size: 14 });
      s += box(lx, 92, 18, 18, { fill: C.greenL, c: C.green, r: 3 }) + t(lx + 26, 101, '낮음 — 허용 범위', { size: 14 });
      s += box(lx, 120, 18, 18, { fill: C.orangeL, c: C.orange, r: 3 }) + t(lx + 26, 129, '중간 — 줄인다', { size: 14 });
      s += box(lx, 148, 18, 18, { fill: C.redL, c: C.red, r: 3 }) + t(lx + 26, 157, '높음 — 먼저 줄인다', { size: 14 });
      var step = ['사전 준비', '요인 파악', '추정', '결정', '감소 대책'];
      step.forEach(function (n, i) {
        var x = 12 + i * 93;
        s += box(x, 240, 84, 34, { fill: C.grayL, c: C.sub, r: 8, label: n, size: 13, lc: C.ink }) + F.num(x + 10, 240, String(i + 1), { c: C.blue, r: 10, size: 12 });
        if (i < 4) s += arrow(x + 85, 257, x + 92, 257, { w: 1.4, head: 6 });
      });
      return F.svg(480, 288, s);
    });

  add('failSafe', ['페일 세이프와 풀 프루프'],
    '페일 세이프는 기계가 고장 나도(물적), 풀 프루프는 사람이 실수해도(인적) 사고로 이어지지 않게 한다',
    function () {
      var s = T(120, 22, '페일 세이프 — 고장 나도', { b: 1, size: 15, c: C.blue }) + T(362, 22, '풀 프루프 — 실수해도', { b: 1, size: 15, c: C.green });
      var fs = [['Fail Passive', '즉시 정지'], ['Fail Active', '경보 + 잠깐 운전'], ['Fail Operational', '다음 보수까지 운전']];
      fs.forEach(function (q, k) {
        var y = 42 + k * 56;
        s += box(14, y, 212, 46, { fill: C.blueL, c: C.blue, r: 8 }) + t(26, y + 15, q[0], { size: 14, b: 1, c: C.blue, halo: false }) + t(26, y + 34, q[1], { size: 14, halo: false });
      });
      s += S(120, 224, '예 — 엔진 하나가 멈춰도 가는 비행기', { c: C.ink }) + line(240, 14, 240, 236, { c: C.edge, w: 1.4 });
      /* 탈수기 — 뚜껑을 열면 멈춤 */
      s += box(300, 88, 116, 110, { fill: C.grayL, c: C.ink, r: 8 }) + circ(358, 146, 34, { fill: '#fff', c: C.ink, w: 2 }) + circ(358, 146, 22, { fill: C.greenL, c: C.green, w: 1.4 });
      s += F.g(box(0, -6, 92, 10, { fill: C.grayM, c: C.ink, r: 3 }), { x: 302, y: 86, r: -24 });
      s += box(334, 132, 48, 28, { fill: C.red, c: C.red, r: 4, label: '정지', lc: '#fff', size: 14 });
      s += S(362, 216, '탈수기 뚜껑을 열면 즉시 멈춤', { c: C.ink });
      return F.svg(480, 244, s);
    });

  add('levels', ['스마트공장 발전 5단계'],
    '스마트공장 수준 5단계 — 식별·점검에서 맞춤·자율까지, 단계마다 핵심 기술이 다르다',
    function () {
      var d = [['Lv 1', ['식별·점검'], 'RFID·바코드'], ['Lv 2', ['측정·', '모니터링'], '센서'], ['Lv 3', ['실시간', '수집·분석'], '분석 도구'], ['Lv 4', ['제어·', '최적화'], 'AI·빅데이터'], ['Lv 5', ['맞춤·자율'], 'AR/VR·CPS']], s = '';
      var col = [C.grayL, C.grayL, C.blueL, C.blueL, C.orangeL], lc = [C.sub, C.sub, C.blue, C.blue, C.orange];
      for (var i = 0; i < 5; i++) {
        var x = 8 + i * 94, top = 170 - i * 30;
        s += box(x, top, 88, 236 - top, { fill: col[i], c: lc[i], r: 6 });
        s += T(x + 44, top + 16, d[i][0], { b: 1, size: 15, c: lc[i] === C.sub ? C.ink : lc[i], halo: false });
        d[i][1].forEach(function (ln, k) { s += T(x + 44, top + 38 + k * 18, ln, { size: 14, halo: false }); });
        s += S(x + 44, top + 40 + d[i][1].length * 18, d[i][2], { b: 1, c: lc[i] === C.sub ? C.sub : lc[i], halo: false });
      }
      function brk(x1, x2, lab, c) { return poly([[x1, 244], [x1, 250], [x2, 250], [x2, 244]], { c: c, w: 1.4 }) + T((x1 + x2) / 2, 264, lab, { size: 14, b: 1, c: c }); }
      s += brk(10, 190, '기초', C.sub) + brk(198, 378, '중간', C.blue) + brk(386, 470, '고도화', C.orange);
      return F.svg(480, 276, s);
    });

  add('robotCell', ['로봇 작업 시 안전 조치', '산업용 로봇 안전 기술지침 — 용어와 구조', '로봇의 설치·사용·검사·교육'],
    '로봇 작업 구역(위에서 본 모습) — 울로 막고, 출입문에는 인터록, 조작반은 가동범위 밖, 비상정지는 손 닿는 곳에',
    function () {
      var s = fence(30, 34, 290, 196);
      s += circ(172, 128, 86, { fill: C.redL, c: C.red, w: 1.6, dash: '6 4' }) + t(172, 58, '가동범위', { size: 14, b: 1, c: C.red, a: 'm' });
      s += circ(172, 128, 18, { fill: C.grayM, c: C.ink, w: 2 }) + line(172, 128, 226, 102, { c: C.ink, w: 9 }) + circ(172, 128, 5, { fill: '#fff', c: C.ink, w: 1.5 });
      s += line(226, 102, 240, 92, { c: C.ink, w: 3 }) + line(226, 102, 238, 110, { c: C.ink, w: 3 });
      s += box(250, 226, 56, 8, { fill: '#fff', c: '#fff', r: 0, w: 0 }) + line(250, 230, 272, 206, { c: C.orange, w: 3 }) + path('M250,230 A30,30 0 0 1 280,230', { c: C.orange, w: 1, dash: '3 3' });
      s += box(302, 222, 14, 16, { fill: C.orange, c: C.orange, r: 2 });
      s += callout(309, 230, 360, 262, '출입문 인터록', { a: 's', ans: true });
      s += F.hatch(240, 190, 60, 26, { gap: 7, c: C.green }) + box(240, 190, 60, 26, { fill: 'none', c: C.green, r: 2, w: 1.4 });
      s += callout(240, 203, 200, 262, '안전 매트', { a: 'e' });
      s += callout(30, 180, 16, 262, '울(방책)', { a: 's', ans: true });
      s += box(354, 90, 96, 70, { fill: C.grayL, c: C.ink, r: 6 }) + T(402, 110, '조작반', { b: 1, halo: false }) + circ(402, 138, 12, { fill: C.red, c: C.red });
      s += t(402, 176, '비상정지(빨강)', { size: 13, b: 1, c: C.red, a: 'm' }) + t(402, 196, '가동범위 밖에서', { size: 13, c: C.sub, a: 'm' }) + t(402, 212, '로봇이 보이는 곳', { size: 13, c: C.sub, a: 'm' });
      s += person(402, 72, C.ink);
      return F.svg(480, 280, s);
    });

  /* ═══════════ CH08 PLC 제어 특수모듈 ═══════════ */

  function sumPt(x, y, signs) {   /* 가합점 — signs: {l:'+', b:'−', t:'+'} */
    var o = circ(x, y, 12, { fill: '#fff', c: C.ink, w: 1.8 }) + line(x - 8, y - 8, x + 8, y + 8, { c: C.ink, w: 1.2 }) + line(x - 8, y + 8, x + 8, y - 8, { c: C.ink, w: 1.2 });
    if (signs.l) o += t(x - 20, y - 12, signs.l, { size: 15, b: 1, a: 'm' });
    if (signs.b) o += t(x + 16, y + 20, signs.b, { size: 17, b: 1, a: 'm', c: C.red });
    if (signs.t) o += t(x + 16, y - 18, signs.t, { size: 15, b: 1, a: 'm' });
    return o;
  }

  add('loop', ['자동제어의 정의와 구성요소'],
    '폐회로 자동제어의 구성 — 목푯값과 되먹임 값을 비교부에서 빼서 오차를 내고, 제어기가 그 오차를 줄인다',
    function () {
      var y = 86, s = t(12, y - 22, '목푯값', { size: 14, b: 1 }) + arrow(14, y, 70, y, { w: 1.8, head: 9 });
      s += sumPt(84, y, { l: '+', b: '−' }) + S(84, y - 30, '비교부', { b: 1 });
      s += arrow(96, y, 128, y, { w: 1.8, head: 9 }) + S(114, y - 14, '오차');
      s += dev(130, y - 20, 84, 40, '제어기', C.blue, C.blueL, { size: 15 }) + S(172, y + 34, 'PID · PLC');
      s += arrow(214, y, 234, y, { w: 1.8, head: 8 }) + dev(236, y - 20, 84, 40, '구동기', C.blue, C.blueL, { size: 15 }) + S(278, y + 34, '모터 · 밸브');
      s += arrow(320, y, 340, y, { w: 1.8, head: 8 }) + dev(342, y - 20, 86, 40, '제어대상', C.ink, C.grayL, { size: 15 }) + S(385, y + 34, '보일러 · 로봇 팔');
      s += arrow(428, y, 470, y, { w: 1.8, head: 9 }) + t(470, y - 16, '제어량', { size: 14, b: 1, a: 'e' });
      s += arrow(385, 22, 385, 64, { c: C.red, w: 1.8, head: 9 }) + t(395, 24, '외란', { size: 14, b: 1, c: C.red });
      s += line(450, y, 450, 188, { c: C.green, w: 2 }) + arrow(450, 188, 322, 188, { c: C.green, w: 2, head: 9 });
      s += dev(220, 168, 100, 40, '검출기(센서)', C.green, C.greenL, { size: 14 });
      s += line(220, 188, 84, 188, { c: C.green, w: 2 }) + arrow(84, 188, 84, 100, { c: C.green, w: 2, head: 9 }) + S(150, 208, '되먹임(피드백)', { b: 1, c: C.green });
      return F.svg(480, 226, s);
    });

  add('openClosed', ['개회로 · 폐회로 · 반폐회로'],
    '개회로는 결과를 되돌려 보지 않고, 폐회로는 최종 출력을 재어 되먹이고, 반폐회로는 모터 축의 회전각만 재어 되먹인다',
    function () {
      var s = '';
      function row(y, name, col, sub) {
        return t(12, y - 26, name, { b: 1, size: 15, c: col }) + t(96, y - 26, sub, { size: 13, c: C.sub, ans: true }) +
          arrow(12, y, 52, y, { w: 1.6, head: 8 }) + dev(54, y - 16, 88, 32, '제어기', col, '#fff', { size: 14 });
      }
      /* 개회로 */
      s += row(56, '개회로', C.sub, '결과를 되돌려 보지 않음') + arrow(142, 56, 174, 56, { w: 1.6, head: 8 }) + dev(176, 40, 96, 32, '제어대상', C.ink, C.grayL, { size: 14 }) +
        arrow(272, 56, 318, 56, { w: 1.6, head: 8 }) + t(324, 56, '출력', { size: 14 }) + S(410, 56, '예) 세탁기 타이머', { a: 'm' });
      /* 폐회로 */
      s += row(140, '폐회로', C.blue, '최종 출력을 재어 되먹임') + arrow(142, 140, 174, 140, { w: 1.6, head: 8 }) + dev(176, 124, 96, 32, '제어대상', C.ink, C.grayL, { size: 14 }) +
        arrow(272, 140, 318, 140, { w: 1.6, head: 8 }) + t(324, 140, '출력', { size: 14 });
      s += line(300, 140, 300, 176, { c: C.blue, w: 1.8 }) + dev(184, 164, 80, 26, '센서', C.blue, C.blueL, { size: 13 }) + line(184, 177, 98, 177, { c: C.blue, w: 1.8 }) + arrow(98, 177, 98, 158, { c: C.blue, w: 1.8, head: 8 });
      s += line(300, 176, 264, 176, { c: C.blue, w: 1.8 }) + S(410, 140, '예) 에어컨 온도', { a: 'm' });
      /* 반폐회로 */
      s += row(250, '반폐회로', C.green, '모터 축의 회전각을 재어 되먹임') + arrow(142, 250, 168, 250, { w: 1.6, head: 8 });
      s += dev(170, 234, 60, 32, '모터', C.ink, C.grayL, { size: 14 });
      s += line(230, 250, 450, 250, { c: C.ink, w: 3 });
      for (var k = 0; k < 22; k++) s += line(236 + k * 10, 244, 242 + k * 10, 256, { c: C.sub, w: 1 });
      s += box(330, 224, 80, 18, { fill: C.orangeL, c: C.orange, r: 3, label: '테이블', size: 13, lc: C.orange });
      s += circ(200, 272, 7, { fill: C.greenL, c: C.green, w: 1.6 }) + route([[200, 279], [200, 290], [98, 290], [98, 268]], { c: C.green, w: 1.8, head: 8, dash: '5 4' }) + t(210, 294, '엔코더', { size: 13, b: 1, c: C.green });
      s += S(390, 282, '테이블 위치는 직접 재지 않음', { c: C.ink });
      return F.svg(480, 306, s);
    });

  add('onoff', ['제어의 여러 분류'],
    'On-Off(2위치) 제어 — 목푯값보다 낮으면 켜고 높으면 끈다. 단순하지만 목푯값 근처에서 오르내린다',
    function () {
      var x0 = 50, y0 = 176, s = axes(x0, y0, 410, 160, '시간', '온도');
      s += line(x0, 96, x0 + 400, 96, { c: C.blue, w: 1.6, dash: '8 5' }) + t(x0 + 404, 90, '목푯값', { size: 14, b: 1, c: C.blue, a: 'e' });
      var p = [[x0, 170]], x = x0, yv = 170, on = true, seg = [], segStart = x0;
      var pts = [[50, 170], [120, 84], [165, 108], [205, 84], [250, 108], [290, 84], [335, 108], [375, 84], [420, 108], [455, 90]];
      s += poly(pts, { c: C.red, w: 2.4 });
      var bars = [[50, 120, 1], [120, 165, 0], [165, 205, 1], [205, 250, 0], [250, 290, 1], [290, 335, 0], [335, 375, 1], [375, 420, 0], [420, 455, 1]];
      bars.forEach(function (b) { s += box(b[0], 198, b[1] - b[0], 20, { fill: b[2] ? C.greenL : '#fff', c: b[2] ? C.green : C.grayM, r: 0, w: 1, label: b[2] ? 'ON' : 'OFF', size: 12, lc: b[2] ? C.green : C.sub }); });
      s += t(12, 208, '히터', { size: 13, b: 1 });
      s += callout(290, 84, 250, 40, '목푯값 근처에서 오르내림', { a: 's', size: 14 });
      return F.svg(480, 234, s);
    });

  add('stepResp', ['전달함수와 라플라스 변환'],
    '계단 입력(점선)을 넣었을 때 요소마다 출력 모양 — 비례는 그대로, 적분은 계속 늘고, 미분은 순간만, 1차 지연은 천천히 따라간다',
    function () {
      var s = '', cells = [['비례', 'G(s) = K'], ['적분', 'G(s) = K / s'], ['미분', 'G(s) = Ks'], ['1차 지연', 'G(s) = K / (Ts + 1)']];
      cells.forEach(function (q, i) {
        var x0 = 16 + (i % 2) * 236, y0 = 24 + Math.floor(i / 2) * 124, ox = x0 + 10, oy = y0 + 96;
        s += t(x0, y0, q[0], { b: 1, size: 15, c: C.blue }) + t(x0 + 212, y0, q[1], { size: 13, c: C.sub, a: 'e' });
        s += axes(ox, oy, 204, 76, '', '');
        s += poly([[ox, oy], [ox + 30, oy], [ox + 30, oy - 40], [ox + 196, oy - 40]], { c: C.grayM, w: 2, dash: '5 4' });
        var c = C.blue, p;
        if (i === 0) p = [[ox, oy], [ox + 30, oy], [ox + 30, oy - 58], [ox + 196, oy - 58]];
        else if (i === 1) p = [[ox, oy], [ox + 30, oy], [ox + 196, oy - 66]];
        else if (i === 2) { p = [[ox, oy], [ox + 30, oy], [ox + 30, oy - 66], [ox + 34, oy - 30], [ox + 44, oy - 6], [ox + 60, oy], [ox + 196, oy]]; }
        else {
          p = [[ox, oy], [ox + 30, oy]];
          for (var k = 0; k <= 40; k++) { var u = k / 40; p.push([ox + 30 + 166 * u, oy - 58 * (1 - Math.exp(-4.2 * u))]); }
          s += line(ox + 70, oy, ox + 70, oy - 58 * (1 - Math.exp(-4.2 * 40 / 166)), { c: C.sub, w: 1, dash: '3 3' }) + t(ox + 70, oy + 12, 'T', { size: 13, b: 1, c: C.sub, a: 'm' });
        }
        s += poly(p, { c: c, w: 2.4 });
      });
      return F.svg(480, 270, s);
    });

  add('blockEq', ['블록선도와 등가변환'],
    '블록선도 등가변환 — 직렬은 곱, 병렬은 합, (음의) 되먹임은 G / (1 + GH)',
    function () {
      var s = '', eqx = 318;
      function blk(x, y, lab, w) { return dev(x, y - 15, w || 50, 30, lab, C.blue, C.blueL, { size: 14 }); }
      function eq(y, lab) { return T(300, y, '⇒', { size: 20, b: 1, c: C.sub }) + dev(eqx, y - 18, 150, 36, lab, C.orange, C.orangeL, { size: 15 }); }
      /* 직렬 */
      s += t(12, 20, '직렬', { b: 1, size: 14, c: C.sub }) + t(12, 46, 'X', { b: 1 }) + arrow(26, 46, 60, 46, { w: 1.6, head: 8 }) + blk(62, 46, 'G₁') + arrow(112, 46, 144, 46, { w: 1.6, head: 8 }) + blk(146, 46, 'G₂') + arrow(196, 46, 246, 46, { w: 1.6, head: 8 }) + t(252, 46, 'Y', { b: 1 });
      s += eq(46, 'G₁ · G₂');
      /* 병렬 */
      var y = 132;
      s += t(12, 86, '병렬', { b: 1, size: 14, c: C.sub }) + t(12, y, 'X', { b: 1 }) + line(26, y, 50, y, { c: C.ink, w: 1.6 }) + dot(50, y, 4);
      s += route([[50, y], [50, y - 24], [88, y - 24]], { w: 1.6, head: 8 }) + blk(90, y - 24, 'G₁') + route([[140, y - 24], [190, y - 24], [190, y - 14]], { w: 1.6, head: 8 });
      s += route([[50, y], [50, y + 24], [88, y + 24]], { w: 1.6, head: 8 }) + blk(90, y + 24, 'G₂') + route([[140, y + 24], [190, y + 24], [190, y + 14]], { w: 1.6, head: 8 });
      s += sumPt(190, y, { t: '+' }) + t(206, y + 22, '+', { size: 15, b: 1, a: 'm' }) + arrow(202, y, 246, y, { w: 1.6, head: 8 }) + t(252, y, 'Y', { b: 1 });
      s += eq(y, 'G₁ + G₂');
      /* 되먹임 */
      y = 232;
      s += t(12, 188, '되먹임', { b: 1, size: 14, c: C.sub }) + t(12, y, 'X', { b: 1 }) + arrow(26, y, 58, y, { w: 1.6, head: 8 }) + sumPt(70, y, { l: '+', b: '−' });
      s += arrow(82, y, 110, y, { w: 1.6, head: 8 }) + blk(112, y, 'G') + arrow(162, y, 246, y, { w: 1.6, head: 8 }) + t(252, y, 'Y', { b: 1 }) + dot(212, y, 4);
      s += route([[212, y], [212, y + 36], [164, y + 36]], { w: 1.6, head: 8, c: C.green }) + dev(112, y + 22, 50, 28, 'H', C.green, C.greenL, { size: 14 });
      s += route([[112, y + 36], [70, y + 36], [70, y + 14]], { w: 1.6, head: 8, c: C.green });
      s += eq(y, 'G / (1 + G·H)');
      return F.svg(480, 292, s);
    });

  add('plcParts', ['PLC의 정의와 특징'],
    'PLC 의 구성 — 입력부가 스위치·센서 신호를 받고, CPU 가 메모리의 프로그램대로 판단해, 출력부가 모터·램프를 움직인다',
    function () {
      var s = box(70, 64, 340, 104, { fill: C.grayL, c: C.ink, r: 8 });
      var sl = [['전원부', C.sub, '#fff'], ['CPU', C.purple, C.purpleL], ['입력부', C.blue, C.blueL], ['출력부', C.orange, C.orangeL], ['통신부', C.sub, '#fff']];
      sl.forEach(function (q, k) { s += box(80 + k * 66, 74, 60, 84, { fill: q[2], c: q[1], r: 4 }) + T(110 + k * 66, 116, q[0], { size: 14, b: 1, c: q[1], halo: false }); });
      s += S(176, 146, '메모리', { c: C.purple, halo: false });
      s += dev(96, 200, 86, 32, '누름버튼', C.blue, '#fff', { size: 13 }) + dev(196, 200, 70, 32, '센서', C.blue, '#fff', { size: 13 });
      s += route([[139, 200], [139, 184], [212, 184], [212, 160]], { c: C.blue, w: 1.8, head: 8 }) + line(231, 200, 231, 184, { c: C.blue, w: 1.8 });
      s += dev(290, 200, 66, 32, '모터', C.orange, '#fff', { size: 13 }) + dev(366, 200, 66, 32, '램프', C.orange, '#fff', { size: 13 });
      s += route([[278, 160], [278, 184], [323, 184], [323, 198]], { c: C.orange, w: 1.8, head: 8 }) + route([[323, 184], [399, 184], [399, 198]], { c: C.orange, w: 1.8, head: 8 });
      s += dev(340, 10, 126, 32, 'HMI · SCADA', C.ink, '#fff', { size: 13 }) + route([[344, 72], [344, 56], [403, 56], [403, 44]], { c: C.sub, w: 1.6, head: 8, both: 1 });
      s += S(80, 248, '입력', { b: 1, c: C.blue, a: 's' }) + S(466, 248, '출력', { b: 1, c: C.orange, a: 'e' });
      return F.svg(480, 262, s);
    });

  add('relayPlc', ['릴레이 제어 vs PLC 제어, 그리고 PLC의 구성', 'HMI에 붙는 기계장비'],
    '릴레이 제어는 배선을 바꿔야 동작이 바뀌고, PLC 는 프로그램만 고치면 바뀐다',
    function () {
      var s = T(118, 20, '릴레이 제어반', { b: 1 }) + T(362, 20, 'PLC 제어', { b: 1, c: C.blue });
      s += box(16, 34, 204, 150, { fill: C.grayL, c: C.ink, r: 6 });
      var rp = [[40, 52], [100, 52], [160, 52], [40, 128], [100, 128], [160, 128]];
      rp.forEach(function (p) { s += box(p[0], p[1], 40, 32, { fill: '#fff', c: C.ink, r: 3, w: 1.2 }) + circ(p[0] + 20, p[1] + 16, 6, { fill: 'none', c: C.sub, w: 1 }); });
      var wires = [[[60, 84], [120, 128]], [[80, 84], [180, 128]], [[120, 84], [60, 128]], [[180, 84], [100, 128]], [[140, 84], [200, 128]], [[40, 100], [200, 110]], [[60, 84], [180, 128]]];
      wires.forEach(function (w, k) { s += path('M' + w[0][0] + ',' + w[0][1] + ' C' + (w[0][0] + 30) + ',' + (w[0][1] + 30) + ' ' + (w[1][0] - 30) + ',' + (w[1][1] - 30) + ' ' + w[1][0] + ',' + w[1][1], { c: [C.red, C.blue, C.ink, C.orange][k % 4], w: 1.6 }); });
      s += S(118, 206, '배선을 바꿔야 동작이 바뀐다', { c: C.ink, b: 1 }) + S(118, 226, '접점이 닳아 수명이 짧다');
      s += line(240, 14, 240, 232, { c: C.edge, w: 1.4 });
      s += box(262, 70, 104, 76, { fill: C.blueL, c: C.blue, r: 6, label: 'PLC', lc: C.blue });
      s += box(392, 72, 72, 48, { fill: '#fff', c: C.ink, r: 4 }) + poly([[384, 126], [472, 126], [466, 136], [390, 136]], { close: 1, fill: C.grayM, c: C.ink, w: 1.2 });
      for (var k = 0; k < 3; k++) s += line(400, 84 + k * 11, 440 - k * 8, 84 + k * 11, { c: C.blue, w: 2 });
      s += arrow(390, 98, 368, 98, { c: C.blue, w: 1.8, head: 8 });
      s += t(362, 206, '프로그램', { size: 13, b: 1, c: C.blue, a: 'e', ans: true }) + t(364, 206, '만 고치면 바뀐다', { size: 13, b: 1, c: C.ink, a: 's' }) + S(362, 226, '무접점 — 고속 · 수명이 길다');
      return F.svg(480, 244, s);
    });

  /* 래더 기호 */
  function cA(x, y, c) { c = c || C.ink; return line(x - 22, y, x - 8, y, { c: c, w: 2 }) + line(x - 8, y - 12, x - 8, y + 12, { c: c, w: 2.4 }) + line(x + 8, y - 12, x + 8, y + 12, { c: c, w: 2.4 }) + line(x + 8, y, x + 22, y, { c: c, w: 2 }); }
  function cB(x, y, c) { return cA(x, y, c) + line(x - 12, y + 12, x + 12, y - 12, { c: c || C.ink, w: 2 }); }
  function coil(x, y, c) {
    c = c || C.ink;
    return line(x - 22, y, x - 10, y, { c: c, w: 2 }) + path('M' + (x - 5) + ',' + (y - 12) + ' A14,14 0 0 0 ' + (x - 5) + ',' + (y + 12), { c: c, w: 2.4 }) +
      path('M' + (x + 5) + ',' + (y - 12) + ' A14,14 0 0 1 ' + (x + 5) + ',' + (y + 12), { c: c, w: 2.4 }) + line(x + 10, y, x + 22, y, { c: c, w: 2 });
  }

  add('plcLang', ['PLC 언어 네 가지'],
    '같은 동작(X0 과 X1 이 둘 다 ON 이면 Y0 ON)을 네 가지 PLC 언어로',
    function () {
      var s = '', mono = "Consolas,'D2Coding',monospace";
      function cell(x, y, w, h, ttl, desc) { return box(x, y, w, h, { fill: '#fff', c: C.edge, r: 8 }) + t(x + 10, y + 16, ttl, { size: 14, b: 1, c: C.blue }) + t(x + 18 + ttl.length * 9, y + 16, '— ' + desc, { size: 14, b: 1, c: C.blue, ans: true }); }
      function code(x, y, s2) { return '<text x="' + x + '" y="' + y + '" font-size="15" font-family="' + mono + '" fill="' + C.ink + '">' + s2 + '</text>'; }
      s += cell(8, 8, 228, 118, 'LD', '래더') + t(110, 24, '가장 많이 씀', { size: 12, c: C.sub, a: 's' });
      s += line(22, 42, 22, 112, { c: C.ink, w: 3 }) + line(222, 42, 222, 112, { c: C.ink, w: 3 });
      s += line(22, 78, 44, 78, { c: C.ink, w: 2 }) + cA(66, 78) + line(88, 78, 102, 78, { c: C.ink, w: 2 }) + cA(124, 78) + line(146, 78, 164, 78, { c: C.ink, w: 2 }) + coil(186, 78) + line(208, 78, 222, 78, { c: C.ink, w: 2 });
      s += T(66, 58, 'X0', { size: 13, b: 1 }) + T(124, 58, 'X1', { size: 13, b: 1 }) + T(186, 58, 'Y0', { size: 13, b: 1, c: C.orange });
      s += cell(244, 8, 228, 118, 'IL', '명령어 리스트') + code(260, 56, 'LOAD X0') + code(260, 80, 'AND  X1') + code(260, 104, 'OUT  Y0');
      s += cell(8, 134, 228, 118, 'ST', '구조적 텍스트') + code(22, 190, 'Y0 := X0 AND X1;');
      s += cell(244, 134, 228, 118, 'SFC', '순차 기능도');
      s += dev(300, 156, 44, 26, '1', C.ink, C.grayL, { size: 13 }) + line(322, 182, 322, 214, { c: C.ink, w: 2 }) + line(308, 198, 336, 198, { c: C.ink, w: 3 }) + t(344, 198, 'X0 · X1', { size: 13, c: C.sub });
      s += dev(300, 214, 44, 26, '2', C.ink, C.grayL, { size: 13 }) + line(344, 227, 366, 227, { c: C.ink, w: 1.4 }) + dev(366, 214, 60, 26, 'Y0', C.orange, C.orangeL, { size: 13 });
      s += t(360, 170, '스텝', { size: 12, c: C.sub }) + t(410, 198, '전이', { size: 12, c: C.sub });
      return F.svg(480, 260, s);
    });

  add('ladderRule', ['프로그래밍 시 유의 사항과 작성 순서'],
    '래더 작성 규칙 — 신호는 왼쪽 → 오른쪽, 위 → 아래로 흐르고, 출력 코일은 줄의 오른쪽 끝에 둔다',
    function () {
      var s = line(40, 40, 40, 156, { c: C.ink, w: 3 }) + line(440, 40, 440, 156, { c: C.ink, w: 3 });
      function rung(y, parts) {
        var o = '', x = 40;
        parts.forEach(function (p) { o += line(x, y, p[1] - 22, y, { c: C.ink, w: 2 }) + (p[0] === 'A' ? cA(p[1], y) : p[0] === 'B' ? cB(p[1], y) : coil(p[1], y)) + T(p[1], y - 22, p[2], { size: 13, b: 1, c: p[0] === 'C' ? C.orange : C.ink }); x = p[1] + 22; });
        return o + line(x, y, 440, y, { c: C.ink, w: 2 });
      }
      s += rung(76, [['A', 110, 'X0'], ['B', 190, 'X1'], ['C', 400, 'Y0']]) + rung(132, [['A', 110, 'Y0'], ['A', 190, 'X2'], ['C', 400, 'Y1']]);
      s += arrow(90, 20, 380, 20, { c: C.blue, w: 2, head: 9 }) + t(236, 10, '왼쪽 → 오른쪽 · 위 → 아래', { size: 13, b: 1, c: C.blue, a: 'm' });
      s += arrow(20, 60, 20, 148, { c: C.blue, w: 2, head: 9 });
      s += callout(400, 90, 330, 104, '코일은 오른쪽 끝', { a: 'e', c: C.orange, tc: C.orange, b: 1 });
      /* 잘못된 예 */
      s += t(40, 184, '✕ 코일 뒤에 접점', { size: 14, b: 1, c: C.red });
      s += line(40, 212, 40, 236, { c: C.ink, w: 3 }) + line(440, 212, 440, 236, { c: C.ink, w: 3 }) + line(40, 224, 88, 224, { c: C.ink, w: 2 }) + cA(110, 224) + line(132, 224, 218, 224, { c: C.ink, w: 2 }) + coil(240, 224, C.red) + line(262, 224, 318, 224, { c: C.ink, w: 2 }) + cA(340, 224) + line(362, 224, 440, 224, { c: C.ink, w: 2 });
      s += line(222, 206, 258, 242, { c: C.red, w: 2.4 }) + line(258, 206, 222, 242, { c: C.red, w: 2.4 });
      return F.svg(480, 252, s);
    });

  add('contacts', ['PLC 기본 명령어 — 매회 나옵니다'],
    '접점 기호 — A접점은 평소 열려 있다가 ON 이면 통하고, B접점은 평소 닫혀 있다가 ON 이면 끊긴다. 동그란 기호는 출력 코일',
    function () {
      var s = cA(90, 56) + cB(240, 56) + coil(390, 56);
      var nm = [['A접점', '평소 열림 (NO)'], ['B접점', '평소 닫힘 (NC)'], ['출력 코일', '연산 결과를 출력']], xs = [90, 240, 390];
      for (var i = 0; i < 3; i++) s += T(xs[i], 100, nm[i][0], { b: 1, size: 17, c: C.blue, ans: true }) + T(xs[i], 124, nm[i][1], { size: 13, c: C.sub, ans: true });
      s += T(90, 22, '①', { size: 15, b: 1, c: C.sub }) + T(240, 22, '②', { size: 15, b: 1, c: C.sub }) + T(390, 22, '③', { size: 15, b: 1, c: C.sub });
      return F.svg(480, 146, s);
    });

  add('timer', ['PLC 기본 명령어 — 매회 나옵니다'],
    '타이머 — TON 은 입력이 켜지고 설정시간(PT) 뒤에 출력 ON, TOF 는 입력이 꺼지고 설정시간 뒤에 출력 OFF',
    function () {
      var s = '', x0 = 76, a = 130, b = 330, pt = 90;
      function sig(y, on, off) { return poly([[x0, y], [on, y], [on, y - 22], [off, y - 22], [off, y], [462, y]], { c: C.blue, w: 2.4 }); }
      s += t(12, 20, 'TON (ON 딜레이)', { b: 1, size: 15, c: C.blue });
      s += t(12, 58, 'IN', { size: 14, b: 1 }) + sig(64, a, b) + t(12, 104, 'Q', { size: 14, b: 1 }) + sig(110, a + pt, b);
      s += F.dim(a, 118, a + pt, 118, 'PT', { off: -14, size: 13, c: C.orange });
      s += t(12, 158, 'TOF (OFF 딜레이)', { b: 1, size: 15, c: C.blue });
      s += t(12, 196, 'IN', { size: 14, b: 1 }) + sig(202, a, b) + t(12, 242, 'Q', { size: 14, b: 1 }) + sig(248, a, b + pt);
      s += F.dim(b, 256, b + pt, 256, 'PT', { off: -14, size: 13, c: C.orange });
      [a, b].forEach(function (x) { s += line(x, 30, x, 270, { c: C.grayM, w: 1, dash: '3 4' }); });
      return F.svg(480, 290, s);
    });

  /* ═══════════ CH09 HMI 프로그램 개발 ═══════════ */

  function pcIcon(x, y, c, lab) {
    c = c || C.ink;
    return box(x, y, 52, 36, { fill: '#fff', c: c, r: 3 }) + box(x + 18, y + 36, 16, 6, { fill: C.grayM, c: c, r: 0, w: 1 }) + box(x + 10, y + 42, 32, 4, { fill: C.grayM, c: c, r: 1, w: 1 }) +
      (lab ? T(x + 26, y + 18, lab, { size: 12, b: 1, c: c, halo: false }) : '');
  }

  add('hmiSys', ['HMI 시스템의 구성 방식'],
    'HMI 구성 방식 — 소규모는 한 대에 다 넣고(단독), 크면 나누고(분산), 신뢰성이 중요하면 두 벌로(이중화)',
    function () {
      var s = '';
      s += T(80, 20, '단독', { b: 1 }) + S(80, 40, '소규모 · 한 대에 다');
      s += box(24, 60, 112, 90, { fill: C.blueL, c: C.blue, r: 8 }) + S(80, 78, 'HMI', { b: 1, c: C.blue, halo: false }) + S(80, 100, '수집 · 저장', { c: C.ink, halo: false }) + S(80, 120, 'DB', { c: C.ink, halo: false });
      s += line(80, 150, 80, 180, { c: C.sub, w: 2 }) + dev(46, 180, 68, 30, 'PLC', C.ink, C.grayL, { size: 13 });
      s += line(160, 14, 160, 222, { c: C.edge, w: 1.4 });
      s += T(240, 20, '분산', { b: 1 }) + S(240, 40, '클라이언트 / 서버');
      s += pcIcon(172, 60, C.blue) + pcIcon(250, 60, C.blue) + line(170, 128, 312, 128, { c: C.sub, w: 3 }) + line(198, 106, 198, 128, { c: C.sub, w: 1.6 }) + line(276, 106, 276, 128, { c: C.sub, w: 1.6 });
      s += dev(172, 146, 64, 30, 'I/O 서버', C.ink, C.grayL, { size: 12 }) + dev(246, 146, 64, 30, '파일 서버', C.ink, C.grayL, { size: 12 }) + line(204, 128, 204, 146, { c: C.sub, w: 1.6 }) + line(278, 128, 278, 146, { c: C.sub, w: 1.6 });
      s += S(240, 200, '일부가 서도 나머지는 돎', { c: C.ink });
      s += line(320, 14, 320, 222, { c: C.edge, w: 1.4 });
      s += T(400, 20, '이중화', { b: 1 }) + S(400, 40, '높은 신뢰성');
      s += dev(334, 64, 60, 40, '주 서버', C.green, C.greenL, { size: 12 }) + dev(406, 64, 60, 40, '대기 서버', C.sub, '#fff', { size: 12 });
      s += arrow(394, 84, 406, 84, { c: C.green, w: 1.6, head: 7, both: 1 }) + S(400, 122, '동기화', { c: C.green, b: 1 });
      s += S(400, 150, '주 서버가 고장 나면', { c: C.ink }) + S(400, 170, '대기 서버로 자동 절체', { c: C.ink, b: 1 });
      return F.svg(480, 230, s);
    });

  add('hmiChain', ['HMI의 제어 구성'],
    'HMI 는 PLC 내부 메모리를 읽어(Read) 상태를 띄우고, 써서(Write) 장비를 조작한다 — HMI PC → PLC → 기계장비',
    function () {
      var s = pcIcon(20, 60, C.blue, 'HMI') + T(46, 134, 'HMI PC', { b: 1, c: C.blue, size: 14 });
      s += box(170, 44, 120, 100, { fill: C.grayL, c: C.ink, r: 8 }) + T(230, 62, 'PLC 메모리', { size: 14, b: 1, halo: false });
      var bits = '1 0 1 1 0 0 1 0'.split(' ');
      for (var k = 0; k < 8; k++) s += box(182 + (k % 4) * 24, 78 + Math.floor(k / 4) * 26, 22, 22, { fill: bits[k] === '1' ? C.greenL : '#fff', c: C.sub, r: 2, w: 1, label: bits[k], size: 12, b: 0 });
      s += arrow(168, 76, 82, 76, { c: C.blue, w: 2, head: 9 }) + t(124, 64, 'Read', { size: 13, b: 1, c: C.blue, a: 'm' });
      s += arrow(82, 104, 168, 104, { c: C.orange, w: 2, head: 9 }) + t(124, 122, 'Write', { size: 13, b: 1, c: C.orange, a: 'm' });
      s += arrow(290, 94, 330, 94, { w: 2, head: 9 });
      ['모터', '센서', '엔코더', '로드셀'].forEach(function (n, i) { s += dev(334 + (i % 2) * 68, 50 + Math.floor(i / 2) * 50, 62, 36, n, C.ink, '#fff', { size: 13 }); });
      s += T(400, 160, '기계장비', { size: 14, b: 1 });
      s += S(240, 196, '① 상태화면 표시 · ② 조작 및 설정 · ③ 데이터베이스', { c: C.ink, b: 1 });
      return F.svg(480, 214, s);
    });

  add('hmiScreen', ['HMI 화면의 구성'],
    'HMI 화면(모형) — 버튼 · 램프 · 계기 · 트렌드 그래프 · 알람 같은 그래픽 요소를 실물에 가깝게 배치한다',
    function () {
      var s = box(20, 16, 440, 238, { fill: '#1f2937', c: C.ink, r: 10 }) + box(20, 16, 440, 26, { fill: '#374151', c: C.ink, r: 10 }) + t(34, 29, '1라인 공정 모니터링', { size: 13, c: '#fff', halo: false });
      /* 탱크 + 배관 */
      s += box(40, 60, 60, 80, { fill: '#e5e7eb', c: '#9ca3af', r: 6 }) + box(42, 96, 56, 42, { fill: '#60a5fa', c: 'none', r: 4, w: 0 }) + line(100, 120, 150, 120, { c: '#9ca3af', w: 5 }) + circ(162, 120, 12, { fill: '#9ca3af', c: '#e5e7eb' });
      /* 램프 */
      s += circ(210, 70, 11, { fill: '#22c55e', c: '#bbf7d0', w: 2 }) + circ(244, 70, 11, { fill: '#4b5563', c: '#6b7280', w: 2 }) + t(210, 92, 'RUN', { size: 11, c: '#e5e7eb', a: 'm', halo: false }) + t(244, 92, 'STOP', { size: 11, c: '#e5e7eb', a: 'm', halo: false });
      /* 버튼 */
      s += box(196, 112, 60, 26, { fill: '#16a34a', c: '#bbf7d0', r: 5, label: '시작', lc: '#fff', size: 13 }) + box(196, 144, 60, 26, { fill: '#dc2626', c: '#fecaca', r: 5, label: '정지', lc: '#fff', size: 13 });
      /* 계기 */
      s += path('M286,120 A40,40 0 0 1 366,120', { c: '#e5e7eb', w: 8 }) + path('M286,120 A40,40 0 0 1 340,82', { c: '#f59e0b', w: 8 }) + line(326, 120, 344, 90, { c: '#fff', w: 2.4 }) + t(326, 138, '0.52 MPa', { size: 12, c: '#e5e7eb', a: 'm', halo: false });
      /* 트렌드 */
      s += box(384, 56, 64, 90, { fill: '#111827', c: '#4b5563', r: 3, w: 1 }) + poly([[388, 120], [398, 110], [408, 116], [418, 96], [428, 100], [438, 84], [446, 88]], { c: '#38bdf8', w: 2 });
      /* 알람 */
      s += box(36, 190, 408, 26, { fill: '#7f1d1d', c: '#ef4444', r: 4 }) + t(48, 203, '⚠ 10:42  2번 컨베이어 과부하', { size: 13, c: '#fff', halo: false });
      s += box(36, 222, 408, 22, { fill: '#374151', c: '#4b5563', r: 4 }) + t(48, 233, '10:15  탱크 수위 낮음 — 복구', { size: 12, c: '#d1d5db', halo: false });
      /* 이름표 */
      s += t(70, 276, '공정 화면', { size: 13, b: 1, c: C.blue, a: 'm' }) + line(70, 266, 70, 144, { c: C.blue, w: 1 });
      s += t(160, 276, '램프·버튼', { size: 13, b: 1, c: C.blue, a: 'm' }) + line(180, 266, 214, 172, { c: C.blue, w: 1 });
      s += t(270, 276, '계기', { size: 13, b: 1, c: C.blue, a: 'm' }) + line(280, 266, 310, 146, { c: C.blue, w: 1 });
      s += t(352, 276, '트렌드', { size: 13, b: 1, c: C.blue, a: 'm' }) + line(370, 266, 416, 150, { c: C.blue, w: 1 });
      s += t(432, 276, '알람', { size: 13, b: 1, c: C.red, a: 'm' }) + line(440, 266, 440, 218, { c: C.red, w: 1 });
      return F.svg(480, 290, s);
    });

  add('cross', ['케이블 점검과 노이즈 대책'],
    'RS-232C 는 TX·RX 를 엇갈려 잇고 SG 끼리 잇는다. 이더넷은 다른 장비끼리 다이렉트, 같은 장비끼리 크로스(1·2 ↔ 3·6)',
    function () {
      var s = t(12, 20, 'RS-232C', { b: 1, size: 15, c: C.blue });
      var pins = ['TX', 'RX', 'SG'];
      for (var i = 0; i < 3; i++) {
        var y = 44 + i * 30;
        s += box(40, y - 12, 56, 24, { fill: C.grayL, c: C.ink, r: 4, label: pins[i], size: 13 }) + box(384, y - 12, 56, 24, { fill: C.grayL, c: C.ink, r: 4, label: pins[i], size: 13 });
      }
      s += line(96, 44, 384, 74, { c: C.orange, w: 2.2 }) + line(96, 74, 384, 44, { c: C.orange, w: 2.2 }) + line(96, 104, 384, 104, { c: C.ink, w: 2.2 });
      s += S(68, 128, '기기 A', { b: 1 }) + S(412, 128, '기기 B', { b: 1 }) + S(240, 128, '보내는 선 ↔ 받는 선 엇갈림', { c: C.orange, b: 1 });
      s += line(12, 144, 468, 144, { c: C.edge, w: 1.4 });
      function eth(x0, cross, ttl, sub) {
        var o = T(x0 + 100, 164, ttl, { b: 1, size: 15, c: C.blue }) + S(x0 + 100, 184, sub, { c: C.ink });
        var pp = [1, 2, 3, 6], map = cross ? { 1: 3, 2: 6, 3: 1, 6: 2 } : { 1: 1, 2: 2, 3: 3, 6: 6 };
        pp.forEach(function (p, k) {
          var y = 204 + k * 22, k2 = pp.indexOf(map[p]), y2 = 204 + k2 * 22;
          o += box(x0 + 10, y - 9, 30, 18, { fill: C.grayL, c: C.ink, r: 3, label: String(p), size: 12, w: 1 }) + box(x0 + 160, y - 9, 30, 18, { fill: C.grayL, c: C.ink, r: 3, label: String(p), size: 12, w: 1 });
          o += line(x0 + 40, y, x0 + 160, y2, { c: cross && p !== map[p] ? C.orange : C.ink, w: 1.8 });
        });
        return o;
      }
      s += eth(20, false, '다이렉트', '다른 장비끼리 (PC–허브)') + eth(260, true, '크로스', '같은 장비끼리 (PC–PC)');
      return F.svg(480, 292, s);
    });

  /* ═══════════ CH10 전기·전자장치 조립 ═══════════ */

  function arcArrow(cx, cy, r, a0, a1, o) {   /* 각도(도) a0 → a1 로 도는 둥근 화살표 */
    var p = [], k = 24;
    for (var i = 0; i <= k; i++) { var a = (a0 + (a1 - a0) * i / k) * Math.PI / 180; p.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
    return F.route(p, o || {});
  }

  add('indexTable', ['조립 부품 — 인덱스 테이블·스테핑 모터·진공 발생기'],
    '인덱스 테이블은 정해진 각도씩 돌며 공정을 차례로 거치게 하고, 그 각도는 스테핑 모터가 펄스 수로 맞춘다',
    function () {
      var cx = 118, cy = 132, s = circ(cx, cy, 78, { fill: C.grayL, c: C.ink, w: 2 }) + circ(cx, cy, 10, { fill: '#fff', c: C.ink, w: 2 });
      for (var k = 0; k < 4; k++) {
        var a = k * Math.PI / 2 - Math.PI / 2, x = cx + 52 * Math.cos(a), y = cy + 52 * Math.sin(a);
        s += box(x - 13, y - 13, 26, 26, { fill: C.orangeL, c: C.orange, r: 3 });
        s += T(cx + 100 * Math.cos(a), cy + 100 * Math.sin(a) + (k === 0 ? 6 : 0), '공정 ' + (k + 1), { size: 13, b: 1 });
      }
      s += arcArrow(cx, cy, 90, -60, -20, { c: C.blue, w: 2.2, head: 9 }) + t(cx + 60, 30, '일정 각도씩', { size: 13, b: 1, c: C.blue, a: 's' });
      var p = [], x0 = 262;
      for (k = 0; k < 5; k++) { p.push([x0 + k * 18, 70], [x0 + k * 18, 50], [x0 + k * 18 + 8, 50], [x0 + k * 18 + 8, 70], [x0 + k * 18 + 18, 70]); }
      s += poly(p, { c: C.blue, w: 2 }) + t(262, 32, 'PLC 펄스', { size: 13, b: 1, c: C.blue });
      s += arrow(356, 60, 380, 60, { w: 1.6, head: 8 }) + box(384, 36, 80, 50, { fill: C.blueL, c: C.blue, r: 6, label: '스테핑', lc: C.blue, size: 14 });
      s += t(262, 118, '펄스 1개 = 정해진 각도', { size: 14, b: 1 });
      s += t(262, 146, 'full step  1.8°', { size: 14 }) + t(262, 170, '2분할  0.9°', { size: 14 }) + t(262, 194, '16분할  0.1125°', { size: 14 });
      s += t(262, 220, '(드라이버 DIP 스위치로 분할)', { size: 13, c: C.sub });
      return F.svg(480, 238, s);
    });

  add('ejector', ['조립 부품 — 인덱스 테이블·스테핑 모터·진공 발생기'],
    '진공 발생기(이젝터) — 압축 공기가 좁은 목을 빠르게 지나며 압력이 대기압보다 낮아지고, 그 부압으로 부품을 빨아 든다',
    function () {
      var s = path('M20,66 H150 L196,88 H244 L296,60 H460 V140 H296 L244,112 H196 L150,134 H20 Z', { fill: C.blueL, c: C.ink, w: 2 });
      s += arrow(30, 100, 130, 100, { c: C.green, w: 2.2, head: 9 }) + arrow(186, 100, 256, 100, { c: C.green, w: 3.2, head: 11 }) + arrow(320, 100, 450, 100, { c: C.green, w: 2.2, head: 9 });
      s += t(24, 50, '공급(압축 공기)', { size: 14, b: 1 }) + t(456, 50, '배기', { size: 14, b: 1, a: 'e' });
      s += box(212, 112, 16, 70, { fill: C.blueL, c: C.ink, r: 0, w: 2 }) + box(216, 110, 8, 6, { fill: C.blueL, c: 'none', r: 0, w: 0 });
      s += arrow(220, 176, 220, 124, { c: C.blue, w: 2, head: 8 }) + t(234, 150, '진공(부압)', { size: 14, b: 1, c: C.blue });
      s += path('M186,182 H254 L262,198 H178 Z', { fill: C.grayM, c: C.ink, w: 1.6 }) + box(170, 198, 100, 26, { fill: C.orangeL, c: C.orange, r: 3, label: '부품', lc: C.orange, size: 13 });
      s += T(220, 30, '좁은 목 — 빨라지고 압력↓', { size: 14, b: 1, c: C.red }) + line(220, 40, 220, 86, { c: C.red, w: 1, dash: '3 3' });
      s += t(300, 196, '포트 셋 — 공급 · 배기 · 진공', { size: 13, c: C.sub });
      return F.svg(480, 236, s);
    });

  add('meters', ['기능 검사 측정기 네 가지'],
    '측정기는 축으로 구분한다 — 오실로스코프(전압–시간), 스펙트럼 애널라이저(전력–주파수), 로직 애널라이저(H/L 여러 채널)',
    function () {
      var s = '', nm = ['오실로스코프', '스펙트럼 분석기', '로직 분석기'], sub = [['세로 전압', '가로 시간'], ['세로 전력·전압', '가로 주파수'], ['H / L 두 값', '16~64 채널']];
      for (var i = 0; i < 3; i++) {
        var x = 8 + i * 158, y = 36;
        s += T(x + 74, 20, nm[i], { size: 14, b: 1 });
        s += box(x, y, 148, 108, { fill: '#0f172a', c: C.ink, r: 6 });
        for (var g = 1; g < 4; g++) s += line(x + 4, y + g * 27, x + 144, y + g * 27, { c: '#334155', w: 1 }) + line(x + g * 37, y + 4, x + g * 37, y + 104, { c: '#334155', w: 1 });
        if (i === 0) s += poly(sinePts(x + 6, 136, y + 54, 34, 2.5, 0), { c: '#4ade80', w: 2.2 });
        else if (i === 1) { [[20, 30], [44, 80], [70, 44], [100, 62], [124, 20]].forEach(function (b) { s += line(x + b[0], y + 100, x + b[0], y + 100 - b[1], { c: '#fbbf24', w: 4 }); }); s += line(x + 6, y + 100, x + 142, y + 100, { c: '#fbbf24', w: 1.4 }); }
        else {
          for (var ch = 0; ch < 4; ch++) {
            var yy = y + 20 + ch * 24, p = [[x + 6, yy]], hi = false, xx = x + 6;
            [18, 30, 14, 26, 20, 28].forEach(function (w, k) { xx += w; if (xx > x + 142) xx = x + 142; p.push([xx, hi ? yy - 12 : yy]); hi = (k + ch) % 2 === 0; p.push([xx, hi ? yy - 12 : yy]); });
            s += poly(p, { c: '#38bdf8', w: 1.8 });
          }
        }
        s += S(x + 74, 164, sub[i][0], { c: C.ink, b: 1 }) + S(x + 74, 184, sub[i][1], { c: C.ink, b: 1 });
      }
      return F.svg(480, 202, s);
    });

  add('safety4', ['안전 검사 네 가지 항목', '안전성 검사 측정기', '인증 테스트 — 내전압·절연저항·누설전류·접지'],
    '안전 검사 네 가지 — 어디와 어디 사이를 재나(충전부 = 전기가 흐르는 곳, 외함 = 손이 닿는 금속)',
    function () {
      var s = '';
      function gnd(x, y) { return line(x, y, x, y + 8, { c: C.ink, w: 2 }) + line(x - 12, y + 8, x + 12, y + 8, { c: C.ink, w: 2 }) + line(x - 7, y + 13, x + 7, y + 13, { c: C.ink, w: 2 }) + line(x - 3, y + 18, x + 3, y + 18, { c: C.ink, w: 2 }); }
      function cell(i, ttl, sub, L, M, Rk) {
        var x = 8 + (i % 2) * 236, y = 8 + Math.floor(i / 2) * 128, o = box(x, y, 228, 120, { fill: '#fff', c: C.edge, r: 10 });
        o += t(x + 12, y + 18, ttl, { size: 15, b: 1, c: C.blue, ans: true }) + t(x + 12, y + 104, sub, { size: 13, c: C.sub, ans: true });
        o += L === '외함' ? dev(x + 12, y + 40, 62, 32, '외함', C.ink, C.grayM, { size: 13 }) : dev(x + 12, y + 40, 62, 32, '충전부', C.orange, C.orangeL, { size: 13 });
        o += line(x + 74, y + 56, x + 98, y + 56, { c: C.ink, w: 2 }) + circ(x + 114, y + 56, 16, { fill: C.blueL, c: C.blue, w: 1.8 }) + T(x + 114, y + 57, M, { size: 12, b: 1, c: C.blue, halo: false }) + line(x + 130, y + 56, x + 154, y + 56, { c: C.ink, w: 2 });
        if (Rk === 'gnd') o += gnd(x + 170, y + 56) + line(x + 154, y + 56, x + 170, y + 56, { c: C.ink, w: 2 }) + S(x + 196, y + 60, '접지', { a: 's', c: C.ink });
        else o += dev(x + 154, y + 40, 62, 32, '외함', C.ink, C.grayM, { size: 13 });
        return o;
      }
      s += cell(0, '① 내전압', '높은 전압을 견디나', '충전부', 'kV', '외함');
      s += cell(1, '② 절연 저항', '새는 길 없이 막혔나(MΩ)', '충전부', 'MΩ', '외함');
      s += cell(2, '③ 누설 전류', '몸을 거쳐 새는 전류 — 0.5mA', '외함', 'mA', 'gnd');
      s += cell(3, '④ 접지 연속성', '외함까지 접지가 이어졌나', '외함', 'Ω', 'gnd');
      return F.svg(480, 266, s);
    });

  /* ═══════════ CH11 센서 활용기술 ═══════════ */

  add('sensorSpec', ['센서의 성능 특성 여섯 가지'],
    '센서의 성능 — 감도는 입출력 직선의 기울기, 직선성은 곧은 선에 가까운 정도, 응답 속도는 새 값에 닿기까지의 시간',
    function () {
      var s = axes(40, 176, 180, 150, '입력', '출력');
      s += line(40, 176, 210, 50, { c: C.blue, w: 2.4 }) + path('M40,176 C100,150 150,90 210,62', { c: C.orange, w: 1.8, dash: '6 4' });
      s += poly([[110, 124], [150, 124], [150, 94]], { c: C.green, w: 1.6 }) + t(130, 138, 'Δ입력', { size: 13, c: C.green, a: 'm' }) + t(156, 110, 'Δ출력', { size: 13, c: C.green });
      s += t(40, 214, '감도 = 기울기(Δ출력 ÷ Δ입력)', { size: 13, b: 1, c: C.green }) + t(40, 234, '점선 — 곧은 선에서 벗어남(직선성↓)', { size: 13, c: C.orange, ans: true });
      s += axes(270, 176, 196, 150, '시간', '');
      s += poly([[270, 150], [300, 150], [300, 70], [456, 70]], { c: C.grayM, w: 2, dash: '5 4' });
      var p = [[270, 150], [300, 150]];
      for (var k = 0; k <= 30; k++) { var u = k / 30; p.push([300 + 150 * u, 150 - 80 * (1 - Math.exp(-4 * u))]); }
      s += poly(p, { c: C.blue, w: 2.4 }) + F.dim(300, 150, 380, 150, '응답 시간', { off: -16, size: 13, c: C.red });
      s += t(282, 214, '입력이 바뀐 뒤 출력이', { size: 13, c: C.ink }) + t(282, 234, '새 값에 닿기까지', { size: 13, c: C.ink });   /* 축 글자 「입력」과 겹쳐 10 내림 (12-08 검수) */
      return F.svg(480, 248, s);
    });

  add('outTypes', ['센서의 분류와 선정 기준'],
    '센서의 출력 형식 네 가지 — 아날로그(연속) · 디지털(0/1) · 주파수형(펄스 빠르기) · 2진형(ON/OFF 하나)',
    function () {
      var rows = [['아날로그', '조도 · NTC · 가변저항'], ['디지털', '앱솔루트 엔코더 · PIR'], ['주파수형', '인크리멘털 엔코더 · RPM'], ['2진형', '리미트 스위치 · 근접']], s = '';
      rows.forEach(function (r, i) {
        var y = 40 + i * 54;
        s += t(12, y, r[0], { b: 1, size: 15 }) + line(100, y + 16, 300, y + 16, { c: C.edge, w: 1 });
        var p;
        if (i === 0) p = sinePts(100, 200, y, 14, 1.3, 0.4);
        else if (i === 1) { p = []; var b = [0, 1, 1, 0, 1, 0, 0, 1, 1, 0]; b.forEach(function (v, k) { p.push([100 + k * 20, v ? y - 12 : y + 12], [120 + k * 20, v ? y - 12 : y + 12]); }); }
        else if (i === 2) { p = [[100, y + 12]]; var xx = 100, ws = [8, 8, 8, 8, 10, 14, 18, 22, 26]; ws.forEach(function (w) { p.push([xx, y - 12], [xx + w / 2, y - 12], [xx + w / 2, y + 12], [xx + w, y + 12]); xx += w; }); p.push([300, y + 12]); }
        else p = [[100, y + 12], [170, y + 12], [170, y - 12], [300, y - 12]];
        s += poly(p, { c: C.blue, w: 2.2 }) + t(314, y, r[1], { size: 13, c: C.sub });
      });
      return F.svg(480, 250, s);
    });

  add('sensorTree', ['센서의 분류와 선정 기준'],
    '센서 고르기 — 무엇을 알고 싶은지(검출 대상)부터 정하고, 환경과 닿아도 되는지를 따진다',
    function () {
      var s = dev(170, 10, 140, 34, '검출 대상', C.ink, '#fff', { size: 15 });
      s += line(240, 44, 240, 60, { c: C.sub, w: 2 }) + line(60, 60, 420, 60, { c: C.sub, w: 2 });
      var n = [['있나 없나', '근접 · 광', C.green, C.greenL], ['얼마나 뜨겁나', '열전대 · RTD', C.red, C.redL], ['얼마나 도나', '엔코더 · 리졸버', C.blue, C.blueL], ['얼마나 세나', '로드셀 · 압력', C.orange, C.orangeL]];
      n.forEach(function (q, k) {
        var cx = 60 + k * 120;
        s += line(cx, 60, cx, 74, { c: C.sub, w: 2 }) + dev(cx - 56, 74, 112, 34, q[0], q[2], q[3], { size: 14 }) + S(cx, 124, q[1], { c: C.ink });
      });
      s += box(12, 146, 456, 40, { fill: C.grayL, c: C.edge, r: 10 }) + T(240, 166, '고를 때 — 무엇을 · 어떤 환경에서 · 닿아도 되는지', { size: 14, b: 1, halo: false });
      return F.svg(480, 198, s);
    });

  add('sensorChain', ['센서의 구성요소와 스마트 센서'],
    '스마트 센서의 전기적 구성 — 센서 소자 → 신호 조절 → ADC → 마이크로프로세서 → 통신·메모리',
    function () {
      var st = [['센서 소자', '물리량', '→ 전기'], ['신호 조절', '증폭·필터', '브리지'], ['ADC', '아날로그', '→ 디지털'], ['MCU', '계산·보정', '판단'], ['통신', '유·무선', '메모리']], s = '';
      st.forEach(function (q, k) {
        var x = 8 + k * 94, sm = k >= 2;
        s += box(x, 64, 84, 90, { fill: sm ? C.blueL : C.grayL, c: sm ? C.blue : C.ink, r: 8 });
        s += T(x + 42, 86, q[0], { b: 1, size: 14, c: sm ? C.blue : C.ink, halo: false }) + S(x + 42, 112, q[1], { c: C.ink, halo: false }) + S(x + 42, 132, q[2], { c: C.ink, halo: false });
        if (k < 4) s += arrow(x + 85, 109, x + 93, 109, { w: 1.4, head: 6 });
      });
      s += poly([[8, 50], [8, 42], [184, 42], [184, 50]], { c: C.sub, w: 1.4 }) + T(96, 28, '센서가 원래 하던 일', { size: 13, c: C.sub, b: 1 });
      s += poly([[196, 50], [196, 42], [466, 42], [466, 50]], { c: C.blue, w: 1.4 }) + T(331, 28, '스마트 센서가 더한 것', { size: 13, c: C.blue, b: 1 });
      s += S(240, 180, '자가진단 · 교정 · 통신까지 센서 안에서', { c: C.ink, b: 1 });
      return F.svg(480, 198, s);
    });

  add('photo', ['광센서와 근접 센서'],
    '광전 센서는 빛이 가려지는 것으로, 유도형 근접 센서는 금속에 생기는 와전류로 물체를 닿지 않고 알아챈다',
    function () {
      var s = '';
      /* 투과형 */
      s += t(12, 22, '투과형', { b: 1, size: 15 });
      s += dev(12, 34, 52, 30, '투광', C.orange, C.orangeL, { size: 13 }) + line(64, 49, 140, 49, { c: C.red, w: 2, dash: '6 4' }) + box(142, 30, 30, 40, { fill: C.grayM, c: C.ink, r: 3 }) + line(172, 49, 230, 49, { c: C.grayM, w: 1.4, dash: '3 5' }) + dev(232, 34, 52, 30, '수광', C.blue, C.blueL, { size: 13 });
      s += t(300, 49, '물체가 빛을 가림', { size: 13, c: C.ink });
      /* 반사형(미러) */
      s += t(12, 102, '반사형(미러)', { b: 1, size: 15 });
      s += box(12, 114, 64, 44, { fill: C.grayL, c: C.ink, r: 4 }) + S(44, 128, '투광', { c: C.orange, b: 1, halo: false }) + S(44, 146, '수광', { c: C.blue, b: 1, halo: false });
      s += line(76, 126, 250, 126, { c: C.red, w: 2, dash: '6 4' }) + line(250, 146, 76, 146, { c: C.red, w: 2, dash: '6 4' }) + box(250, 112, 10, 48, { fill: C.blueL, c: C.blue, r: 1 }) + t(266, 136, '미러', { size: 13, b: 1, c: C.blue });
      s += t(300, 158, '한 몸 + 미러', { size: 13, c: C.ink });
      /* 유도형 근접 */
      s += t(12, 188, '유도형 근접', { b: 1, size: 15 });
      s += box(12, 204, 96, 44, { fill: C.grayL, c: C.ink, r: 4 }) + box(108, 208, 10, 36, { fill: C.orangeL, c: C.orange, r: 2 }) + S(60, 226, '코일·발진', { c: C.ink, halo: false });
      for (var k = 0; k < 3; k++) s += path('M118,' + (212 + k * 4) + ' C' + (150 + k * 12) + ',' + (200 - k * 8) + ' ' + (150 + k * 12) + ',' + (252 + k * 8) + ' 118,' + (240 - k * 4), { c: C.orange, w: 1.2, dash: '3 3' });
      s += box(176, 200, 26, 52, { fill: C.grayM, c: C.ink, r: 2 }) + ell(189, 226, 7, 14, { c: C.red, w: 1.6 }) + t(210, 214, '금속', { size: 13, b: 1 });
      s += t(210, 236, '와전류', { size: 13, b: 1, c: C.red, ans: true });
      s += t(300, 226, '금속만 · 가깝게', { size: 13, c: C.ink }) + t(300, 246, '(정전용량형은 비금속도)', { size: 13, c: C.sub, ans: true });
      return F.svg(480, 264, s);
    });

  add('thermo', ['온도 센서와 압력 센서'],
    '열전대 — 다른 두 금속을 이은 접점에 온도차가 생기면 전압(열기전력)이 나온다. 아래는 온도 센서별 쓰는 범위',
    function () {
      var s = '';
      s += path('M40,96 C28,80 44,72 38,58 C52,66 60,80 52,96 Z', { fill: C.orangeL, c: C.orange, w: 1.4 });
      s += dot(58, 80, 6, C.ink) + T(58, 116, '측온 접점', { size: 13, b: 1 });
      s += poly([[58, 80], [110, 56], [250, 56]], { c: C.blue, w: 3 }) + poly([[58, 80], [110, 104], [250, 104]], { c: C.orange, w: 3 });
      s += t(140, 44, '금속 A', { size: 13, b: 1, c: C.blue }) + t(140, 118, '금속 B', { size: 13, b: 1, c: C.orange });
      s += box(250, 44, 44, 72, { fill: C.grayL, c: C.ink, r: 4 }) + T(272, 132, '기준접점', { size: 13, b: 1 }) + S(272, 150, '온도 보상');
      s += line(294, 56, 360, 56, { c: C.ink, w: 2 }) + line(294, 104, 360, 104, { c: C.ink, w: 2 }) + line(360, 56, 360, 64, { c: C.ink, w: 2 }) + line(360, 104, 360, 96, { c: C.ink, w: 2 });
      s += circ(360, 80, 16, { fill: '#fff', c: C.ink, w: 2, label: 'mV', size: 12 });
      s += t(388, 70, '온도차', { size: 13, b: 1 }) + t(388, 90, '→ 전압', { size: 13, b: 1 }) + t(388, 110, '(제벡효과)', { size: 13, c: C.red, b: 1, ans: true });
      function X(v) { return 150 + (v + 200) * 0.14; }
      var rg = [['열전대', -200, 1800], ['RTD(백금)', -200, 600], ['서미스터 NTC', -50, 300], ['적외선', -50, 2000], ['반도체 IC', -55, 150]];
      s += line(X(0), 176, X(0), 290, { c: C.grayM, w: 1, dash: '3 3' }) + line(X(1000), 176, X(1000), 290, { c: C.grayM, w: 1, dash: '3 3' });
      s += T(X(0), 300, '0℃', { size: 13, c: C.sub }) + T(X(1000), 300, '1000℃', { size: 13, c: C.sub }) + T(X(2000) - 8, 300, '2000℃', { size: 13, c: C.sub });
      rg.forEach(function (r, i) {
        var y = 184 + i * 21;
        s += t(16, y, r[0], { size: 13 }) + box(X(r[1]), y - 7, X(r[2]) - X(r[1]), 14, { fill: i === 0 ? C.orange : C.blueL, c: i === 0 ? C.orange : C.blue, r: 3, w: 1 });
        if (i === 3) s += t(X(r[2]) + 2, y, '+', { size: 13, b: 1, c: C.blue });
      });
      return F.svg(480, 312, s);
    });

  add('hall', ['자기 센서와 모션 센서'],
    '홀 효과 — 전류가 흐르는 판에 수직으로 자기장을 걸면 옆 두 모서리 사이에 홀 전압이 생긴다',
    function () {
      var s = poly([[110, 100], [330, 100], [380, 160], [160, 160]], { close: 1, fill: C.grayL, c: C.ink, w: 2 });
      [180, 240, 300].forEach(function (x) { s += arrow(x, 24, x, 92, { c: C.blue, w: 2, head: 9 }) + line(x, 168, x, 196, { c: C.blue, w: 1.4, dash: '4 4' }); });
      s += t(318, 30, '자기장 B (수직)', { size: 14, b: 1, c: C.blue });
      s += arrow(40, 130, 150, 130, { c: C.orange, w: 3, head: 11 }) + line(356, 130, 410, 130, { c: C.orange, w: 3 }) + t(40, 112, '전류 I', { size: 14, b: 1, c: C.orange });
      s += t(222, 94, '+', { size: 18, b: 1, c: C.red, a: 'm' }) + t(262, 174, '−', { size: 20, b: 1, c: C.red, a: 'm' });
      s += route([[330, 100], [420, 100], [420, 176]], { c: C.red, w: 1.6, head: 0 }) + line(380, 160, 400, 190, { c: C.red, w: 1.6 });
      s += circ(420, 196, 14, { fill: '#fff', c: C.red, w: 2, label: 'V', size: 14, lc: C.red }) + line(400, 190, 406, 196, { c: C.red, w: 1.6 });
      s += t(456, 222, '홀 전압', { size: 14, b: 1, c: C.red, a: 'e', ans: true });
      s += S(200, 222, '쓰는 곳 — ABS · 모터 회전 검출 · 전류 센서', { c: C.ink });
      return F.svg(480, 240, s);
    });

  /* ═══════════ CH12 모터 제어 ═══════════ */

  add('slip', ['교류 전동기 — 유도와 동기'],
    '유도 전동기의 회전자는 회전 자기장(Ns)보다 조금 늦게 돈다(슬립). 동기 전동기는 똑같이 돈다(슬립 0)',
    function () {
      var s = '';
      [[118, '유도 전동기', 'N 이 Ns 보다 조금 늦음', '슬립 > 0', 60], [362, '동기 전동기', 'N 과 Ns 가 같음', '슬립 = 0', 120]].forEach(function (q, i) {
        var cx = q[0], cy = 118;
        s += T(cx, 20, q[1], { b: 1, size: 16 });
        s += circ(cx, cy, 70, { fill: C.grayL, c: C.ink, w: 2 }) + circ(cx, cy, 44, { fill: '#fff', c: C.ink, w: 1.6 }) + circ(cx, cy, 6, { fill: C.ink, c: C.ink });
        s += arcArrow(cx, cy, 58, -170, -50, { c: C.blue, w: 3, head: 10 }) + t(cx + 36, cy - 64, 'Ns', { size: 14, b: 1, c: C.blue });
        s += arcArrow(cx, cy, 30, -170, -170 + q[4], { c: C.orange, w: 3, head: 9 }) + T(cx, cy + 20, 'N', { size: 14, b: 1, c: C.orange });
        s += S(cx, 212, q[2], { c: C.ink }) + T(cx, 234, q[3], { size: 15, b: 1, c: i ? C.green : C.red });
      });
      s += S(240, 262, '파랑 = 고정자가 만드는 회전 자기장 · 주황 = 회전자', { c: C.sub });
      return F.svg(480, 276, s);
    });

  add('dcMotor', ['직류 전동기'],
    '직류 전동기 — 계자(고정자)가 자계를 만들고, 브러시·정류자로 들어온 전류가 전기자 코일에 힘을 내며, 정류자가 전류 방향을 바꿔 계속 돌게 한다',
    function () {
      var s = box(20, 50, 70, 130, { fill: C.redL, c: C.red, r: 6, label: 'N', lc: C.red, size: 22 }) + box(390, 50, 70, 130, { fill: C.blueL, c: C.blue, r: 6, label: 'S', lc: C.blue, size: 22 });
      s += T(240, 24, '계자(고정자) — 자계를 만든다', { size: 14, b: 1 });
      s += poly([[150, 70], [330, 70], [330, 160], [262, 160]], { c: C.orange, w: 4 }) + poly([[218, 160], [150, 160], [150, 70]], { c: C.orange, w: 4 });
      s += line(262, 160, 262, 196, { c: C.orange, w: 3 }) + line(218, 160, 218, 196, { c: C.orange, w: 3 });
      s += path('M214,196 A28,28 0 0 0 214,248', { c: C.ink, w: 7 }) + path('M266,196 A28,28 0 0 1 266,248', { c: C.ink, w: 7 });
      s += box(170, 212, 28, 20, { fill: C.grayM, c: C.ink, r: 2 }) + box(282, 212, 28, 20, { fill: C.grayM, c: C.ink, r: 2 });
      s += line(170, 222, 130, 222, { c: C.ink, w: 2 }) + line(310, 222, 350, 222, { c: C.ink, w: 2 }) + t(122, 222, '+', { size: 18, b: 1, c: C.red, a: 'e' }) + t(358, 222, '−', { size: 20, b: 1, c: C.blue, a: 's' });
      s += arrow(150, 118, 150, 88, { c: C.green, w: 2.4, head: 9 }) + arrow(330, 104, 330, 134, { c: C.green, w: 2.4, head: 9 }) + t(124, 102, '힘', { size: 13, b: 1, c: C.green, a: 'e' });
      s += callout(300, 70, 330, 40, '전기자 코일(회전자)', { a: 's', size: 13 });
      s += callout(240, 244, 240, 270, '정류자 — 전류 방향을 바꾼다', { a: 'm', size: 13 }) + callout(176, 230, 100, 254, '브러시', { a: 'e', size: 13 });
      return F.svg(480, 284, s);
    });

  add('servoStep', ['서보모터와 스테핑 모터'],
    '서보모터는 엔코더로 실제 위치를 재어 되먹이고(정밀), 스테핑 모터는 펄스 수만큼 정해진 각도씩 돈다(되먹임 없음)',
    function () {
      var s = t(12, 20, '서보모터', { b: 1, size: 16, c: C.blue });
      s += t(12, 62, '지령', { size: 14 }) + arrow(48, 62, 88, 62, { w: 1.8, head: 8 }) + dev(90, 42, 96, 40, '드라이버', C.ink, C.grayL, { size: 14 });
      s += arrow(186, 62, 216, 62, { w: 1.8, head: 8 }) + dev(218, 42, 96, 40, '서보모터', C.blue, C.blueL, { size: 14 }) + circ(330, 62, 12, { fill: C.greenL, c: C.green, w: 1.6 });
      s += route([[330, 74], [330, 104], [138, 104], [138, 84]], { c: C.green, w: 1.8, head: 8, dash: '5 4' }) + t(346, 96, '엔코더로 재어 되먹임', { size: 13, b: 1, c: C.green });
      s += line(20, 128, 460, 128, { c: C.edge, w: 1.4 });
      s += t(12, 150, '스테핑 모터', { b: 1, size: 16, c: C.orange });
      var p = [], x = 20;
      for (var k = 0; k < 4; k++) { p.push([x, 200], [x, 180], [x + 8, 180], [x + 8, 200], [x + 16, 200]); x += 16; }
      s += poly(p, { c: C.orange, w: 2 }) + S(52, 220, '펄스 4개');
      s += arrow(86, 192, 104, 192, { w: 1.8, head: 8 }) + dev(106, 172, 96, 40, '드라이버', C.ink, C.grayL, { size: 14 }) + arrow(202, 192, 232, 192, { w: 1.8, head: 8 });
      s += circ(270, 192, 34, { fill: C.orangeL, c: C.orange, w: 2 });
      for (k = 0; k < 4; k++) { var a = (-90 + k * 22) * Math.PI / 180; s += line(270, 192, 270 + 30 * Math.cos(a), 192 + 30 * Math.sin(a), { c: k === 3 ? C.orange : C.grayM, w: k === 3 ? 3 : 1.4 }); }
      s += t(318, 180, '펄스 1개 = 정해진 각도', { size: 13, b: 1, c: C.orange, ans: true }) + t(318, 202, '되먹임 없음 — 싸다', { size: 13, c: C.ink }) + t(318, 222, '실제로 간 거리는 모름', { size: 13, c: C.sub });
      return F.svg(480, 240, s);
    });

  add('trip', ['배선용 차단기(MCCB)', '보호기 — 열동형 계전기와 EOCR'],
    '차단기·보호기의 동작 특성 — 과전류는 클수록 빨리 끊고(반한시, 열동 요소), 단락 같은 대전류는 바로 끊는다(순시, 전자 요소)',
    function () {
      var s = axes(56, 204, 404, 180, '', '차단까지 시간') + t(460, 240, '전류 → (클수록 오른쪽)', { size: 13, c: C.sub, a: 'e' });
      var p = [];
      for (var k = 0; k <= 30; k++) { var u = k / 30, x = 90 + 220 * u; p.push([x, 40 + 140 * (1 - 1 / (1 + 6 * u)) ]); }
      s += poly(p, { c: C.orange, w: 3 }) + line(310, p[30][1], 310, 190, { c: C.red, w: 3 }) + line(310, 190, 450, 190, { c: C.red, w: 3 });
      s += t(118, 72, '반한시 — 클수록 빨리', { size: 14, b: 1, c: C.orange }) + t(118, 92, '열동 요소(바이메탈)', { size: 13, c: C.sub });
      s += t(320, 150, '순시 — 바로 차단', { size: 14, b: 1, c: C.red }) + t(320, 170, '전자 요소', { size: 13, c: C.sub });
      s += T(180, 222, '과전류(과부하)', { size: 13, b: 1, c: C.orange }) + T(380, 222, '대전류(단락)', { size: 13, b: 1, c: C.red });
      return F.svg(480, 254, s);
    });

  add('inverter', ['전자 접촉기와 인버터', '속도 제어와 인버터 제어'],
    '인버터 — 교류를 정류해 직류로 만들고(평활로 고르게), 스위칭 소자로 원하는 주파수·전압의 교류를 다시 만들어 모터 속도를 바꾼다',
    function () {
      var st = [['정류', 'AC → DC'], ['평활', '콘덴서'], ['인버팅', 'IGBT·MOSFET']], s = '';
      s += T(40, 40, '교류 전원', { size: 13, b: 1 }) + poly(sinePts(12, 56, 76, 14, 2, 0), { c: C.blue, w: 2 });
      st.forEach(function (q, k) {
        var x = 84 + k * 110;
        s += arrow(x - 14, 76, x - 2, 76, { w: 1.6, head: 7 }) + box(x, 52, 92, 48, { fill: k === 2 ? C.orangeL : C.grayL, c: k === 2 ? C.orange : C.ink, r: 8 });
        s += T(x + 46, 70, q[0], { size: 15, b: 1, halo: false, c: k === 2 ? C.orange : C.ink }) + S(x + 46, 90, q[1], { halo: false, c: C.ink });
      });
      s += arrow(406, 76, 420, 76, { w: 1.6, head: 7 }) + circ(446, 76, 20, { fill: C.blueL, c: C.blue, w: 2, label: 'M', lc: C.blue });
      /* 파형 */
      var y = 150, pr = [];
      for (var k = 0; k <= 40; k++) { var u = k / 40; pr.push([98 + 64 * u, y - 16 * Math.abs(Math.sin(2 * Math.PI * u * 1.5))]); }
      s += poly(pr, { c: C.blue, w: 2 }) + line(208, y - 12, 272, y - 12, { c: C.blue, w: 2 });
      var pw = [], xx = 318;
      [4, 7, 9, 7, 4, 4, 7, 9, 7, 4].forEach(function (w, k) { var hi = k < 5; pw.push([xx, y], [xx, hi ? y - 16 : y + 16], [xx + w, hi ? y - 16 : y + 16], [xx + w, y]); xx += w + 2; });
      s += poly(pw, { c: C.grayM, w: 1.4 }) + poly(sinePts(318, 72, y, 16, 1, 0), { c: C.orange, w: 2.2 });
      s += S(130, 180, '울퉁불퉁한 직류') + S(240, 180, '고른 직류') + S(354, 180, '원하는 주파수');
      s += box(302, 200, 104, 30, { fill: '#fff', c: C.sub, r: 6, label: '제어 (MCU·DSP)', size: 12, lc: C.ink, dash: '4 3' }) + line(354, 200, 354, 190, { c: C.sub, w: 1.2, dash: '3 3' });
      s += t(12, 216, 'VVVF — 주파수와 전압을', { size: 13, b: 1, c: C.blue }) + t(12, 236, '함께 바꿔 속도를 맞춘다', { size: 13, b: 1, c: C.blue });
      return F.svg(480, 250, s);
    });

  add('startCur', ['직접 기동과 저전압 기동'],
    '기동 전류 — 직접 기동은 정격의 5~7배가 한꺼번에 흐르고, Y−Δ 기동은 그 약 1/3 로 줄인다(곡선 모양은 개념)',
    function () {
      var x0 = 50, y0 = 206, s = axes(x0, y0, 410, 180, '시간', '전류');
      var rated = y0 - 24;
      s += line(x0, rated, x0 + 400, rated, { c: C.sub, w: 1.2, dash: '5 4' }) + t(x0 + 404, rated - 10, '정격', { size: 13, c: C.sub, a: 'e' });
      var d = [[x0, y0], [x0 + 20, y0]];
      for (var k = 0; k <= 30; k++) { var u = k / 30; d.push([x0 + 22 + 150 * u, rated - 124 * Math.exp(-3.2 * u) + (u < 0.02 ? 0 : 0)]); }
      d.push([x0 + 400, rated]);
      s += poly(d, { c: C.red, w: 2.6 });
      var y = [[x0, y0], [x0 + 20, y0]];
      for (k = 0; k <= 20; k++) { u = k / 20; y.push([x0 + 22 + 110 * u, rated - 42 * Math.exp(-2.5 * u)]); }
      y.push([x0 + 150, rated - 6], [x0 + 154, rated - 30]);
      for (k = 0; k <= 10; k++) { u = k / 10; y.push([x0 + 154 + 60 * u, rated - 30 * Math.exp(-3 * u)]); }
      y.push([x0 + 400, rated]);
      s += poly(y, { c: C.blue, w: 2.4 });
      s += t(x0 + 44, 44, '직접 기동 — 정격의 5~7배', { size: 14, b: 1, c: C.red, ans: true });
      s += t(x0 + 150, 118, 'Y−Δ 기동 — 약 1/3', { size: 14, b: 1, c: C.blue }) + callout(x0 + 158, rated - 28, x0 + 214, 150, 'Δ 로 바꿀 때', { a: 's', size: 13 });
      return F.svg(480, 226, s);
    });

  /* ═══════════ CH13 공기압 제어 ═══════════ */

  add('pneuSys', ['공압의 개념과 장단점', '공압 장치의 구성과 공기 압축기', '공기 탱크와 공기 청정화 기기'],
    '공압 장치의 흐름 — 동력원 → 공기압 발생부 → 청정 정화부 → 제어부 → 작동부',
    function () {
      var r1 = [['전동기', 0], ['압축기', 1], ['애프터 쿨러', 1], ['공기 탱크', 1]], r2 = [['드라이어', 2], ['조정 유닛', 2], ['방향 제어 밸브', 3], ['실린더', 4]];
      var cc = [[C.sub, '#fff'], [C.blue, C.blueL], [C.green, C.greenL], [C.orange, C.orangeL], [C.sub, '#fff']], s = '';
      function row(r, y) {
        var o = '';
        r.forEach(function (q, k) {
          var x = 8 + k * 118;
          o += dev(x, y, 104, 40, q[0], cc[q[1]][0], cc[q[1]][1], { size: 13 });
          if (k < 3) o += arrow(x + 105, y + 20, x + 117, y + 20, { w: 1.6, head: 7 });
        });
        return o;
      }
      s += row(r1, 36) + row(r2, 150);
      s += route([[418, 76], [418, 110], [60, 110], [60, 148]], { w: 1.6, head: 8, c: C.sub });
      s += S(60, 24, '동력원', { b: 1 }) + poly([[124, 28], [124, 22], [472, 22], [472, 28]], { c: C.blue, w: 1.4 }) + T(298, 14, '공기압 발생부', { size: 13, b: 1, c: C.blue, halo: true });
      s += poly([[8, 198], [8, 204], [224, 204], [224, 198]], { c: C.green, w: 1.4 }) + T(116, 218, '청정 정화부', { size: 13, b: 1, c: C.green });
      s += S(296, 218, '제어부', { b: 1, c: C.orange }) + S(414, 218, '작동부', { b: 1 });
      s += S(177, 132, 'F·R·L (여과기 · 조정기 · 윤활기)', { c: C.green, b: 1 });
      s += S(240, 246, '애프터 쿨러 · 탱크가 식히며 물을 빼고, 드라이어가 남은 수분까지 뺀다', { c: C.ink });
      return F.svg(480, 262, s);
    });

  add('pressure', ['공기의 물리적 성질과 압력'],
    '압력의 기준 — 절대 압력은 완전 진공을 0 으로, 게이지 압력은 대기압을 0 으로 잰다. 절대 압력 = 대기압 + 게이지압',
    function () {
      var s = line(40, 206, 300, 206, { c: C.ink, w: 2 }) + t(306, 206, '완전 진공 (0)', { size: 14, b: 1 });
      s += line(40, 136, 300, 136, { c: C.blue, w: 2, dash: '8 5' }) + t(306, 136, '대기압', { size: 14, b: 1, c: C.blue });
      s += line(40, 50, 300, 50, { c: C.sub, w: 1.2, dash: '3 4' }) + dot(260, 50, 6, C.red) + t(306, 50, '잰 압력', { size: 14, b: 1, c: C.red });
      s += arrow(80, 206, 80, 54, { c: C.orange, w: 3, head: 10 }) + alt(90, 96, '절대 압력', '㉯', { size: 15, b: 1, c: C.orange });
      s += arrow(200, 136, 200, 54, { c: C.green, w: 3, head: 10 }) + alt(210, 92, '게이지 압력', '㉮', { size: 15, b: 1, c: C.green });
      s += arrow(150, 136, 150, 176, { c: C.purple, w: 2, head: 8 }) + t(160, 166, '진공 압력', { size: 13, b: 1, c: C.purple });
      s += box(24, 226, 432, 30, { fill: '#fff', c: C.ink, r: 8 }) + T(240, 241, '절대 압력 = 대기압 + 게이지압', { size: 15, b: 1, halo: false, ans: true });
      s += S(240, 272, '게이지가 1bar 면 절대 압력은 약 2bar · 1bar = 100kPa = 0.1MPa', { c: C.ink, ans: true });
      return F.svg(480, 288, s);
    });

  add('fluidLaws', ['유체 기초 법칙 네 가지'],
    '파스칼 — 갇힌 유체의 압력은 어디나 같아 넓은 피스톤이 큰 힘을 낸다. 연속 — 관이 좁아지면 유속이 빨라진다(Q = A·V 일정)',
    function () {
      var s = T(124, 20, '파스칼의 법칙', { b: 1, size: 15, ans: true }) + T(360, 20, '연속의 법칙', { b: 1, size: 15 });
      s += path('M24,70 V176 H224 V90 H144 V160 H64 V70', { fill: 'none', c: C.ink, w: 2 });
      s += box(26, 100, 36, 76, { fill: C.blueL, c: 'none', r: 0, w: 0 }) + box(62, 160, 84, 16, { fill: C.blueL, c: 'none', r: 0, w: 0 }) + box(146, 110, 76, 66, { fill: C.blueL, c: 'none', r: 0, w: 0 });
      s += box(26, 92, 36, 10, { fill: C.grayM, c: C.ink, r: 1 }) + box(146, 102, 76, 10, { fill: C.grayM, c: C.ink, r: 1 });
      s += arrow(44, 50, 44, 90, { c: C.red, w: 2.2, head: 9 }) + t(52, 56, 'F₁ 작은 힘', { size: 13, b: 1, c: C.red });
      s += arrow(184, 100, 184, 44, { c: C.red, w: 4.4, head: 13 }) + t(194, 50, 'F₂ 큰 힘', { size: 13, b: 1, c: C.red });
      s += T(124, 196, '압력 P 는 어디나 같다', { size: 13, b: 1, c: C.blue }) + T(124, 216, 'P = F ÷ A', { size: 13, c: C.ink });
      s += path('M256,74 H320 L360,94 H468', { c: C.ink, w: 2 }) + path('M256,146 H320 L360,126 H468', { c: C.ink, w: 2 });
      s += box(257, 76, 62, 68, { fill: C.blueL, c: 'none', r: 0, w: 0 }) + path('M320,76 L360,96 H466 V124 H360 L320,144 Z', { fill: C.blueL, c: 'none', w: 0 });
      s += arrow(268, 110, 300, 110, { c: C.green, w: 2.2, head: 9 }) + arrow(376, 110, 454, 110, { c: C.green, w: 2.2, head: 9 });
      s += T(288, 166, '넓다 → 느림', { size: 13, c: C.ink }) + T(414, 144, '좁다 → 빠름', { size: 13, c: C.ink });
      s += T(360, 196, 'Q = A₁V₁ = A₂V₂', { size: 15, b: 1, c: C.green });
      return F.svg(480, 230, s);
    });

  function gauge(x, y, ang, c) {
    var a = ang * Math.PI / 180;
    return circ(x, y, 13, { fill: '#fff', c: c || C.ink, w: 1.6 }) + line(x, y, x + 10 * Math.cos(a), y + 10 * Math.sin(a), { c: C.red, w: 2 }) + dot(x, y, 2.5, C.ink);
  }

  add('pValves', ['압력 제어 밸브'],
    '릴리프 밸브는 1차 쪽 압력이 설정값을 넘으면 열려 빼내 최고 압력을 막고, 감압 밸브(레귤레이터)는 2차(출구) 쪽 압력을 일정하게 지킨다',
    function () {
      var s = T(120, 20, '릴리프 밸브(안전밸브)', { b: 1, size: 15, c: C.red }) + T(362, 20, '감압 밸브(레귤레이터)', { b: 1, size: 15, c: C.blue });
      /* 릴리프 */
      var y = 160;
      s += dev(10, y - 16, 60, 32, '압축기', C.ink, C.grayL, { size: 13 }) + line(70, y, 168, y, { c: C.ink, w: 2 }) + dev(168, y - 16, 60, 32, '장치', C.ink, '#fff', { size: 13 });
      s += line(90, y, 90, y - 14, { c: C.ink, w: 1.4 }) + gauge(90, y - 27, -60);
      s += line(130, y, 130, 112, { c: C.ink, w: 2 }) + box(114, 72, 32, 40, { fill: '#fff', c: C.red, r: 0, w: 2 }) + arrow(138, 106, 138, 78, { c: C.red, w: 1.8, head: 7 });
      s += poly([[130, 72], [122, 66], [138, 60], [122, 54], [138, 48], [130, 42]], { c: C.ink, w: 1.6 }) + t(144, 46, '스프링(설정값)', { size: 12, c: C.sub });
      s += line(146, 82, 176, 82, { c: C.ink, w: 2 }) + tri(176, 82, false) + t(186, 96, '배기', { size: 12, c: C.sub });
      s += S(120, 200, '1차 쪽이 설정보다 높으면 열림', { c: C.ink, b: 1 }) + S(120, 220, '→ 최고 압력을 막는다', { c: C.red, b: 1 });
      s += line(240, 14, 240, 230, { c: C.edge, w: 1.4 });
      /* 감압 */
      s += dev(250, y - 16, 56, 32, '압축기', C.ink, C.grayL, { size: 13 }) + line(306, y, 346, y, { c: C.ink, w: 2 });
      s += box(346, y - 20, 36, 40, { fill: '#fff', c: C.blue, r: 0, w: 2 }) + arrow(350, y, 378, y, { c: C.blue, w: 1.8, head: 7 });
      s += poly([[364, y + 20], [356, y + 26], [372, y + 32], [356, y + 38], [372, y + 44], [364, y + 50]], { c: C.ink, w: 1.6 });
      s += line(382, y, 420, y, { c: C.ink, w: 2 }) + dev(420, y - 16, 52, 32, '장치', C.ink, '#fff', { size: 13 });
      s += line(326, y, 326, y - 14, { c: C.ink, w: 1.4 }) + gauge(326, y - 27, -40) + T(326, 104, '1차', { size: 13, b: 1, c: C.sub });
      s += line(402, y, 402, y - 14, { c: C.ink, w: 1.4 }) + gauge(402, y - 27, -100, C.blue) + T(402, 104, '2차', { size: 13, b: 1, c: C.blue });
      s += S(362, 220, '2차(출구) 쪽을 일정하게', { c: C.blue, b: 1 });
      return F.svg(480, 238, s);
    });

  /* 공압 기호 조각 */
  function tri(x, y, up, c) { c = c || C.ink; return up ? poly([[x - 8, y + 12], [x + 8, y + 12], [x, y]], { close: 1, c: c, w: 1.6 }) : poly([[x - 8, y], [x + 8, y], [x, y + 12]], { close: 1, c: c, w: 1.6 }); }
  function tBlock(x, yb, c) { c = c || C.ink; return line(x, yb, x, yb - 14, { c: c, w: 1.8 }) + line(x - 7, yb - 14, x + 7, yb - 14, { c: c, w: 1.8 }); }
  function tTop(x, yt, c) { c = c || C.ink; return line(x, yt, x, yt + 14, { c: c, w: 1.8 }) + line(x - 7, yt + 14, x + 7, yt + 14, { c: c, w: 1.8 }); }
  function spring(x, y) { var p = [[x, y]]; for (var k = 1; k <= 6; k++) p.push([x + k * 4, y + (k % 2 ? -8 : 8)]); p.push([x + 28, y]); return poly(p, { c: C.ink, w: 1.6 }); }
  function sol(x, y) { return box(x - 22, y - 10, 22, 20, { fill: '#fff', c: C.ink, r: 0, w: 1.6 }) + line(x - 22, y + 10, x, y - 10, { c: C.ink, w: 1.4 }); }
  function flowA(x1, y1, x2, y2) { return arrow(x1, y1, x2, y2, { c: C.blue, w: 1.8, head: 8 }); }
  function v32(x, y, lab) {       /* 3/2 NC 솔레노이드·스프링 복귀 — x,y 는 왼쪽 칸 왼쪽 위 */
    var w = 60, h = 50, xr = x + w, o = '';
    o += box(x, y, w, h, { fill: '#fff', c: C.ink, r: 0, w: 2 }) + box(xr, y, w, h, { fill: '#fff', c: C.ink, r: 0, w: 2 });
    o += flowA(x + 20, y + h - 4, x + 30, y + 6) + tBlock(x + 45, y + h);
    o += flowA(xr + 30, y + 6, xr + 45, y + h - 4) + tBlock(xr + 15, y + h);
    o += line(xr + 30, y, xr + 30, y - 18, { c: C.ink, w: 2 }) + line(xr + 15, y + h, xr + 15, y + h + 18, { c: C.ink, w: 2 }) + line(xr + 45, y + h, xr + 45, y + h + 18, { c: C.ink, w: 2 });
    o += tri(xr + 15, y + h + 18, true) + tri(xr + 45, y + h + 18, false);
    o += t(xr + 38, y - 16, lab[0], { size: 14, b: 1 }) + t(xr + 4, y + h + 26, lab[1], { size: 14, b: 1, a: 'e' }) + t(xr + 56, y + h + 26, lab[2], { size: 14, b: 1 });
    return o + sol(x, y + 25) + spring(xr + w, y + 25);
  }

  add('dirValve', ['방향 제어 밸브', '공기압 기호 읽는 법 (KS B 0054)'],
    '방향 제어 밸브 기호 — 네모 칸 수 = 위치 수, 한 칸에 붙은 선 수 = 포트 수. 기호는 스프링에 밀려 있는 초기 상태로 그린다',
    function () {
      var s = T(100, 20, '3/2 밸브', { b: 1, size: 16, c: C.blue }) + S(100, 40, '포트 3 · 위치 2');
      s += v32(40, 76, ['2', '1', '3']);
      /* 5/2 */
      var x = 262, y = 76, w = 80, h = 50, xr = x + w;
      s += T(360, 20, '5/2 밸브', { b: 1, size: 16, c: C.blue }) + S(360, 40, '포트 5 · 위치 2');
      s += box(x, y, w, h, { fill: '#fff', c: C.ink, r: 0, w: 2 }) + box(xr, y, w, h, { fill: '#fff', c: C.ink, r: 0, w: 2 });
      s += flowA(x + 40, y + h - 4, x + 20, y + 6) + flowA(x + 60, y + 6, x + 70, y + h - 4) + tBlock(x + 10, y + h);
      s += flowA(xr + 40, y + h - 4, xr + 60, y + 6) + flowA(xr + 20, y + 6, xr + 10, y + h - 4) + tBlock(xr + 70, y + h);
      [[xr + 20, '4'], [xr + 60, '2']].forEach(function (p) { s += line(p[0], y, p[0], y - 18, { c: C.ink, w: 2 }) + t(p[0] + 6, y - 14, p[1], { size: 14, b: 1 }); });
      [[xr + 10, '5', 0], [xr + 40, '1', 1], [xr + 70, '3', 0]].forEach(function (p) { s += line(p[0], y + h, p[0], y + h + 18, { c: C.ink, w: 2 }) + tri(p[0], y + h + 18, !!p[2]) + t(p[0], y + h + 42, p[1], { size: 14, b: 1, a: 'm' }); });
      s += sol(x, y + 25) + spring(xr + w, y + 25);
      s += callout(70, 90, 60, 176, '칸 1개 = 위치 1개', { a: 'm', size: 13, c: C.orange, tc: C.orange, b: 1 });
      s += callout(385, 146, 470, 196, '선 = 포트', { a: 'e', size: 13, c: C.orange, tc: C.orange, b: 1 });
      s += line(12, 214, 468, 214, { c: C.edge, w: 1.4 });
      s += tri(24, 226, true) + t(38, 234, '공급', { size: 13 }) + tri(94, 228, false) + t(108, 234, '배기', { size: 13 }) + tBlock(164, 242) + t(176, 234, '막힘', { size: 13 });
      s += spring(214, 234) + t(248, 234, '스프링', { size: 13 }) + sol(322, 234) + t(328, 234, '솔레노이드', { size: 13 });
      s += line(24, 268, 64, 268, { c: C.ink, w: 1.8 }) + line(44, 254, 44, 282, { c: C.ink, w: 1.8 }) + dot(44, 268, 4.5) + t(72, 268, '점 있으면 연결', { size: 13 });
      s += line(196, 268, 236, 268, { c: C.ink, w: 1.8 }) + line(216, 254, 216, 282, { c: C.ink, w: 1.8 }) + t(244, 268, '점 없으면 안 이어짐', { size: 13 });
      return F.svg(480, 292, s);
    });

  add('valve32', [],
    '3/2 방향 제어 밸브 기호 하나 — 칸과 선을 세어 읽는다',
    function () {
      return F.svg(480, 190, v32(170, 64, ['A', 'P', 'R']));
    });

  function cyl(x, y, w, h, px, rodTo) {    /* 복동 실린더 — px: 피스톤 위치 */
    var o = box(x, y, w, h, { fill: C.blueL, c: C.ink, r: 2, w: 2 });
    o += box(x - 10, y - 4, 10, h + 8, { fill: C.grayM, c: C.ink, r: 1, w: 1.4 }) + box(x + w, y - 4, 10, h + 8, { fill: C.grayM, c: C.ink, r: 1, w: 1.4 });
    o += box(px, y + 2, 14, h - 4, { fill: C.grayM, c: C.ink, r: 1, w: 1.6 }) + box(px + 14, y + h / 2 - 5, rodTo - px - 14, 10, { fill: '#fff', c: C.ink, r: 1, w: 1.6 });
    return o;
  }
  function throttle(x, y, c) { c = c || C.ink; return path('M' + (x - 14) + ',' + (y - 9) + ' Q' + x + ',' + (y + 1) + ' ' + (x + 14) + ',' + (y - 9), { c: c, w: 1.8 }) + path('M' + (x - 14) + ',' + (y + 9) + ' Q' + x + ',' + (y - 1) + ' ' + (x + 14) + ',' + (y + 9), { c: c, w: 1.8 }); }
  function check(x, y, c) { c = c || C.ink; return circ(x, y, 6, { fill: '#fff', c: c, w: 1.6 }) + poly([[x + 12, y - 9], [x + 5, y], [x + 12, y + 9]], { c: c, w: 1.8 }); }

  add('cylinder', ['유량 제어 밸브와 액추에이터'],
    '복동 공압 실린더의 구조, 그리고 속도 제어 밸브(교축 밸브 + 체크 밸브 병렬) — 한쪽은 조여 천천히, 반대쪽은 체크로 빠르게',
    function () {
      var s = cyl(70, 50, 280, 70, 170, 450);
      s += line(84, 46, 84, 26, { c: C.ink, w: 2 }) + line(338, 46, 338, 26, { c: C.ink, w: 2 });
      s += callout(140, 60, 156, 20, '튜브', { a: 's', size: 13 }) + callout(177, 110, 160, 150, '피스톤', { a: 'e', size: 13 }) + callout(400, 85, 410, 150, '피스톤 로드', { a: 'm', size: 13 });
      s += callout(64, 110, 28, 150, '헤드 커버', { a: 'm', size: 13 }) + callout(356, 116, 320, 150, '로드 커버', { a: 'm', size: 13 }) + t(90, 22, '포트', { size: 13, b: 1, c: C.blue }) + t(346, 22, '포트', { size: 13, b: 1, c: C.blue });
      /* 속도 제어 밸브 */
      var y = 212;
      s += T(240, 176, '속도 제어 밸브', { b: 1, size: 15 });
      s += line(90, y, 390, y, { c: C.ink, w: 2 }) + throttle(240, y, C.orange);
      s += line(150, y, 150, y + 34, { c: C.ink, w: 2 }) + line(330, y, 330, y + 34, { c: C.ink, w: 2 }) + line(150, y + 34, 330, y + 34, { c: C.ink, w: 2 }) + check(240, y + 34, C.green);
      s += arrow(100, y - 12, 150, y - 12, { c: C.orange, w: 1.6, head: 7 }) + t(252, y - 20, '교축 — 조여서 천천히', { size: 13, b: 1, c: C.orange, a: 's' });
      s += arrow(380, y + 50, 330, y + 50, { c: C.green, w: 1.6, head: 7 }) + t(240, y + 58, '체크 — 반대로는 빠르게', { size: 13, b: 1, c: C.green, a: 'm' });
      return F.svg(480, 284, s);
    });

  add('meter', ['미터 인 · 미터 아웃 · 자기 유지 회로'],
    '미터 인은 실린더로 들어가는 공기를, 미터 아웃은 실린더에서 나오는 공기를 조여 속도를 맞춘다(전진할 때의 예)',
    function () {
      var s = '';
      [['미터 인', 0, C.green, '들어가는 공기를 조임'], ['미터 아웃', 1, C.orange, '나오는 공기를 조임']].forEach(function (q, i) {
        var y = 30 + i * 118;
        s += t(12, y, q[0], { b: 1, size: 16, c: q[2] }) + t(12, y + 22, q[3], { size: 13, b: 1, c: q[2], ans: true });
        s += cyl(250, y + 10, 150, 44, 290, 460);
        s += line(262, y + 54, 262, y + 80, { c: C.ink, w: 2 }) + line(388, y + 54, 388, y + 80, { c: C.ink, w: 2 });
        if (i === 0) {
          s += line(160, y + 80, 262, y + 80, { c: C.ink, w: 2 }) + throttle(206, y + 80, C.green) + arrow(170, y + 70, 244, y + 70, { c: C.green, w: 2, head: 8 });
          s += line(388, y + 80, 440, y + 80, { c: C.ink, w: 2 }) + arrow(400, y + 92, 440, y + 92, { c: C.sub, w: 1.6, head: 7 }) + t(444, y + 92, '배기', { size: 12, c: C.sub });
          s += t(150, y + 80, '공급', { size: 13, c: C.sub, a: 'e' });
        } else {
          s += line(160, y + 80, 262, y + 80, { c: C.ink, w: 2 }) + arrow(170, y + 70, 244, y + 70, { c: C.sub, w: 1.6, head: 7 }) + t(150, y + 80, '공급', { size: 13, c: C.sub, a: 'e' });
          s += line(388, y + 80, 468, y + 80, { c: C.ink, w: 2 }) + throttle(428, y + 80, C.orange) + arrow(400, y + 94, 460, y + 94, { c: C.orange, w: 2, head: 8 });
        }
      });
      return F.svg(480, 262, s);
    });

  add('stepDia', ['시험 운전과 기기 관리'],
    '변위단계선도 — 실린더 A·B 가 A+ → B+ → B− → A− 순서로 움직이는 한 사이클(1 = 전진, 0 = 후진)',
    function () {
      var xs = [100, 180, 260, 340, 420], s = '';
      xs.forEach(function (x, k) { s += line(x, 30, x, 200, { c: C.grayM, w: 1, dash: '3 4' }) + T(x, 20, String(k + 1), { size: 14, b: 1, c: C.sub }); });
      function lane(y, name, pts, c) {
        var o = t(16, y - 20, name, { b: 1, size: 16, c: c }) + t(76, y - 40, '1', { size: 13, c: C.sub, a: 'e' }) + t(76, y, '0', { size: 13, c: C.sub, a: 'e' });
        o += line(100, y, 420, y, { c: C.edge, w: 1 }) + line(100, y - 40, 420, y - 40, { c: C.edge, w: 1 });
        return o + poly(pts, { c: c, w: 3 });
      }
      s += lane(90, 'A', [[100, 90], [180, 50], [340, 50], [420, 90]], C.blue);
      s += lane(180, 'B', [[100, 180], [180, 180], [260, 140], [340, 180], [420, 180]], C.orange);
      s += T(140, 40, 'A+', { size: 14, b: 1, c: C.blue }) + T(220, 128, 'B+', { size: 14, b: 1, c: C.orange }) + T(300, 128, 'B−', { size: 14, b: 1, c: C.orange }) + T(380, 40, 'A−', { size: 14, b: 1, c: C.blue });
      s += S(240, 222, '단일 사이클 운전 — 이 1주기가 논리대로 도는지 본다', { c: C.ink });
      return F.svg(480, 238, s);
    });

  /*@@MORE@@*/
  return R;
})();
