const ART = {
  " ": "00000/00000/00000/00000/00000/00000/00000",
  "!": "00100/00100/00100/00100/00100/00000/00100",
  "#": "01010/01010/11111/01010/11111/01010/01010",
  "%": "11001/11010/00010/00100/01000/01011/10011",
  "'": "00100/00100/00000/00000/00000/00000/00000",
  "(": "00010/00100/01000/01000/01000/00100/00010",
  ")": "01000/00100/00010/00010/00010/00100/01000",
  "*": "00000/10101/01110/11111/01110/10101/00000",
  "+": "00000/00100/00100/11111/00100/00100/00000",
  ",": "00000/00000/00000/00000/01100/00100/01000",
  "-": "00000/00000/00000/11111/00000/00000/00000",
  ".": "00000/00000/00000/00000/00000/01100/01100",
  "/": "00001/00001/00010/00100/01000/10000/10000",
  "0": "01110/10001/10011/10101/11001/10001/01110",
  "1": "00100/01100/00100/00100/00100/00100/01110",
  "2": "01110/10001/00001/00010/00100/01000/11111",
  "3": "11111/00010/00100/00010/00001/10001/01110",
  "4": "00010/00110/01010/10010/11111/00010/00010",
  "5": "11111/10000/11110/00001/00001/10001/01110",
  "6": "00110/01000/10000/11110/10001/10001/01110",
  "7": "11111/00001/00010/00100/01000/01000/01000",
  "8": "01110/10001/10001/01110/10001/10001/01110",
  "9": "01110/10001/10001/01111/00001/00010/01100",
  ":": "00000/01100/01100/00000/01100/01100/00000",
  "<": "00010/00100/01000/10000/01000/00100/00010",
  "=": "00000/00000/11111/00000/11111/00000/00000",
  ">": "01000/00100/00010/00001/00010/00100/01000",
  "?": "01110/10001/00001/00010/00100/00000/00100",
  "A": "01110/10001/10001/11111/10001/10001/10001",
  "B": "11110/10001/10001/11110/10001/10001/11110",
  "C": "01110/10001/10000/10000/10000/10001/01110",
  "D": "11110/10001/10001/10001/10001/10001/11110",
  "E": "11111/10000/10000/11110/10000/10000/11111",
  "F": "11111/10000/10000/11110/10000/10000/10000",
  "G": "01110/10001/10000/10111/10001/10001/01111",
  "H": "10001/10001/10001/11111/10001/10001/10001",
  "I": "01110/00100/00100/00100/00100/00100/01110",
  "J": "00111/00010/00010/00010/00010/10010/01100",
  "K": "10001/10010/10100/11000/10100/10010/10001",
  "L": "10000/10000/10000/10000/10000/10000/11111",
  "M": "10001/11011/10101/10101/10001/10001/10001",
  "N": "10001/11001/10101/10011/10001/10001/10001",
  "O": "01110/10001/10001/10001/10001/10001/01110",
  "P": "11110/10001/10001/11110/10000/10000/10000",
  "Q": "01110/10001/10001/10001/10101/10010/01101",
  "R": "11110/10001/10001/11110/10100/10010/10001",
  "S": "01111/10000/10000/01110/00001/00001/11110",
  "T": "11111/00100/00100/00100/00100/00100/00100",
  "U": "10001/10001/10001/10001/10001/10001/01110",
  "V": "10001/10001/10001/10001/10001/01010/00100",
  "W": "10001/10001/10001/10101/10101/11011/10001",
  "X": "10001/10001/01010/00100/01010/10001/10001",
  "Y": "10001/10001/01010/00100/00100/00100/00100",
  "Z": "11111/00001/00010/00100/01000/10000/11111"
};
const GLYPH_W = 5;
const GLYPH_H = 7;
const ADVANCE = 6;
const GLYPHS = {};
for (const ch in ART) GLYPHS[ch] = ART[ch].split("/").map((row) => parseInt(row, 2));
const TOFU = [31, 17, 17, 17, 17, 17, 31];

