// The three home scenes share one set of drawing primitives. Generate the
// SVG at build time so the story is visible before any script runs.
const { sin } = Math;
const grain = '<div aria-hidden="true" class="surface"></div>';
const marks = { black: "/brand/meldgrove-mark-black.svg", white: "/brand/meldgrove-mark-white.svg" };
let serial = 0,
  rand;
const f = (n) => +n.toFixed(2),
  repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
function prng(s) {
  return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
}
const v = (view, body, cl = "", attrs = "") =>
  `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" class="${cl}" viewBox="${view}" ${attrs}>${body}</svg>`;
const attrs = (a, s, w, e) =>
  `fill="${a || "none"}" ${s ? 'stroke="' + s + '" stroke-width="' + w + '"' : ""} ${e}`;
const p = (d, a = "none", s = "", w = 1, e = "") => `<path d="${d}" ${attrs(a, s, w, e)}/>`;
const line = (x, y, u, z, c, w = 1, e = "") => p("M" + x + " " + y + "L" + u + " " + z, "none", c, w, e);
const r = (x, y, w, h, a, rx = 0, s = "", sw = 1, e = "") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" ${attrs(a, s, sw, e)}/>`;
const o = (x, y, d, a, s = "", sw = 1, e = "") => `<circle cx="${x}" cy="${y}" r="${d}" ${attrs(a, s, sw, e)}/>`;
const ell = (x, y, u, z, a, s = "", sw = 1, e = "") =>
  `<ellipse cx="${x}" cy="${y}" rx="${u}" ry="${z}" ${attrs(a, s, sw, e)}/>`;
const g = (a, tr = "", e = "") => `<g transform="${tr}" ${e}>${a}</g>`,
  at = (x, y, a, z = 1, angle = 0) => g(a, `translate(${x} ${y}) rotate(${angle}) scale(${z})`);
const defs = (a) => "<defs>" + a + "</defs>",
  clip = (s, a) => {
    let id = "cut" + serial++;
    return defs(`<clipPath id="${id}">${s}</clipPath>`) + g(a, "", `clip-path="url(#${id})"`);
  };
const grad = (id, colors, horiz = false) =>
  `<linearGradient id="${id}" ${horiz ? "" : 'x2="0%" y2="100%"'}>${colors.map((c, i) => `<stop offset="${f(i / (colors.length - 1))}" stop-color="${c}"/>`).join("")}</linearGradient>`;
const fir = (x, y, h, c) =>
  at(
    x,
    y,
    p(
      "M-1 0V-12H-24L-13 -23H-19L-10 -37H-17L-8 -50H-13L-5 -64H-9L-4 -73H-7L0 -100L7 -73H4L9 -64H5L13 -50H8L17 -37H10L19 -23H13L24 -12H1V0Z",
      c,
    ),
    h / 100,
  );
const woods = (x, y, w, n, h, c, s = 0) =>
  repeat(n, (i) => fir(f(x + (w * i) / n), f(y + (s * i) / n), f(h * (0.5 + rand() * 0.84)), c));
const bird = (x, y, k, col) => at(x, y, p("M-16 -5Q-4 -5 0 2Q5 -6 15 -7Q4 -2 0 6Q-6 -2 -16 -5", col), k);
const stroke = (d, c, w = 1, e = "") => p(d, null, c, w, 'stroke-linecap="round" stroke-linejoin="round" ' + e);

const ink = "#112f32",
  sun = "#ffde88",
  bone = "#fff3ce",
  copper = "#b54524",
  verm = "#e05729",
  ocean = "#17554e",
  signal = "#aff6d4",
  amber = "#efa737",
  sky = "#78c3b4",
  mahogany = "#652c26",
  wine = "#822e26";
const F = (c, s = "", d = 0, k = "") => g(s, "", 'class="' + c + '" style="--d:' + d + "s;" + k + '"');
const fill = (id) => "url(#" + id + ")";
const pathset = (arr) => arr.map(([d, c]) => p(d, c)).join("");
const ring = (x, y, n, col, w = 1, e = "") => o(x, y, n, "none", col, w, e);
const dash = (d, c, w = 1, pat = "5 6") => stroke(d, c, w, 'stroke-dasharray="' + pat + '"');
const radial = (n, x, y, draw) => repeat(n, (i) => at(x, y, draw(i), 1, (i * 360) / n));
function cabin(x, y, z, a = verm, b = bone) {
  return at(
    x,
    y,
    r(-37, -31, 68, 31, b) +
      r(0, -31, 31, 31, "#af754a") +
      p("M-42 -30L-17 -55H15L37 -30H-1L-18 -47L-35 -30Z", a) +
      r(-24, -19, 10, 19, ink) +
      r(-32, -23, 6, 8, ink) +
      r(-10, -23, 6, 8, ink) +
      r(9, -57, 8, 15, a) +
      r(5, -23, 8, 12, ink) +
      r(18, -23, 7, 12, ink),
    z,
  );
}
const ruled = (x, y, w, h, k, c) =>
  repeat(k, (i) => r(x, f(y + (i * h) / k), f(w * (i % 4 === 3 ? 0.6 : 0.94)), f((h / k) * 0.33), c, 1));
