(() => {
  const cv = document.getElementById("xmas");
  const ctx = cv.getContext("2d");
  const ly = document.createElement("canvas");
  const lx = ly.getContext("2d");
  const btn = document.getElementById("bXmas");
  let on = localStorage.getItem("window:xmas") === "1";
  let W = 0, H = 0, dpr = 1, raf = 0, last = 0, t = 0;
  const flakes = [], drops = [];
  const rand = (a, b) => a + Math.random() * (b - a);
  const TAU = Math.PI * 2;

  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = ly.width = W * dpr; cv.height = ly.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    lx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function initFlakes() {
    flakes.length = 0; drops.length = 0;
    for (let i = 0; i < 70; i++) drops.push({ x: rand(0, W), y: rand(0, H), r: rand(1.5, 4.5), v: rand(0, 6) });
    const n = Math.round(W * H / 7000);
    for (let i = 0; i < n; i++) {
      const z = Math.random();
      flakes.push({ x: rand(0, W), y: rand(0, H), z, r: .6 + z * 2.2, v: 14 + z * 46, p: rand(0, 6.28) });
    }
  }

  function glow(c, x, y, r, rgb, a) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${rgb},${a})`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    c.fillStyle = g;
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  }

  function glassPath(c) {
    const x = W * .016, y = H * .03, w = W * .968, h = H * .94, r = Math.min(w * .24, h * .45);
    c.beginPath();
    c.moveTo(x, y + h); c.lineTo(x, y + r);
    c.quadraticCurveTo(x, y, x + r, y);
    c.lineTo(x + w - r, y);
    c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h); c.closePath();
  }

  // snowy bank on the far shore
  function bank(c, cx, sy, u) {
    const w = u * 22;
    const g = c.createLinearGradient(0, sy - u, 0, sy + u * 1.2);
    g.addColorStop(0, "#dfe7f5"); g.addColorStop(1, "#9fb0cc");
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(cx - w, sy + u * .9);
    c.bezierCurveTo(cx - w * .7, sy - u * .1, cx - w * .35, sy - u * .7, cx, sy - u * .55);
    c.bezierCurveTo(cx + w * .4, sy - u * .45, cx + w * .7, sy - u * .05, cx + w, sy + u * .9);
    c.closePath(); c.fill();
    // soft shoreline shadow
    c.fillStyle = "rgba(60,80,120,.25)";
    c.beginPath(); c.ellipse(cx, sy + u * .9, w, u * .25, 0, 0, TAU); c.fill();
  }

  function tree(c, x, base, u) {
    const h = u * 11, w = u * 5.2;
    c.fillStyle = "#3a2a1e"; c.fillRect(x - u * .3, base - u * .8, u * .6, u * .8);
    const tiers = 5, lights = [];
    for (let i = 0; i < tiers; i++) {
      const top = base - u * .6 - h * (i + 1.25) / (tiers + .25);
      const bot = base - u * .6 - h * i / (tiers + .25) * .92;
      const half = w * (1 - i * .16) / 2;
      const g = c.createLinearGradient(x - half, 0, x + half, 0);
      g.addColorStop(0, "#0a2f1e"); g.addColorStop(.55, "#17583a"); g.addColorStop(1, "#08261a");
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(x, top);
      const n = 4;
      for (let k = 0; k <= n; k++) {
        const px = x + half - (half * 2) * k / n, py = bot + (k % 2 ? -u * .35 : 0);
        c.lineTo(px, py);
      }
      c.closePath(); c.fill();
      // snow dusting on boughs
      c.fillStyle = "rgba(235,242,255,.75)";
      c.beginPath(); c.moveTo(x, top);
      c.lineTo(x + half * .45, top + (bot - top) * .45);
      c.quadraticCurveTo(x + half * .1, top + (bot - top) * .38, x - half * .2, top + (bot - top) * .5);
      c.lineTo(x - half * .42, top + (bot - top) * .44); c.closePath(); c.fill();
      for (let k = 0; k < 4; k++) lights.push([x + (k - 1.5) * half * .5 + (i % 2 ? half * .12 : -half * .12), bot - (bot - top) * (.18 + (k % 2) * .22)]);
    }
    const topY = base - u * .6 - h * 1.25 / (tiers + .25);
    lights.forEach(([lx_, ly_], k) => {
      const tw = .5 + .5 * Math.sin(t * 2.3 + k * 1.9);
      const col = ["255,90,90", "255,214,100", "110,200,255", "255,150,210", "150,255,130"][k % 5];
      glow(c, lx_, ly_, u * 1.3, col, (.2 + tw * .5).toFixed(2));
      c.fillStyle = `rgba(${col},${(.7 + tw * .3).toFixed(2)})`;
      c.beginPath(); c.arc(lx_, ly_, u * .15, 0, TAU); c.fill();
    });
    // shining star
    const sy = topY - u * .2, pulse = .8 + .2 * Math.sin(t * 2.6);
    glow(c, x, sy, u * 4.2 * pulse, "255,226,130", ".55");
    glow(c, x, sy, u * 1.5, "255,250,220", ".9");
    c.save();
    c.translate(x, sy);
    c.fillStyle = "#fff0b0"; c.shadowColor = "#ffe27a"; c.shadowBlur = u * 2;
    c.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? u * .38 : u * .85; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    c.closePath(); c.fill();
    c.shadowBlur = 0;
    const g = c.createLinearGradient(-u * 2.6, 0, u * 2.6, 0);
    g.addColorStop(0, "rgba(255,245,200,0)"); g.addColorStop(.5, `rgba(255,248,215,${(.8 * pulse).toFixed(2)})`); g.addColorStop(1, "rgba(255,245,200,0)");
    c.fillStyle = g; c.fillRect(-u * 2.6 * pulse, -u * .04, u * 5.2 * pulse, u * .08);
    c.rotate(Math.PI / 2); c.fillRect(-u * 2.2 * pulse, -u * .04, u * 4.4 * pulse, u * .08);
    c.restore();
    return { sy, lights };
  }

  function snowman(c, x, base, u) {
    const rs = [u * 1.5, u * 1.1, u * .8], cs = [];
    let y = base;
    rs.forEach(r => { cs.push(y - r * .88); y -= r * 1.62; });
    c.fillStyle = "rgba(70,90,130,.35)";
    c.beginPath(); c.ellipse(x + u * .6, base, rs[0] * 1.1, u * .28, 0, 0, TAU); c.fill();
    rs.forEach((r, i) => {
      const g = c.createRadialGradient(x - r * .4, cs[i] - r * .4, r * .1, x, cs[i], r * 1.05);
      g.addColorStop(0, "#fbfdff"); g.addColorStop(.6, "#dbe4f4"); g.addColorStop(1, "#9aaccb");
      c.fillStyle = g; c.beginPath(); c.arc(x, cs[i], r, 0, TAU); c.fill();
    });
    const hy = cs[2], hr = rs[2];
    c.fillStyle = "#1c1c26";
    for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(x, cs[1] - rs[1] * .4 + i * rs[1] * .42, u * .1, 0, TAU); c.fill(); }
    c.beginPath(); c.arc(x - hr * .33, hy - hr * .18, u * .09, 0, TAU); c.arc(x + hr * .33, hy - hr * .18, u * .09, 0, TAU); c.fill();
    for (let i = 0; i < 5; i++) { const a = .55 + i * .5; c.beginPath(); c.arc(x + Math.cos(a) * hr * .5, hy + hr * .2 + Math.sin(a) * hr * .3, u * .055, 0, TAU); c.fill(); }
    c.fillStyle = "#f07a22";
    c.beginPath(); c.moveTo(x, hy); c.lineTo(x + hr * 1.1, hy + hr * .18); c.lineTo(x, hy + hr * .26); c.closePath(); c.fill();
    c.fillStyle = "#b3202d";
    c.beginPath(); c.ellipse(x, hy + hr * .85, hr * .9, hr * .24, 0, 0, TAU); c.fill();
    const sw = Math.sin(t * 1.6) * hr * .08;
    c.beginPath(); c.moveTo(x + hr * .3, hy + hr * .9); c.lineTo(x + hr * .75 + sw, hy + hr * 2.1); c.lineTo(x + hr * .35 + sw, hy + hr * 2.1); c.lineTo(x + hr * .05, hy + hr * .95); c.fill();
    c.fillStyle = "#17171f";
    c.fillRect(x - hr * .8, hy - hr * .88, hr * 1.6, hr * .18);
    c.fillRect(x - hr * .5, hy - hr * 1.8, hr, hr * .95);
    c.fillStyle = "#b3202d"; c.fillRect(x - hr * .5, hy - hr * 1.15, hr, hr * .18);
    c.strokeStyle = "#4a3222"; c.lineWidth = u * .11; c.lineCap = "round";
    const my = cs[1] - rs[1] * .15;
    c.beginPath();
    c.moveTo(x - rs[1] * .9, my); c.lineTo(x - rs[1] * 1.9, my - rs[1] * .75);
    c.moveTo(x - rs[1] * 1.45, my - rs[1] * .4); c.lineTo(x - rs[1] * 1.7, my - rs[1] * .1);
    c.moveTo(x + rs[1] * .9, my); c.lineTo(x + rs[1] * 1.9, my - rs[1] * .45);
    c.stroke();
  }

  function deer(c, x, y, s, ph) {
    const leg = Math.sin(ph) * s * .35, gal = Math.sin(ph) * s * .05;
    y += gal;
    c.fillStyle = c.strokeStyle = "#3c2616"; c.lineCap = "round";
    c.beginPath(); c.ellipse(x, y, s * .9, s * .4, 0, 0, TAU); c.fill();
    c.lineWidth = s * .16;
    c.beginPath(); c.moveTo(x + s * .6, y - s * .15); c.lineTo(x + s * 1.05, y - s * .7); c.stroke();
    c.beginPath(); c.ellipse(x + s * 1.2, y - s * .75, s * .3, s * .19, -.3, 0, TAU); c.fill();
    c.strokeStyle = "#5a4630"; c.lineWidth = s * .07;
    c.beginPath(); c.moveTo(x + s * 1.1, y - s * .9); c.lineTo(x + s * .95, y - s * 1.4); c.moveTo(x + s * 1.02, y - s * 1.15); c.lineTo(x + s * 1.25, y - s * 1.25); c.stroke();
    c.strokeStyle = "#3c2616"; c.lineWidth = s * .11;
    c.beginPath();
    [[-.6, -1], [-.3, 1], [.4, -1], [.65, 1]].forEach(([dx, d]) => { c.moveTo(x + s * dx, y + s * .3); c.lineTo(x + s * dx + leg * d, y + s * .9 - Math.abs(leg) * .3); });
    c.stroke();
  }

  function santa(c, x, y, s) {
    y += Math.sin(t * 4) * s * .1;
    for (let i = 0; i < 30; i++) {
      const tx = x - s * (1.6 + i * .5), ty = y + s * .6 + Math.sin(t * 5 + i * .7) * s * .2;
      c.fillStyle = `rgba(255,236,170,${(.75 * (1 - i / 30)).toFixed(2)})`;
      c.beginPath(); c.arc(tx, ty, s * .07 * (1 - i / 40), 0, TAU); c.fill();
    }
    c.strokeStyle = "#8a6e2e"; c.lineWidth = 1;
    c.beginPath(); c.moveTo(x + s * .6, y); c.lineTo(x + s * 2.5, y - s * .15); c.lineTo(x + s * 4, y - s * .15); c.stroke();
    deer(c, x + s * 4, y - s * .15, s * .5, t * 9);
    deer(c, x + s * 2.5, y - s * .1, s * .5, t * 9 + 1.4);
    c.strokeStyle = "#b88f3a"; c.lineWidth = s * .09; c.lineCap = "round";
    c.beginPath(); c.moveTo(x - s * 1.4, y + s * .95); c.lineTo(x + s * .9, y + s * .95); c.quadraticCurveTo(x + s * 1.3, y + s * .95, x + s * 1.2, y + s * .5); c.stroke();
    c.beginPath(); c.moveTo(x - s * .8, y + s * .95); c.lineTo(x - s * .8, y + s * .6); c.moveTo(x + s * .5, y + s * .95); c.lineTo(x + s * .5, y + s * .6); c.stroke();
    c.fillStyle = "#9d1d29";
    c.beginPath(); c.moveTo(x - s * 1.3, y - s * .15); c.lineTo(x + s * 1.1, y - s * .15); c.quadraticCurveTo(x + s * 1.15, y + s * .65, x + s * .6, y + s * .7); c.lineTo(x - s * .9, y + s * .7); c.quadraticCurveTo(x - s * 1.4, y + s * .4, x - s * 1.3, y - s * .15); c.fill();
    c.fillStyle = "#d9ab45"; c.fillRect(x - s * 1.3, y, s * 2.4, s * .08);
    c.fillStyle = "#7a4e26"; c.beginPath(); c.ellipse(x - s * .85, y - s * .35, s * .45, s * .5, -.2, 0, TAU); c.fill();
    c.fillStyle = "#d6222f"; c.beginPath(); c.ellipse(x + s * .1, y - s * .3, s * .42, s * .5, 0, 0, TAU); c.fill();
    c.fillStyle = "#f0d0ac"; c.beginPath(); c.arc(x + s * .15, y - s * .95, s * .22, 0, TAU); c.fill();
    c.fillStyle = "#f4f4f4"; c.beginPath(); c.ellipse(x + s * .17, y - s * .8, s * .2, s * .17, 0, 0, Math.PI); c.fill();
    c.fillStyle = "#d6222f";
    c.beginPath(); c.moveTo(x - s * .1, y - s * 1.08); c.quadraticCurveTo(x + s * .15, y - s * 1.55, x - s * .35, y - s * 1.4); c.quadraticCurveTo(x - s * .15, y - s * 1.28, x + s * .38, y - s * 1.08); c.closePath(); c.fill();
    c.fillStyle = "#f4f4f4"; c.beginPath(); c.arc(x - s * .35, y - s * 1.4, s * .08, 0, TAU); c.fill();
    c.fillRect(x - s * .1, y - s * 1.12, s * .5, s * .09);
    glow(c, x, y, s * 3, "255,225,150", ".12");
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, .05); last = now; t += dt;
    const u = H / 62, shore = H * .57, cx = W * .5;

    // scene layer
    lx.clearRect(0, 0, W, H);
    bank(lx, cx, shore, u);
    snowman(lx, cx - u * 5.5, shore + u * .2, u * .95);
    const tr = tree(lx, cx + u * 4.2, shore + u * .1, u);
    // Santa flies through the open sky: arcs in from the distance, banks along his path, dips behind the cloud haze at both ends
    const SHOW_SANTA = false;
    const cycle = 28, p = (t % cycle) / cycle;
    if (SHOW_SANTA && p < .6) {
      const q = p / .6, s = H / 17.5 * (.8 + .2 * Math.sin(q * Math.PI));
      const x = -s * 10 + (W + s * 20) * q, y = H * .3 - Math.sin(q * Math.PI) * H * .12;
      const slope = -Math.cos(q * Math.PI) * Math.PI * H * .12 / .6 / (W + s * 20);
      lx.save();
      lx.globalAlpha = Math.min(1, Math.sin(q * Math.PI) * 3) * .88;
      lx.translate(x, y); lx.rotate(Math.atan(slope) * .8); lx.translate(-x, -y);
      santa(lx, x, y, s);
      lx.restore();
    }

    // atmospheric haze: distant objects are softened toward the fog colour
    lx.globalCompositeOperation = "source-atop";
    const hz = lx.createLinearGradient(0, shore - u * 14, 0, shore + u * 2);
    hz.addColorStop(0, "rgba(150,168,196,.1)"); hz.addColorStop(1, "rgba(150,168,196,.34)");
    lx.fillStyle = hz; lx.fillRect(0, 0, W, H);
    lx.globalCompositeOperation = "source-over";

    ctx.clearRect(0, 0, W, H);
    ctx.save();
    glassPath(ctx); ctx.clip();
    // lake reflection of the scene (rippled, faded)
    ctx.save();
    ctx.globalAlpha = .3;
    ctx.translate(0, shore * 2 + u * 1.4); ctx.scale(1, -1);
    const rows = 28, top = shore - u * 14;
    for (let i = 0; i < rows; i++) {
      const sy = top + (shore + u - top) * i / rows, sh = (shore + u - top) / rows + 1;
      const off = Math.sin(t * 1.6 + i * .8) * u * .15;
      ctx.globalAlpha = .32 * (1 - i / rows * .7);
      ctx.drawImage(ly, 0, sy * dpr, W * dpr, sh * dpr, off, sy, W, sh);
    }
    ctx.restore();
    ctx.globalAlpha = 1;
    ctx.drawImage(ly, 0, 0, W, H);
    // warm light from the tree on snow and water
    glow(ctx, cx + u * 4.2, shore, u * 9, "255,210,140", ".13");
    glow(ctx, cx + u * 4.2, shore + u * 4, u * 7, "255,200,130", ".07");
    // snowfall with depth
    for (const f of flakes) {
      f.y += f.v * dt; f.x += Math.sin(t * .8 + f.p) * 10 * dt * (.4 + f.z) - 5 * dt;
      if (f.y > H + 4) { f.y = -4; f.x = rand(0, W); }
      if (f.x < -4) f.x = W + 4;
      ctx.fillStyle = `rgba(255,255,255,${(.25 + f.z * .6).toFixed(2)})`;
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, TAU); ctx.fill();
    }
    // rain beads on the glass, drawn over the scenery so it reads as seen through the pane
    for (const d of drops) {
      d.y += d.v * dt; if (d.y > H) { d.y = -10; d.x = rand(0, W); }
      const g = ctx.createRadialGradient(d.x - d.r * .3, d.y - d.r * .3, 0, d.x, d.y, d.r);
      g.addColorStop(0, "rgba(255,255,255,.55)"); g.addColorStop(.7, "rgba(190,205,230,.12)"); g.addColorStop(1, "rgba(255,255,255,.35)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, TAU); ctx.fill();
    }
    // window bars sit in front of the scenery
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = "#000";
    const bw = Math.max(12, W * .0105);
    ctx.fillRect(W * .2495 - bw / 2, 0, bw, H);
    ctx.fillRect(W * .7493 - bw / 2, 0, bw, H);
    ctx.fillRect(0, H * .2395 - bw / 2, W, bw);
    ctx.restore();
  }

  function apply() {
    document.body.classList.toggle("xmas", on);
    btn.classList.toggle("on", on);
    btn.setAttribute("aria-pressed", String(on));
    cv.hidden = !on;
    cancelAnimationFrame(raf);
    if (on) { resize(); initFlakes(); last = performance.now(); raf = requestAnimationFrame(frame); }
  }

  btn.addEventListener("click", () => {
    on = !on;
    localStorage.setItem("window:xmas", on ? "1" : "0");
    apply();
  });
  addEventListener("resize", () => { if (on) { resize(); initFlakes(); } });
  apply();
})();
