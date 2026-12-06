/* Animated exercise figures.
   Each figure is a set of joint poses; the builder draws a stick figure and
   animates every segment between the poses with SMIL, so no library is needed.
   Joints: h head, s shoulder, p hip, kn/fn near knee/foot, kf/ff far knee/foot,
   en/wn near elbow/wrist, ef/wf far elbow/wrist, c spine curve (optional),
   x nose dot (optional). viewBox 0 0 200 150, floor at y 136. */
(function () {
  const FLOOR = '<line class="fl" x1="18" y1="137" x2="182" y2="137"/>';
  const CUSHION = (x, y) => `<rect class="cu" x="${x}" y="${y}" width="24" height="6" rx="3"/>`;
  const SEATED_LEGS_SIDE = { kn: [120, 102], fn: [122, 134], kf: [118, 104], ff: [120, 134] };
  const SEATED_LEGS_FRONT = { kn: [118, 110], fn: [120, 134], kf: [82, 110], ff: [80, 134] };
  const CHAIR_SIDE = '<line class="eq" x1="80" y1="106" x2="118" y2="106"/><line class="eq" x1="80" y1="106" x2="80" y2="60"/><line class="eq thin" x1="84" y1="106" x2="84" y2="136"/><line class="eq thin" x1="114" y1="106" x2="114" y2="136"/>';

  const F = {
    walk: { dur: 1.1, props: FLOOR, poses: [
      { h: [100, 26], s: [100, 42], p: [100, 82], kn: [110, 104], fn: [116, 132], kf: [94, 106], ff: [84, 130], en: [94, 60], wn: [90, 78], ef: [106, 60], wf: [112, 76] },
      { kn: [94, 106], fn: [84, 130], kf: [110, 104], ff: [116, 132], en: [106, 60], wn: [112, 76], ef: [94, 60], wf: [90, 78] }
    ] },

    bike: { dur: 1.4, smooth: false,
      props: FLOOR + '<line class="eq" x1="96" y1="94" x2="104" y2="130"/><line class="eq" x1="104" y1="130" x2="126" y2="118"/><line class="eq" x1="126" y1="118" x2="140" y2="62"/><line class="eq" x1="88" y1="91" x2="104" y2="91"/><circle class="eq thin" cx="126" cy="118" r="12" fill="none"/><line class="eq thin" x1="84" y1="136" x2="150" y2="136"/>',
      poses: [
        { h: [114, 40], s: [106, 52], p: [96, 88], en: [122, 62], wn: [140, 62], ef: [120, 64], wf: [138, 64], kn: [118, 80], fn: [126, 106], kf: [118, 100], ff: [126, 130] },
        { kn: [124, 88], fn: [138, 118], kf: [114, 86], ff: [114, 118] },
        { kn: [118, 100], fn: [126, 130], kf: [118, 80], ff: [126, 106] },
        { kn: [114, 86], fn: [114, 118], kf: [124, 88], ff: [138, 118] }
      ] },

    legCurl: { dur: 2.6,
      props: '<line class="eq" x1="70" y1="104" x2="66" y2="50"/><line class="eq" x1="72" y1="108" x2="122" y2="108"/><line class="eq thin" x1="96" y1="108" x2="96" y2="136"/><line class="eq" x1="104" y1="91" x2="124" y2="91"/>' + FLOOR,
      marks: [{ t: 'dot', j: 'fn', r: 7 }],
      poses: [
        { h: [74, 46], s: [78, 60], p: [82, 100], kn: [118, 100], kf: [116, 102], fn: [148, 108], ff: [146, 110], en: [84, 80], wn: [94, 98], ef: [82, 82], wf: [92, 100] },
        { fn: [110, 128], ff: [108, 130] }
      ] },

    chestPress: { dur: 2.4,
      props: '<line class="eq" x1="72" y1="104" x2="72" y2="46"/><line class="eq" x1="74" y1="108" x2="110" y2="108"/><line class="eq thin" x1="92" y1="108" x2="92" y2="136"/>' + FLOOR,
      marks: [{ t: 'line', j: 'wn', to: [152, 24] }, { t: 'dot', j: 'wn', r: 6 }],
      poses: [
        { h: [80, 44], s: [82, 58], p: [86, 100], kn: [114, 102], fn: [114, 134], kf: [112, 104], ff: [110, 134], en: [84, 76], wn: [104, 64], ef: [82, 78], wf: [102, 66] },
        { en: [108, 62], wn: [132, 60], ef: [106, 64], wf: [130, 62] }
      ] },

    lowRow: { dur: 2.6,
      props: '<line class="eq" x1="70" y1="104" x2="110" y2="104"/><line class="eq thin" x1="90" y1="104" x2="90" y2="136"/><line class="eq" x1="142" y1="92" x2="142" y2="116"/><line class="eq" x1="168" y1="40" x2="168" y2="136"/>' + FLOOR,
      marks: [{ t: 'line', j: 'wn', to: [168, 74] }, { t: 'dot', j: 'wn', r: 6 }],
      poses: [
        { h: [92, 44], s: [90, 58], p: [86, 98], kn: [112, 90], fn: [138, 104], kf: [110, 92], ff: [136, 106], en: [106, 66], wn: [128, 70], ef: [104, 68], wf: [126, 72] },
        { h: [82, 44], s: [82, 58], en: [66, 72], wn: [92, 76], ef: [68, 74], wf: [94, 78] }
      ] },

    gluteBridge: { dur: 2.6, props: FLOOR,
      poses: [
        { h: [44, 126], s: [58, 128], p: [98, 129], kn: [124, 104], fn: [142, 133], kf: [122, 106], ff: [140, 134], en: [76, 131], wn: [92, 132], ef: [74, 132], wf: [90, 133] },
        { p: [100, 104], kn: [128, 98], kf: [126, 100] }
      ] },

    birdDog: { dur: 3, props: FLOOR + CUSHION(110, 129),
      poses: [
        { h: [54, 80], s: [68, 90], p: [120, 92], en: [68, 108], wn: [68, 128], ef: [72, 108], wf: [72, 128], kn: [122, 128], fn: [146, 130], kf: [118, 128], ff: [142, 130] },
        { en: [48, 84], wn: [28, 80], kf: [146, 90], ff: [172, 88] }
      ] },

    latPulldown: { dur: 2.6,
      props: '<line class="eq" x1="80" y1="110" x2="118" y2="110"/><line class="eq thin" x1="96" y1="110" x2="96" y2="136"/><line class="eq" x1="114" y1="96" x2="132" y2="96"/><line class="eq" x1="152" y1="10" x2="152" y2="136"/><line class="eq thin" x1="104" y1="8" x2="152" y2="8"/>' + FLOOR,
      marks: [{ t: 'line', j: 'wn', to: [104, 8] }, { t: 'bar', j: 'wn', w: 34 }],
      poses: [
        { h: [96, 50], s: [96, 64], p: [98, 104], kn: [126, 104], fn: [128, 134], kf: [124, 106], ff: [126, 134], en: [100, 40], wn: [104, 18], ef: [98, 42], wf: [102, 20] },
        { en: [88, 82], wn: [104, 62], ef: [86, 84], wf: [102, 64] }
      ] },

    hipThrust: { dur: 2.6,
      props: '<rect class="eqf" x="24" y="98" width="40" height="14" rx="3"/><line class="eq thin" x1="34" y1="112" x2="34" y2="136"/><line class="eq thin" x1="56" y1="112" x2="56" y2="136"/>' + FLOOR,
      marks: [{ t: 'dot', j: 'p', r: 7 }],
      poses: [
        { h: [50, 92], s: [62, 98], p: [98, 124], kn: [126, 108], fn: [146, 134], kf: [124, 110], ff: [144, 134], en: [78, 110], wn: [96, 116], ef: [80, 112], wf: [98, 118] },
        { p: [102, 96], kn: [130, 96], kf: [128, 98], en: [80, 96], wn: [100, 92], ef: [82, 98], wf: [102, 94] }
      ] },

    rdl: { dur: 3,
      props: FLOOR,
      marks: [{ t: 'bar', j: 'wn', w: 22 }],
      poses: [
        { h: [100, 28], s: [100, 42], p: [100, 84], kn: [102, 108], fn: [100, 134], kf: [100, 110], ff: [98, 134], en: [100, 62], wn: [100, 82], ef: [98, 62], wf: [98, 82] },
        { h: [62, 56], s: [74, 62], p: [114, 84], kn: [106, 108], kf: [104, 110], en: [74, 82], wn: [76, 102], ef: [72, 82], wf: [74, 102] }
      ] },

    shoulderPress: { dur: 2.6, front: true, sw: 13, hw: 8,
      props: '<rect class="eqf soft" x="84" y="48" width="32" height="58" rx="4"/><line class="eq" x1="74" y1="106" x2="126" y2="106"/>' + FLOOR,
      marks: [{ t: 'dot', j: 'wn', r: 6 }, { t: 'dot', j: 'wf', r: 6 }],
      poses: [
        Object.assign({ h: [100, 46], s: [100, 60], p: [100, 102], en: [124, 76], wn: [124, 54], ef: [76, 76], wf: [76, 54] }, SEATED_LEGS_FRONT),
        { en: [120, 42], wn: [114, 20], ef: [80, 42], wf: [86, 20] }
      ] },

    deadBug: { dur: 3, props: FLOOR,
      poses: [
        { h: [50, 124], s: [64, 128], p: [104, 130], en: [64, 110], wn: [64, 90], ef: [68, 110], wf: [68, 90], kn: [104, 106], fn: [126, 106], kf: [108, 106], ff: [130, 106] },
        { en: [48, 118], wn: [30, 126], kf: [134, 124], ff: [162, 130] }
      ] },

    bottleRow: { dur: 2.4, props: FLOOR,
      marks: [{ t: 'bottle', j: 'wn' }],
      poses: [
        { h: [60, 50], s: [72, 58], p: [112, 80], kn: [114, 106], fn: [110, 134], kf: [112, 108], ff: [108, 134], en: [72, 78], wn: [74, 98], ef: [70, 78], wf: [72, 98] },
        { en: [94, 54], wn: [86, 76], ef: [92, 56], wf: [84, 78] }
      ] },

    wallPushup: { dur: 2.6,
      props: '<line class="eq" x1="40" y1="16" x2="40" y2="137"/>' + FLOOR,
      poses: [
        { h: [66, 52], s: [76, 62], p: [110, 98], kn: [126, 116], fn: [142, 134], kf: [124, 117], ff: [140, 134], en: [60, 62], wn: [44, 60], ef: [60, 64], wf: [44, 62] },
        { h: [52, 52], s: [60, 62], p: [100, 98], kn: [121, 116], kf: [119, 117], en: [58, 80], ef: [58, 82] }
      ] },

    calfRaise: { dur: 2.2,
      props: '<line class="eq" x1="140" y1="60" x2="140" y2="136"/><line class="eq" x1="140" y1="96" x2="166" y2="96"/><line class="eq thin" x1="166" y1="96" x2="166" y2="136"/>' + FLOOR,
      marks: [{ t: 'line', j: 'fn', to: [112, 136], cls: 'lb' }, { t: 'line', j: 'ff', to: [110, 136], cls: 'lb far' }],
      poses: [
        { h: [100, 28], s: [100, 42], p: [100, 84], kn: [100, 108], fn: [100, 132], kf: [98, 108], ff: [98, 132], en: [112, 60], wn: [136, 66], ef: [110, 62], wf: [134, 68] },
        { h: [100, 21], s: [100, 35], p: [100, 77], kn: [100, 101], fn: [100, 125], kf: [98, 101], ff: [98, 125], en: [112, 53], wn: [136, 62], ef: [110, 55], wf: [134, 64] }
      ] },

    chinTuck: { dur: 2.8, props: CHAIR_SIDE + FLOOR,
      poses: [
        Object.assign({ h: [102, 42], s: [88, 58], p: [90, 100], en: [94, 80], wn: [110, 96], ef: [92, 82], wf: [108, 98] }, SEATED_LEGS_SIDE),
        { h: [88, 42] },
        { h: [88, 42] }
      ] },

    neckRot: { dur: 3.6, front: true, sw: 13, hw: 8, props: FLOOR,
      marks: [{ t: 'nose', j: 'x' }],
      poses: [
        Object.assign({ h: [100, 40], s: [100, 58], p: [100, 100], x: [100, 43], en: [118, 78], wn: [120, 98], ef: [82, 78], wf: [80, 98] }, SEATED_LEGS_FRONT),
        { x: [92, 43] },
        { x: [100, 43] },
        { x: [108, 43] }
      ] },

    chestStretch: { dur: 3, props: FLOOR,
      poses: [
        { h: [100, 28], s: [100, 42], p: [100, 84], kn: [102, 108], fn: [100, 134], kf: [98, 108], ff: [98, 134], en: [100, 62], wn: [100, 82], ef: [98, 62], wf: [98, 82] },
        { h: [104, 28], s: [104, 42], en: [88, 64], wn: [80, 84], ef: [86, 64], wf: [78, 84] },
        { h: [104, 28], s: [104, 42], en: [88, 64], wn: [80, 84], ef: [86, 64], wf: [78, 84] }
      ] },

    seatedTwist: { dur: 4, front: true, sw: 13, hw: 8,
      props: '<line class="eq" x1="74" y1="106" x2="126" y2="106"/>' + FLOOR,
      marks: [{ t: 'nose', j: 'x' }],
      poses: [
        Object.assign({ h: [100, 42], s: [100, 58], p: [100, 102], x: [106, 45], en: [122, 68], wn: [142, 66], ef: [112, 74], wf: [128, 70] }, SEATED_LEGS_FRONT),
        { x: [106, 45] },
        { x: [94, 45], en: [88, 74], wn: [72, 70], ef: [78, 68], wf: [58, 66] },
        { x: [94, 45], en: [88, 74], wn: [72, 70], ef: [78, 68], wf: [58, 66] }
      ] },

    catCow: { dur: 4, props: FLOOR + CUSHION(112, 129),
      poses: [
        { h: [56, 98], s: [68, 90], p: [124, 92], c: [96, 70], en: [68, 108], wn: [68, 128], ef: [72, 108], wf: [72, 128], kn: [122, 128], fn: [146, 130], kf: [126, 128], ff: [150, 130] },
        { h: [54, 78], c: [96, 106] }
      ] },

    hipFlexor: { dur: 3.2, props: FLOOR + CUSHION(72, 130),
      poses: [
        { h: [96, 44], s: [96, 58], p: [98, 98], kn: [126, 102], fn: [128, 134], kf: [84, 132], ff: [56, 134], en: [110, 80], wn: [124, 96], ef: [98, 78], wf: [100, 96] },
        { h: [104, 48], s: [104, 62], p: [106, 102], en: [116, 82], wn: [126, 98], ef: [106, 82], wf: [108, 100] }
      ] },

    hamstring: { dur: 3.4, props: FLOOR,
      poses: [
        { h: [72, 74], s: [72, 88], p: [72, 128], kn: [112, 128], fn: [152, 126], kf: [90, 108], ff: [100, 132], en: [82, 104], wn: [96, 116], ef: [80, 106], wf: [94, 118] },
        { h: [112, 96], s: [100, 100], en: [122, 112], wn: [142, 118], ef: [120, 114], wf: [140, 120] },
        { h: [112, 96], s: [100, 100], en: [122, 112], wn: [142, 118], ef: [120, 114], wf: [140, 120] }
      ] },

    pelvicFloor: { dur: 2, props: FLOOR,
      extra: '<circle class="pulse" cx="98" cy="124" r="5"><animate attributeName="r" values="4;14;4" dur="3s" repeatCount="indefinite"/><animate attributeName="opacity" values=".9;.15;.9" dur="3s" repeatCount="indefinite"/></circle>',
      poses: [
        { h: [44, 126], s: [58, 128], p: [98, 129], kn: [124, 104], fn: [142, 133], kf: [122, 106], ff: [140, 134], en: [76, 131], wn: [92, 132], ef: [74, 132], wf: [90, 133] }
      ] },

    breathing: { dur: 2, props: CHAIR_SIDE + FLOOR,
      extra: '<ellipse class="pulse" cx="98" cy="84" rx="5" ry="8"><animate attributeName="rx" values="4;10;4" dur="5s" repeatCount="indefinite"/><animate attributeName="ry" values="7;11;7" dur="5s" repeatCount="indefinite"/></ellipse>',
      poses: [
        Object.assign({ h: [90, 42], s: [88, 58], p: [90, 100], en: [100, 74], wn: [106, 84], ef: [98, 76], wf: [104, 86] }, SEATED_LEGS_SIDE)
      ] }
  };

  function expand(def) {
    const out = [];
    def.poses.forEach((p, i) => {
      const prev = i ? out[i - 1] : {};
      const q = Object.assign({}, prev, p);
      const sw = def.sw || 0, hw = def.hw || 0;
      q.sn = [q.s[0] + sw, q.s[1]]; q.sf = [q.s[0] - sw, q.s[1]];
      q.pn = [q.p[0] + hw, q.p[1]]; q.pf = [q.p[0] - hw, q.p[1]];
      out.push(q);
    });
    return out;
  }

  function build(name) {
    const def = F[name] || F.walk;
    const P = expand(def);
    const loop = P.length > 1 ? P.concat([P[0]]) : P;
    const n = loop.length;
    const dur = def.dur + 's';
    const kt = loop.map((_, i) => (n > 1 ? (i / (n - 1)).toFixed(3) : 0)).join(';');
    const ks = Array(Math.max(n - 1, 0)).fill('.45 0 .55 1').join(';');
    const anim = (attr, vals) => {
      if (P.length < 2) return '';
      const spline = def.smooth === false ? 'calcMode="linear"' : `calcMode="spline" keySplines="${ks}"`;
      return `<animate attributeName="${attr}" values="${vals}" keyTimes="${kt}" ${spline} dur="${dur}" repeatCount="indefinite"/>`;
    };
    const v = (j, k) => loop.map(q => q[j][k]).join(';');
    const line = (a, b, cls) =>
      `<line class="${cls}" x1="${P[0][a][0]}" y1="${P[0][a][1]}" x2="${P[0][b][0]}" y2="${P[0][b][1]}">` +
      anim('x1', v(a, 0)) + anim('y1', v(a, 1)) + anim('x2', v(b, 0)) + anim('y2', v(b, 1)) + '</line>';
    const far = def.front ? 'lb' : 'lb far';

    let s = `<svg viewBox="0 0 200 150" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">`;
    s += line('pf', 'kf', far) + line('kf', 'ff', far) + line('sf', 'ef', far) + line('ef', 'wf', far);
    s += def.props || '';
    if (P[0].c) {
      const d = q => `M${q.s[0]} ${q.s[1]} Q${q.c[0]} ${q.c[1]} ${q.p[0]} ${q.p[1]}`;
      s += `<path class="lb torso" d="${d(P[0])}">${anim('d', loop.map(d).join(';'))}</path>`;
    } else {
      s += line('s', 'p', 'lb torso');
    }
    s += line('s', 'h', 'lb');
    s += line('pn', 'kn', 'lb') + line('kn', 'fn', 'lb') + line('sn', 'en', 'lb') + line('en', 'wn', 'lb');
    s += `<circle class="hd" cx="${P[0].h[0]}" cy="${P[0].h[1]}" r="10">${anim('cx', v('h', 0))}${anim('cy', v('h', 1))}</circle>`;
    (def.marks || []).forEach(m => {
      const j = m.j, x = P[0][j][0], y = P[0][j][1];
      if (m.t === 'dot') {
        s += `<circle class="mk" cx="${x}" cy="${y}" r="${m.r || 6}">${anim('cx', v(j, 0))}${anim('cy', v(j, 1))}</circle>`;
      } else if (m.t === 'nose') {
        s += `<circle class="ns" cx="${x}" cy="${y}" r="2.8">${anim('cx', v(j, 0))}${anim('cy', v(j, 1))}</circle>`;
      } else if (m.t === 'line') {
        s += `<line class="${m.cls || 'cb'}" x1="${x}" y1="${y}" x2="${m.to[0]}" y2="${m.to[1]}">${anim('x1', v(j, 0))}${anim('y1', v(j, 1))}</line>`;
      } else if (m.t === 'bar') {
        const hw = m.w / 2;
        s += `<line class="mk bar" x1="${x - hw}" y1="${y}" x2="${x + hw}" y2="${y}">` +
          anim('x1', loop.map(q => q[j][0] - hw).join(';')) + anim('y1', v(j, 1)) +
          anim('x2', loop.map(q => q[j][0] + hw).join(';')) + anim('y2', v(j, 1)) + '</line>';
      } else if (m.t === 'bottle') {
        s += `<rect class="mk" x="${x - 5}" y="${y - 2}" width="10" height="18" rx="3">` +
          anim('x', loop.map(q => q[j][0] - 5).join(';')) + anim('y', loop.map(q => q[j][1] - 2).join(';')) + '</rect>';
      }
    });
    s += def.extra || '';
    return s + '</svg>';
  }

  window.Figures = { build, has: name => !!F[name] };
})();