function letter(x, y, z = 1, rot = 0, c = bone, accent = verm) {
  return at(
    x,
    y,
    r(-41, -55, 86, 117, "#07192244", 3) +
      r(-43, -58, 86, 116, c, 2) +
      r(-33, -45, 15, 14, accent) +
      r(-12, -44, 34, 4, ink) +
      r(-12, -36, 25, 3, ink) +
      ruled(-32, -19, 70, 42, 6, "#3c5a51b3") +
      stroke("M-31 34l9 -9 -6 15 13 -9 5 5 12 -5", accent, 2) +
      o(24, 36, 9, accent),
    z,
    rot,
  );
}
const ticks = (rad, n, col = bone) =>
  radial(n, 0, 0, (i) => line(0, -rad, 0, -rad - (i % 5 ? 5 : 12), col, i % 5 ? 1 : 2.4));
const mark = (x, y, w, variant) =>
  `<image class="grove" x="${x}" y="${y}" width="${w}" height="${w}" href="${marks[variant]}"/>`;

function gear(x, y, rad, teeth, col, back, mode = "spin") {
  const body =
    radial(teeth, 0, 0, () => r(-6, -99, 12, 18, col, 1)) +
    ring(0, 0, 77, col, 19) +
    radial(6, 0, 0, () => r(-6, -75, 12, 65, col)) +
    o(0, 0, 27, col) +
    o(0, 0, 12, back) +
    ring(0, 0, 56, col, 2);
  return at(x, y, F(mode, body), rad / 100);
}
function face(x, y, k = 1, type = 0, flip = 1, tilt = 0) {
  const skin = ["#e78a56", "#975138", "#f5b16a", "#ac6344", "#d37b43"][type % 5],
    sh = ["#a7482f", "#71302b", "#b9592e", "#5c3229", "#883d2a"][type % 5],
    hair = ["#35222a", "#222631", "#65322a", "#30222b", "#112d31"][type % 5];
  let fore =
    pathset([
      ["M-29 34L-40 76L6 96L14 38Z", sh],
      ["M-22 -36Q14 -61 37 -32L42 -8L55 7L44 11L43 24L38 38Q36 45 26 45L3 41L-24 19L-31 3Z", skin],
      ["M36 -31L41 -9L55 7L45 8L36 -5Z", "#ffcb797a"],
      ["M18 -6L35 -7L34 -10L25 -11Z", hair],
      ["M42 20L30 20L40 23Z", sh],
    ]) + ell(30, -1, 1.85, 2.4, hair);
  const cut = [
    p("M-27 53C-53 44 -64 4 -52 -20C-43 -67 33 -74 40 -27Q17 -34 0 -3L-10 5L-13 22L-7 32Z", hair) +
      o(-47, -38, 27, hair) +
      o(-61, -26, 15, hair) +
      stroke("M-55 -13Q-32 -22 -32 -51", amber, 4),
    p("M-21 25Q-48 21 -49 -15T-7 -54Q30 -59 38 -34L13 -20L-6 8L-11 23Z", hair) +
      repeat(11, (i) => o(-43 + i * 7.7, f(-22 - 17 * sin(i * 0.27)), 12 + (i % 3) * 2, hair)) +
      p("M38 16L26 19L13 24L-7 10L0 32L13 48L38 49L45 24L34 24Z", hair),
    p("M38 -26Q20 -23 2 -8L-7 19L-16 35L-5 50L-42 64L-52 2Q-62 -40 -18 -54Q30 -67 38 -26Z", hair) +
      p("M-57 -6Q-75 -62 -22 -69Q26 -78 46 -37L-9 -24Z", verm) +
      at(
        -4,
        -23,
        r(-61, -10, 118, 20, copper, 4) +
          repeat(17, (i) => line(i * 6.6 - 57, -8, i * 6.6 - 57, 7, lighten(), 1.25)),
        1,
        -14,
      ),
    p("M-40 44Q-65 -12 -39 -37Q4 -76 38 -30L15 -19L4 23L-9 12L-16 49Z", hair) +
      p("M-33 10Q-69 -20 -73 30L-90 77Q-43 73 -33 32Z", hair) +
      stroke("M-51 -12L-40 11", sun, 6),
    p("M-38 36Q-73 -14 -26 -44L44 -41L19 -15L-2 2L-10 32Z", hair) +
      p("M-55 -12Q-60 -55 -13 -61Q19 -62 35 -41L73 -33L65 -25L15 -28Z", amber) +
      stroke("M-27 -22Q-27 -45 -10 -60", copper, 2),
  ][type % 5];
  function lighten() {
    return "#ffb65c";
  }
  return at(
    x,
    y,
    g(
      fore +
        cut +
        ell(-4, 8, 6.8, 9.5, skin) +
        stroke("M-6 8Q0 3 -1 11", sh, 1.6) +
        (type % 3 === 0 ? o(-3, 19, 3.8, sun) : "") +
        (type % 2 ? stroke("M-4 -1L44 -4L42 11L26 11L22 -3", ink, 3) : ""),
      "scale(" + flip + " 1)",
    ),
    k,
    tilt,
  );
}
function reader(x, y, z = 1, type = 0, flip = 1, shirt = verm, tilt = 0) {
  return at(
    x,
    y,
    g(
      F("survey", face(0, 0, 1, type, 1, tilt)) +
        p("M-50 38L9 70L30 97L51 218L-142 224L-117 124L-103 91Z", shirt) +
        p("M-44 34L12 60L17 78L-63 56Z", sun) +
        p("M-70 66L-32 84L-99 173L-107 216L-141 218L-114 115Z", "#1722293d") +
        p("M14 74L28 85L47 157L26 118Z", "#ffdd8e56") +
        stroke("M-62 111Q-32 89 -22 121L8 204", "#1a2e3b68", 3),
      "scale(" + flip + " 1)",
    ),
    z,
  );
}