const W = 128, H = 64;
const INK = [27, 21, 9];
document.querySelectorAll("canvas.screen__px").forEach((c) => {
  const lcd = c.parentElement;
  const device = lcd?.parentElement;
  if (lcd && device) boot(c, lcd, device);
});
function boot(c, lcd, device) {
  const items = JSON.parse(c.dataset.items || "[]");
  const soon = c.dataset.mode === "soon";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fb = new Uint8Array(W * H);
  function rect(x, y, w, h, v) {
    for (let j = Math.max(0, y); j < Math.min(H, y + h); j++)
      for (let i = Math.max(0, x); i < Math.min(W, x + w); i++) fb[j * W + i] = v;
  }
  function text(s, x, y, v) {
    for (let n = 0; n < s.length; n++) {
      const rows = GLYPHS[s[n].toUpperCase()] || TOFU;
      const gx = x + n * ADVANCE;
      for (let r = 0; r < GLYPH_H; r++) {
        const py = y + r;
        if (py < 0 || py >= H) continue;
        for (let col = 0; col < GLYPH_W; col++) {
          if (!(rows[r] & 1 << GLYPH_W - 1 - col)) continue;
          const px2 = gx + col;
          if (px2 >= 0 && px2 < W) fb[py * W + px2] = v;
        }
      }
    }
  }
  function frame(step2) {
    fb.fill(0);
    text("FLIPPER HACKSPACE", 4, 3, 1);
    rect(0, 14, W, 1, 1);
    const sel = step2 % items.length;
    for (let i = 0; i < 3; i++) {
      const y = 19 + i * 11;
      if (i === 0) rect(0, y - 2, W, 11, 1);
      text(items[(sel + i) % items.length], 4, y, i === 0 ? 0 : 1);
    }
    rect(0, 52, W, 1, 1);
    if (c.dataset.mode === "welcome") {
      text("WELCOME!", 4, 55, 1);
    } else if (soon) {
      text("OPENING", 4, 55, 1);
      text("SOON", 98, 55, 1);
    } else {
      text("FREE " + [6, 5, 7, 4][step2 % 4] + "/12", 4, 55, 1);
      text("DOOR OPEN", 68, 55, 1);
    }
  }
  function opening(path) {
    fb.fill(0);
    text("FLIPPER HACKSPACE", 4, 3, 1);
    rect(0, 14, W, 1, 1);
    rect(0, 17, W, 11, 1);
    text("ADMIN ENTRY", 4, 19, 0);
    text("UNLOCKING...", 4, 32, 1);
    rect(0, 52, W, 1, 1);
    text(path, 4, 55, 1);
  }
  const src = document.createElement("canvas");
  src.width = W;
  src.height = H;
  const sx = src.getContext("2d");
  const img = sx.createImageData(W, H);
  const ctx = c.getContext("2d");
  let px = 0;
  function paint() {
    const d = img.data;
    for (let i = 0, j = 0; i < fb.length; i++, j += 4) {
      d[j] = INK[0];
      d[j + 1] = INK[1];
      d[j + 2] = INK[2];
      d[j + 3] = fb[i] ? 255 : 0;
    }
    sx.putImageData(img, 0, 0);
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(src, 0, 0, W, H, 0, 0, W * px, H * px);
  }
  function layout() {
    const dpr = Math.max(1, Math.round(window.devicePixelRatio || 1));
    const next = Math.max(1, Math.floor(lcd.clientWidth * dpr / W));
    if (next === px) return false;
    px = next;
    c.width = W * px;
    c.height = H * px;
    return true;
  }
  let step = 0;
  let timer = 0;
  layout();
  frame(step);
  paint();
  new ResizeObserver(() => {
    if (layout()) paint();
  }).observe(device);
  if (!reduce) timer = window.setInterval(() => {
    step++;
    frame(step);
    paint();
  }, 1400);
  const admin = c.dataset.admin;
  if (soon && admin) armAdminEntry(admin);
  function armAdminEntry(path) {
    const WORD = "admin";
    let taps = 0;
    let last = 0;
    let typed = "";
    let going = false;
    lcd.addEventListener("click", () => {
      const now = Date.now();
      taps = now - last < 900 ? taps + 1 : 1;
      last = now;
      if (taps >= 3) enter();
    });
    window.addEventListener("keydown", (e) => {
      if (e.key.length !== 1 || e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = e.target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      typed = (typed + e.key.toLowerCase()).slice(-WORD.length);
      if (typed === WORD) enter();
    });
    function enter() {
      if (going) return;
      going = true;
      clearInterval(timer);
      opening(path);
      paint();
      setTimeout(() => {
        window.location.href = path;
      }, 550);
    }
  }
}
