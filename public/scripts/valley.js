// The painted valley stays still. Its cable car, balloons, birds and boat
// move along the same paths in the illustrated letter and on the covers.
export function renderValley(canvas, t, plate) {
  const { PI, sin, min, max, sqrt } = Math,
    clamp = (x) => max(0, min(1, x)),
    smooth = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t));
  const W = 2400,
    H = 1000,
    S = 1.5;
  let c;
  function path(d, fill, stroke, width = 1) {
    let p = new Path2D(d);
    if (fill) {
      c.fillStyle = fill;
      c.fill(p);
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = width;
      c.stroke(p);
    }
  }
  function line(x, y, a, b, w, col) {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(a, b);
    c.lineWidth = w;
    c.strokeStyle = col;
    c.stroke();
  }
  function rect(x, y, w, h, fill) {
    c.fillStyle = fill;
    c.fillRect(x, y, w, h);
  }
  function oval(x, y, rx, ry, col, angle = 0) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, angle, 0, PI * 2);
    c.fillStyle = col;
    c.fill();
  }
  function sun(x, y, r, col) {
    oval(x, y, r, r, col);
  }
  function ramp(x1, y1, x2, y2, colors) {
    let g = c.createLinearGradient(x1, y1, x2, y2);
    colors.forEach((v, i) =>
      Array.isArray(v) ? g.addColorStop(...v) : g.addColorStop(i / (colors.length - 1), v),
    );
    return g;
  }
  function at(x, y, s, fn) {
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    fn();
    c.restore();
  }
  function balloon(x, y, r, a, b) {
    at(x, y, r / 54, () => {
      for (let sign of [-1, 1]) line(sign * 28, 41, sign * 7, 87, 1.1, "#71311f");
      path("M-9 85H9L7 98H-7Z", "#523122");
      path("M-13 72C-29 49 -53 31 -53 -4C-53 -73 53 -73 53 -4C53 31 29 49 13 72Z", a);
      path("M-8 72C-21 35 -32 23 -32 -8C-32 -69 32 -69 32 -8C32 24 20 39 8 72Z", b);
      path("M-4 72C-11 38 -12 7 -12 -13C-12 -63 12 -63 12 -13C12 7 11 38 4 72Z", a);
      path("M1 -55C63 -55 74 9 13 72H3C34 13 35 -39 1 -55", "#65321e34");
      rect(-13, 70, 26, 6, "#582820");
    });
  }
  function cabin(x) {
    let t = (1100 - sqrt(1100 * 1100 - 628 * (x + 10))) / 314;
    let y = (1 - t) ** 2 * 311 + 2 * (1 - t) * t * 714 + t * t * 541;
    at(x, y, 1, () => {
      rect(-5, -3, 10, 9, "#171f20");
      path("M0 5V24H6V36", null, "#192428", 3.3);
      path("M-38 44L-21 34H22L36 42L43 86L20 97H-31L-42 85Z", "#c33719", "#2e3429", 2);
      rect(-37, 40, 70, 6, "#f58536");
      path("M-32 48H10V74H-36ZM16 49H31L35 72H16Z", "#123533");
      path("M-30 50H3L-32 67Z", "#7eac97");
      rect(-12, 46, 3, 29, "#d5541d");
      rect(-35, 80, 74, 3, "#ffc763");
      rect(-25, 94, 43, 4, "#232a23");
    });
  }
  function details(t) {
    c.save();
    c.scale(S, S);
    let m = smooth(t);
    cabin(501 + 157 * m);
    balloon(1055, 374 - 48 * m, 55, "#ac3121", "#ffe9b7");
    balloon(1146, 317 - 26 * m, 24, "#d45926", "#ffeead");
    balloon(938, 417 - 23 * m, 18, "#b74b26", "#f8db97");
    at(1384 + 112 * m, 788 + 1.6 * sin(t * 4 * PI), 1, () => {
      line(-70, 4, -43, 3, 1, "#faf0c3");
      line(-109, 7, -24, 8, 1.2, "#faf0c3b0");
      path("M-48 -4H46L33 8H-36Z", "#202c28");
      path("M-6 -102L-7 -13L-42 -12Q-15 -51 -6 -102", "#fff2c2");
      path("M-1 -89L0 -12H36Z", "#d74820");
      line(-4, 0, -4, -112, 2, "#192924");
      path("M-3 -111H-24L-3 -102Z", "#cf4e24");
      path("M-5 13L-32 14L-5 49Z", "#f8eab35b");
      path("M3 16L26 16L4 53Z", "#ee5a304d");
    });
    for (let [u, v, z] of [
      [260, 307, 1.1],
      [291, 278, 0.77],
      [321, 297, 0.78],
      [130, 369, 0.55],
      [161, 349, 0.62],
      [1272, 409, 0.85],
      [1310, 389, 0.66],
    ]) {
      let x = u + m * 154,
        y = v - m * 47,
        k = 6 + sin(t * 12 * PI + u) * 4;
      at(x, y, z, () =>
        path(
          "M-17 " +
            -k +
            "Q-5 " +
            (-k - 2) +
            " 0 1Q7 " +
            (-k - 4) +
            " 16 " +
            (-k - 3) +
            "Q6 " +
            -k +
            " 0 5Q-4 0 -17 " +
            -k,
          "#24352e",
        ),
      );
    }
    if (t > 0 && t < 1) {
      let a = clamp((t - 0.35) / 0.31);
      c.globalAlpha = sin(a * PI);
      let xx = 2294 - 485 * a,
        yy = 94 + 161 * a;
      line(xx, yy, xx + 102, yy - 34, 2, ramp(xx, yy, xx + 102, yy - 34, ["#fff6b8", "#fbeec100"]));
      sun(xx, yy, 3, "#fffada");
      c.globalAlpha = 1;
    }
    c.restore();
  }

  c = canvas.getContext("2d");
  c.setTransform(canvas.width / (W * S), 0, 0, canvas.height / (H * S), 0, 0);
  c.drawImage(plate, 0, 0, W * S, H * S);
  details(t);
}

export const reduced = matchMedia("(prefers-reduced-motion: reduce)");
export const plate = new Image();
plate.src = "/valley.webp";
export const painted = plate.decode().then(
  () => true,
  () => plate.naturalWidth > 0,
);

export function playPanorama(canvas, start, finish, time, advance = () => {}) {
  let frame = 0,
    ended = false,
    prev = -90;
  painted.then((ready) => {
    if (!ready || ended) return;
    const begin = performance.now();
    function paint(now) {
      if (ended || !canvas.isConnected || !canvas.offsetWidth) return;
      const k = reduced.matches ? 1 : Math.min(1, (now - begin) / time);
      if (now - prev > 34 || k === 1) {
        const phase = start + (finish - start) * k * k * (3 - 2 * k);
        renderValley(canvas, phase, plate);
        advance(phase);
        prev = now;
      }
      if (k < 1) frame = requestAnimationFrame(paint);
    }
    paint(begin);
  });
  return () => {
    ended = true;
    cancelAnimationFrame(frame);
  };
}

export function resetView() {
  document.querySelector("main").focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: "instant" });
}