function palm() {
  return (
    pathset([
      [
        "M-370 98L-188 26L-70 -16L27 -8L89 -43Q113 -53 98 -32L63 1L96 0L175 -54Q196 -63 186 -43L114 31L71 53L8 80L-136 74L-361 170Z",
        "#db7642",
      ],
      ["M-228 44L-93 2L33 13L69 -2L116 -49Q127 -52 127 -42L92 9L55 36L-16 34L-134 69L-243 112Z", "#e88b4b"],
      [
        "M-185 26L-85 -23L-41 -42L-15 -42L48 -26Q63 -16 44 -10L0 -16L-20 -7L12 3L40 12L103 -3L163 -44Q201 -62 172 -32L113 18L41 49L-74 49Z",
        "#ffb96a",
      ],
      ["M-350 71L-196 19L-171 102L-324 177Z", bone],
      ["M-925 144L-222 14L-190 133L-370 208L-925 311Z", verm],
      ["M-233 57L-205 134L-442 190Z", copper],
    ]) +
    o(-233, 96, 7, sun) +
    stroke("M-47 -40L-13 -33L18 -22M-91 8L-39 6L20 26L58 21M-63 25L14 47", "#d56a3e", 2.4)
  );
}
function mechanism() {
  const wing = F(
    "wing",
    repeat(10, (i) =>
      at(
        0,
        0,
        p("M0 0Q-40 -114 -20 -183Q19 -150 0 0", i % 2 ? "#6bad9266" : "#71d8af66", signal, 1.75) +
          stroke("M0 0L-18 -175", signal, 1.2),
        0.95 - i * 0.034,
        12 + i * 7,
      ),
    ),
  );
  return (
    p("M-63 31L-168 99L-60 66L-181 150L-13 72Z", ocean, signal, 2) +
    g(wing, "scale(-.85 .79) rotate(34)") +
    p("M-110 74Q-78 3 -32 -8Q-12 -80 53 -56Q88 -42 84 -19L194 -16L84 -9Q34 80 -110 74", ink, sun, 2.5) +
    p("M-80 69Q24 63 58 13Q36 67 -80 69", amber) +
    o(47, -24, 14, sun) +
    o(48, -23, 10, ink) +
    o(51, -25, 4, bone) +
    gear(-18, 34, 31, 14, sun, ink) +
    gear(24, 12, 20, 11, "#eb8850", ink, "reverse") +
    at(-26, 12, wing, 1, -71)
  );
}
function origami(x, y, z, rot, c) {
  return at(
    x,
    y,
    F(
      "paperbird",
      p("M-105 27L-20 -7L47 -8L14 17Z", c) +
        p("M-19 0L-73 -81L9 -28L24 0Z", "#d89649") +
        p("M-21 -2L62 -103L35 2L8 22Z", bone) +
        p("M36 -4L74 -51L95 -29L75 -35L39 26L11 19Z", c) +
        p("M36 -3L61 -103L14 17Z", "#b48b5c") +
        repeat(6, (j) => line(4 + j * 4, -20 - j * 4, 24 + j * 3, -41 - j * 4, ink, 1.3)) +
        mark(-4, -10, 17, "black"),
      -z * 4.3,
    ),
    z,
    rot,
  );
}

function drawingHand(digital = false) {
  const skin = digital ? "#277e79" : "#e38a4c",
    mid = digital ? "#145853" : "#bc512e",
    lo = digital ? "#113d42" : "#8c3527";
  const a = "M-335 -17L-201 -62L-128 -101L-74 -110L-13 -82L5 -47L-15 -28L-41 -9L-76 6L-129 25L-205 26L-317 52Z";
  const hand =
    p(a, skin) +
    p("M-291 39L-187 -6L-92 -25L-65 -43L-14 -59L-13 -16L-63 7L-134 31H-207L-307 56Z", mid) +
    p("M-145 -44L-102 -41L-65 -59L-35 -60L-22 -41L-42 -19L-55 -8L-81 -9Z", lo) +
    (digital
      ? clip(
          p(a, "white"),
          repeat(18, (i) => line(-332 + i * 21, -139, -252 + i * 21, 50, "#cffff0a3", 1.45)) +
            repeat(10, (i) => line(-321, i * 17 - 91, 38, i * 17 - 151, "#bbfbe286", 1.55)) +
            repeat(14, (i) => o(-257 + i * 17, -23 + 18 * sin(i), 3, signal)),
        )
      : "") +
    at(
      -10,
      -20,
      p("M-11 -252H11V-9L0 22L-11 -9Z", digital ? signal : ink) +
        r(-10, -232, 5, 220, digital ? bone : sky) +
        r(-11, -255, 22, 17, digital ? sky : verm, 2) +
        r(-11, -238, 22, 10, sun) +
        p("M-11 -9H11L0 23Z", digital ? sky : "#ffce81") +
        p("M0 23L-3 13H3Z", ink),
      1,
      -30,
    ) +
    p("M-123 -85L-79 -113L-13 -90L12 -65Q18 -49 4 -46L-23 -66L-71 -73L-81 -63Z", skin) +
    p("M-116 -26L-54 -26L-19 -48Q4 -55 0 -35L-17 -12L-48 5L-81 19Z", skin) +
    p("M-20 -44Q-7 -50 -4 -43L-11 -34H-21Z", digital ? signal : "#ffcf94") +
    (digital
      ? stroke(
          "M-121 -85L-79 -113L-13 -90L12 -65Q18 -49 4 -46L-23 -66L-71 -73M-116 -26L-54 -26L-19 -48Q4 -55 0 -35L-17 -12L-48 5L-81 19",
          signal,
          1.8,
        ) +
        stroke("M-78 -112L-70 -74L-45 -99L-22 -66L-13 -90M-80 -23L-48 3L-54 -26L-20 -12L-18 -47", signal, 1.3) +
        o(-70, -74, 3, signal) +
        o(-48, 3, 3, signal)
      : stroke("M-131 -71L-78 -98L-63 -92M-87 -35L-69 -27L-40 -41", mid, 2.1)) +
    p("M-238 61L-195 50L-214 -65L-261 -59Z", digital ? signal : bone) +
    p("M-622 -24L-249 -72L-217 69L-566 170Q-693 199 -678 74Z", digital ? "#185553" : verm) +
    p("M-677 85Q-653 129 -559 98L-234 16L-217 69L-566 170Q-687 200 -677 85Z", digital ? "#103535" : copper) +
    (digital
      ? repeat(10, (i) =>
          stroke("M-" + (250 + i * 17) + " " + (-71 + i * 6) + "l32 " + (135 + i * 2), "#9debe493", 1.7),
        )
      : o(-244, 34, 8, sun));
  return hand;
}

// The same drawing appears as a pencil sketch, a study, and a built span.
function crossing(mode) {
  const built = mode === "stone",
    rough = mode === "rough",
    span = 440,
    rise = 87,
    bed = 103;
  const pencil = rough ? "#ba4a28" : built ? "#183f3b" : "#136b64",
    second = built ? "#d4884e" : "#c44c28";
  const curve = "q" + span / 2 + " " + -2 * rise + " " + span + " 0",
    rail = "M0 " + bed + curve;
  const truss =
    (built ? p(rail + "v17q-" + span / 2 + " " + -2 * rise + " -" + span + " 0Z", "#103932") : "") +
    (rough
      ? ""
      : repeat(20, (i) => {
          const u = i / 20;
          return line(span * u, 0, span * u, f(bed - 4 * rise * u * (1 - u)), pencil, built ? 4 : 1.55);
        })) +
    stroke(rail, pencil, rough ? 5.3 : built ? 11 : 4.7, 'class="inkpath" pathLength="1"') +
    (rough ? "" : stroke("M0 " + (bed + 7) + curve, pencil, 1.8));
  return (
    truss +
    line(-15, 0, 457, 0, pencil, built ? 10 : 4.5) +
    (rough
      ? ""
      : line(-14, -10, 456, -10, second, 2.4) + repeat(44, (i) => line(i * 10, -10, i * 10, -2, second, 1.5))) +
    (built || rough
      ? ""
      : repeat(2, (i) => ring(i * 440, 103, 7, second, 2.5) + line(i * 440, -26, i * 440, 120, second, 1.5)) +
        dash("M-25 103H470M220 -27V119", second, 1.3, "4 4"))
  );
}
function bodyPlate() {
  return (
    p("M-101 70Q-62 -14 -15 -3L29 29L6 46L-40 65Z", "#237f74", sun, 2) +
    repeat(6, (i) => stroke("M-" + (84 - i * 9) + " 62l61 -45", signal, 1.5)) +
    o(-14, 17, 4, sun) +
    line(-16, 17, -12, 17, ink, 1.4)
  );
}
function deskClock(x, y, z) {
  return at(
    x,
    y,
    o(4, 6, 63, "#071e21") +
      o(0, 0, 63, "#a46239") +
      ring(0, 0, 57, ink, 6) +
      o(0, 0, 54, bone) +
      ticks(39, 60, mahogany) +
      stroke("M-21 -12L0 0L17 -34", ink, 4.7) +
      F("clockneedle", line(0, 8, 0, -45, verm, 1.65)) +
      o(0, 0, 4, copper),
    z,
    -1,
  );
}
function bookStack(x, y, w) {
  return at(
    x,
    y,
    repeat(4, (j) => {
      let c = [ocean, "#c05d32", "#1c4641", "#ca8a43"][j],
        a = w - [0, 19, 11, 45][j],
        offset = [4, 25, -2, 15][j];
      return at(
        offset,
        -j * 24,
        r(0, -24, a, 24, c, 4) +
          r(14, -20, a - 15, 16, j % 2 ? "#e4ad68" : "#ffda96", 1) +
          repeat(3, (i) => line(17, -16 + i * 4, a - 2, -16 + i * 4, "#65361e52", 0.8)) +
          r(0, -24, 24, 24, c, 3) +
          r(7, -24, 3, 24, sun) +
          r(13, -24, 1, 24, sun),
      );
    }),
  );
}
function windowView() {
  const arch = "M581 487V325A246 225 0 0 1 1073 325V487Z";
  const daylight =
    r(546, 69, 550, 450, fill("skydusk")) +
    o(795, 287, 100, "#ffecb4") +
    F(
      "mist",
      repeat(11, () =>
        r(551 + rand() * 452, 175 + rand() * 162, 25 + rand() * 126, rand() * 3 + 0.6, "#fff2c760", 2),
      ),
    ) +
    p("M550 346L630 292L669 312L742 277L790 316L880 281L981 321L1120 277V495H550Z", "#c46c4c") +
    p("M545 298L621 332L660 320L744 357L844 320L919 345L1036 273L1112 331V490H545Z", "#78464b") +
    p("M540 359L684 330L781 377L943 344L966 360L1118 314V498H555Z", "#3c5a54") +
    p("M576 355L641 344L758 383L857 389L1100 332V496H576Z", "#1d4b47") +
    r(557, 391, 565, 123, "#599981") +
    repeat(62, () => r(568 + rand() * 497, 392 + rand() * 97, 6 + rand() * 51, 1.5, "#ffdda180", 1)) +
    repeat(20, () => r(791 + rand() * 61 - 40, 392 + rand() * 67, 9 + rand() * 24, 2.1, "#ffdd8f", 1)) +
    woods(577, 458, 173, 25, 72, "#133538", 14) +
    woods(944, 466, 144, 26, 69, "#123b39", -35) +
    p("M554 430L638 413L789 476L912 463L1080 398L1099 500H566Z", ink) +
    repeat(9, (i) => r(951 + i * 14, 448 - i * 5 + rand() * 7, 4.6, 6, sun)) +
    F(
      "geese",
      bird(748, 219, 0.75, "#724334") + bird(770, 205, 0.57, "#724334") + bird(729, 198, 0.48, "#724334"),
    );
  return (
    p(arch, "#0e2427", "#0d2325", 40) +
    p(arch, "none", "#a15c37", 14) +
    clip(p(arch, "white"), daylight) +
    line(859, 97, 859, 479, "#192e2a", 11) +
    line(865, 105, 865, 479, "#be6c36", 2) +
    line(580, 375, 1072, 375, "#172e2b", 12) +
    line(580, 368, 1072, 368, "#e39853", 2) +
    r(551, 465, 557, 23, "#0b2125", 2) +
    r(547, 465, 562, 6, "#9b5836", 1)
  );
}
function evening() {
  const back =
    defs(grad("skydusk", ["#ee7855", "#ffbd6a", "#f7a155"]) + grad("table", ["#a54b2b", "#bf6738", "#703423"])) +
    windowView() +
    deskClock(1121, 146, 0.59);
  const desktop =
    r(-2400, 499, 6000, 126, fill("table")) +
    repeat(73, () => {
      let x = rand() * 1210,
        y = 500 + rand() * 119;
      return line(x, y, x + 44 + rand() * 210, y + rand() * 2, "#ffd47d2e", 0.9 + rand() * 1.7);
    }) +
    r(-2400, 611, 6000, 6, "#5d3025");
  const items =
    ell(171, 543, 245, 13, "#6e292c88") +
    bookStack(41, 542, 200) +
    at(
      159,
      448,
      r(-34, -63, 68, 63, "#e19740", 8) +
        ring(36, -36, 20, "#e19740", 10) +
        ell(0, -62, 34, 8, bone) +
        ell(0, -62, 29, 5, "#4e3029") +
        mark(-16, -49, 32, "black"),
      0.96,
    ) +
    at(
      345,
      535,
      repeat(4, (i) => at(i * 4, -i * 6, g(letter(0, 0, 1.25, 89), "scale(1.34 .55)"), 1, -i * 4)),
    ) +
    at(
      459,
      580,
      r(-28, -20, 119, 7, ink, 2) + p("M91 -20L102 -17L91 -13", sun) + r(-26, -20, 12, 7, verm),
      1,
      -7,
    ) +
    at(
      1130,
      561,
      ell(2, -1, 57, 8, "#74302595") +
        repeat(7, (i) =>
          at(
            0,
            -30,
            r(-5, -132, 10, 112, [sun, verm, ink, "#cc9e58", signal, "#c26334", ink][i]) +
              p("M-5 -132L0 -148L5 -132", bone) +
              p("M-2 -143L0 -148L2 -143", ink),
            0.62 + rand() * 0.45,
            11 * i - 31,
          ),
        ) +
        r(-38, -81, 76, 82, ocean, 6) +
        r(-41, -80, 82, 9, sky, 1) +
        mark(-16, -55, 32, "white"),
    );
  const notebooks =
    ell(889, 586, 208, 19, "#55282488") +
    at(
      880,
      536,
      g(
        p("M-172 -35L-16 -23L6 -11L160 -47L182 42L7 81L-169 55Z", "#6e2d27") +
          repeat(4, (i) =>
            at(0, -i * 3, p("M-165 -32L0 -26L154 -44L172 35L1 71L-162 50Z", i % 2 ? "#fadc99" : "#b4844e")),
          ) +
          p("M-148 -51Q-46 -60 3 -32Q66 -77 148 -65L170 21L3 57L-163 34Z", bone) +
          line(3, -32, 3, 57, "#b37b4c", 2.2) +
          ruled(20, -32, 79, 22, 4, "#495f56") +
          at(-73, 2, crossing("rough"), 0.46, -4) +
          stroke("M19 11L31 8L43 14L57 10L78 11L121 23", ocean, 2.3) +
          stroke("M-9 49Q-3 72 -32 103", verm, 6),
        "scale(1 .82)",
      ),
      1.04,
      -3,
    );
  const person =
    at(666, 334, F("sketcher", reader(0, 0, 1, 3, 1, verm, 12)), 1.43) +
    stroke("M605 487L601 580L670 552", copper, 78, 'stroke-linecap="round" stroke-linejoin="round"') +
    stroke("M617 486L612 568", "#ea652e", 74, 'stroke-linecap="round"') +
    at(841, 543, F("write", drawingHand()), 0.393, -2);
  const note = at(
    -3,
    6,
    r(-49, 0, 98, 61, "#a16a38", 2) +
      r(-49, -2, 98, 60, "#fff4d5", 2) +
      stroke("M-49 57L0 21L49 57", "#d0a669", 2) +
      p("M-49 -1L0 37L49 -1Z", "#f3d399") +
      o(0, 31, 9, verm) +
      mark(-5, 25, 10, "white"),
    0.7,
    7,
  );
  const assistant = at(
    985,
    288,
    F("humming", g(mechanism() + bodyPlate(), "rotate(-18) scale(-1 1)") + at(-188, 39, note, 0.92, 1)),
    0.847,
  );
  return back + desktop + items + notebooks + person + assistant;
}

function bookStudy() {
  const margin = repeat(3, (j) => r(0, j * 6, 39 + (j % 2) * 13, 1.9, ink, 0.5));
  const boards = "M-10 12Q112 -12 255 20Q382 -25 521 -3L548 255Q409 234 273 284L253 284Q136 238 -32 267Z";
  const pagePath = "M2 0Q147 -25 255 16Q370 -27 512 -9L534 236Q411 213 263 263Q144 221 -21 246Z";
  const flyleaf =
    p(boards, "#061c28") +
    at(0, -8, p(boards, "#ad4028")) +
    repeat(5, (i) => at(0, 13 - i * 3.4, p(pagePath, i % 2 ? "#bc894e" : "#f8db9b"))) +
    p(pagePath, fill("spine"));
  const graph =
    repeat(13, (j) => line(31, j * 12 + 56, 483, j * 12 + 56, "#97553332", 1.2)) +
    repeat(38, (j) => line(35 + j * 12, 56, 35 + j * 12, 207, "#97553332", 0.88));
  const technical =
    at(39, 77, crossing("study")) +
    stroke("M39 184L98 186L114 178L177 191L230 180L331 174L393 184L484 181", ocean, 1.45) +
    repeat(14, () =>
      line(39 + rand() * 399, 191 + rand() * 8, 55 + rand() * 398, 191 + rand() * 7, "#3782785c", 1),
    ) +
    line(36, 214, 209, 214, "#b97453", 1.5) +
    line(36, 210, 36, 218, "#b97453", 2) +
    line(209, 210, 209, 218, "#b97453", 2) +
    stroke("M379 211l14 -7 -8 12 20 -10 -4 9 12 -5 19 3 19 -3", copper, 2.1);
  return (
    flyleaf +
    graph +
    technical +
    mark(29, 13, 22, "black") +
    at(59, 16, margin) +
    at(424, 14, margin) +
    ring(483, 24, 16, copper, 2.7) +
    p("M476 28L483 14L490 28L483 25Z", copper) +
    stroke("M255 16L263 263", "#8151325c", 1.7) +
    p("M257 263L270 260L282 315L272 308L266 318Z", verm) +
    stroke("M258 263L270 260", wine, 3)
  );
}
function cartography() {
  const backdrop =
    defs(
      grad(
        "spine",
        [
          "#ffedc5",
          "#fff5d5",
          "#ffefbf",
          "#ffedc7",
          "#efd8a7",
          "#aa774b",
          "#e2c99b",
          "#fff1c8",
          "#fff5d7",
          "#fff2c8",
          "#ffedbe",
        ],
        true,
      ),
    ) +
    p("M535 46A48 48 0 1 1 461 103A46 46 0 0 0 535 46", "#ffe8a6") +
    repeat(40, () => o(39 + rand() * 547, 15 + rand() * 267, 0.55 + rand() * 1.08, "#fff2bdaa")) +
    dash("M19 285C180 251 158 94 292 147S372 248 533 144Q568 118 591 125", "#cfe6cf7a", 1.6, "4 7") +
    dash("M368 19C266 50 86 66 137 168S355 131 455 296", "#cfe6cf62", 1.6, "4 7");
  const flock =
    F("sortie first-bird", origami(120, 186, 0.89, 5, signal)) +
    F("sortie second-bird", origami(325, 142, 1.04, -7, bone)) +
    F("sortie third-bird", origami(479, 196, 0.74, 12, sun));
  const atlas = v(
    "0 0 640 590",
    backdrop +
      F("returning", flock) +
      at(60, 273, bookStudy(), 1, -3.6) +
      at(
        525,
        537,
        r(-100, -6, 192, 12, verm, 2) +
          r(-100, -6, 12, 12, ink, 2) +
          r(-87, -6, 6, 12, sun) +
          r(-77, -3, 169, 2, "#ffb063") +
          p("M92 -6L114 0L92 6", bone) +
          p("M108 -2L116 0L108 2", ink),
        1,
        -22,
      ),
    "study",
  );
  return '<div class="folding">' + atlas + grain + "</div>";
}
function river() {
  // Continue the ridges outside the viewBox for screens wider than the central illustration.
  const slope =
    p(
      "M-2400 260L-980 370L-745 295L-595 360L-447 279L-386 323L-349 301L-210 378L-145 342L-29 407" +
        "L15 365L55 385L91 373L160 385L234 340L296 368L333 350L411 394L543 308L632 366L700 324L791 351L864 309L905 331L1008 271L1060 310L1097 295L1224 360" +
        "L1318 314L1360 329L1493 258L1658 354L1780 297L1850 340L2022 271L2231 367L3600 230V650H-2400Z",
      "#e29059",
    ) +
    p(
      "M-2400 436L-965 325L-591 423L-490 353L-390 392L-269 315L-173 382L-134 369L-16 414" +
        "L90 397L175 375L274 423L385 379L438 390L549 354L620 379L722 348L903 401L1010 351L1175 304L1244 306" +
        "L1345 365L1468 328L1580 382L1742 296L1935 395L2035 349L2194 386L3600 305V650H-2400Z",
      "#ad6350",
    ) +
    p(
      "M-2400 337L-1030 420L-814 335L-702 379L-625 368L-458 430L-204 355L-123 393L-17 353" +
        "L82 423L133 405L170 419L223 393L313 430L375 405L456 418L589 359L670 393L804 414L921 369L997 387L1117 332L1232 339" +
        "L1418 414L1597 332L1682 377L1792 357L1918 421L2105 320L2280 394L3600 347V650H-2400Z",
      "#55746a",
    ) +
    p(
      "M-2400 425L-950 368L-684 453L-530 372L-357 433L-170 407L-123 421L-24 389" +
        "L69 422L145 410L263 458L335 448L399 475L528 436L603 452L744 384L843 437L932 389L1020 412L1210 357" +
        "L1375 386L1518 437L1631 388L1743 440L1940 363L2117 440L2301 374L3600 451V650H-2400Z",
      "#31635a",
    ) +
    woods(-10, 471, 174, 44, 55, "#1b4e47", 24) +
    woods(535, 510, 290, 60, 55, "#1b4e47", -67) +
    r(0, 485, 1200, 164, "#65a796") +
    repeat(123, () =>
      r(60 + rand() * 665, 487 + rand() * 136, 8 + rand() * 64, 0.6 + rand() * 1.8, "#fff4bf72", 0.65),
    );
  const banks =
    at(108, 416, crossing("stone"), 0.873) +
    p(
      "M-2400 476L-921 416L-617 484L-390 398L-252 455L-15 396L70 417L115 411L148 501L115 519L56 524L-13 549H-2400ZM449 504L483 417L572 399L637 361L699 495L524 511Z",
      "#133e38",
    ) +
    p("M-128 440L-7 423L80 424L111 461L119 490L53 455L-7 451ZM468 494L496 425L602 398L526 455Z", "#235149") +
    woods(-10, 427, 107, 21, 59, "#143b35", -10) +
    woods(515, 435, 172, 26, 55, "#143b35", -48) +
    cabin(568, 419, 0.65, copper, bone) +
    cabin(530, 428, 0.41, copper, bone) +
    p(
      "M-2400 353L-988 500L-731 394L-376 499L-229 460L-18 491" +
        "L128 542L242 569L376 586L626 558L854 467L1030 482L1226 406" +
        "L1532 488L1750 404L1910 468L2114 388L3600 498V650H-2400Z",
      "#103831",
    ) +
    woods(1076, 573, 152, 20, 127, "#113732", -48) +
    p(
      "M-2400 500L-937 410L-673 524L-512 481L-368 535L-210 498L-10 528" +
        "L331 605L624 566L976 615L1221 514" +
        "L1363 474L1652 533L1900 487L2085 541L2262 482L3600 429V650H-2400Z",
      "#0a2928",
    ) +
    woods(0, 591, 199, 22, 93, "#0a2928", 30) +
    woods(1096, 625, 134, 19, 114, "#0a2928", -59);
  return slope + banks;
}
function sunrise() {
  const sky =
    defs(grad("morning", ["#fff2ce", "#ffde9e", "#fdae63", "#f18c50"])) +
    r(-2400, 0, 6000, 650, fill("morning")) +
    o(849, 276, 204, "#fff4c9") +
    F(
      "mist",
      repeat(21, () =>
        r(rand() * 1170, 278 + rand() * 143, 16 + rand() * 167, rand() * 3.2 + 0.63, "#fff6d47f", 1.5),
      ),
    ) +
    F(
      "geese",
      bird(487, 291, 0.92, "#8e4e36") + bird(516, 272, 0.63, "#8e4e36") + bird(540, 277, 0.52, "#8e4e36"),
    );
  const diagram =
    at(850, 251, ring(0, 0, 203, "#9b592d66", 1.7) + ticks(186, 100, "#996136aa")) +
    at(841, 242, F("humming", mechanism() + bodyPlate()), 1.12, -6);
  return (
    sky +
    F("valleyBanks", river()) +
    diagram +
    F("palm", at(862, 453, palm(), 1.18, -4)) +
    r(0, 623, 1200, 20, "#0a2928")
  );
}
function landscape(morning) {
  rand = prng(morning ? 118 : 254);
  return v("0 0 1200 " + (morning ? "623" : "615"), morning ? sunrise() : evening(), "terrain");
}

export function illustrate() {
  serial = 0;
  const dusk = landscape(false) + grain;
  const morning = landscape(true) + grain;
  return { dusk, morning, sketch: cartography() };
}
