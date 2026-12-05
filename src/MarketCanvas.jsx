import { useEffect, useRef } from "react";
import "./market.css";

const W = 960;
const H = 540;
const TAU = Math.PI * 2;
const WALK_TOP = 170;
const WALK_BOTTOM = 520;
const CUSTOMER_Y = 272;
const TOP_SPEED = 190;
const ACCEL = 14;
const STALL_REACH = 50;
const CUSTOMER_REACH = 56;
const OUTLINE = "rgba(43,26,16,0.6)";
const INK = "#1b1b1b";

const STALLS = {
  tomato: { x: 40, y: 34, w: 260, h: 104, color: "#d7372c" },
  onion: { x: 350, y: 34, w: 260, h: 104, color: "#7d3c98" },
  pepper: { x: 660, y: 34, w: 260, h: 104, color: "#1e8449" },
  rice: { x: 40, y: 400, w: 260, h: 104, color: "#2e86c1" },
  beans: { x: 350, y: 400, w: 260, h: 104, color: "#d68910" },
  yam: { x: 660, y: 400, w: 260, h: 104, color: "#c0392b" },
};

const CUSTOMER_LOOKS = [
  { sprite: "zainab", kind: "woman", skin: "#8d5524", shirt: "#e76f51", pattern: "#ffd166", bottom: "#264653", headwear: "gele", head: "#f4a261", baseX: 140 },
  { sprite: "musa", kind: "man", skin: "#6b4226", shirt: "#f1faee", pattern: "#2a9d8f", bottom: "#2a9d8f", headwear: "turban", head: "#ffffff", baseX: 310 },
  { sprite: "fatima", kind: "woman", skin: "#a0522d", shirt: "#9b2226", pattern: "#e9c46a", bottom: "#264653", headwear: "gele", head: "#264653", baseX: 480 },
  { sprite: "young-trader", kind: "man", skin: "#7a4a2a", shirt: "#2a9d8f", pattern: "#ffd166", bottom: "#222222", headwear: "none", head: INK, baseX: 650 },
  { sprite: "ibrahim", kind: "man", skin: "#5c3a21", shirt: "#4361ee", pattern: "#f1faee", bottom: "#f1faee", headwear: "fila", head: "#008751", baseX: 820 },
];

const TRADER_LOOKS = [
  { sprite: "trader-1", kind: "man", skin: "#5c3a21", shirt: "#ffd166", pattern: "#c1121f", bottom: "#3b2414", headwear: "fila", head: "#ffffff" },
  { sprite: "trader-2", kind: "woman", skin: "#8d5524", shirt: "#2ec4b6", pattern: "#f1faee", bottom: "#c1121f", headwear: "gele", head: "#ffd166" },
  { sprite: "trader-3", kind: "man", skin: "#7a4a2a", shirt: "#f4a261", pattern: "#264653", bottom: "#264653", headwear: "turban", head: "#f1faee" },
  { sprite: "trader-4", kind: "woman", skin: "#6b4226", shirt: "#8338ec", pattern: "#ffbe0b", bottom: "#3a0ca3", headwear: "gele", head: "#ff006e" },
  { sprite: "trader-5", kind: "man", skin: "#8d5524", shirt: "#008751", pattern: "#f1faee", bottom: "#222222", headwear: "fila", head: "#c1121f" },
  { sprite: "trader-6", kind: "woman", skin: "#5c3a21", shirt: "#e9c46a", pattern: "#9b2226", bottom: "#1d3557", headwear: "gele", head: "#264653" },
];

const PLAYER_LOOK = {
  sprite: "player",
  kind: "man",
  skin: "#a86b3c",
  shirt: "#2ec4b6",
  pattern: "#ffd166",
  bottom: "#264653",
  headwear: "fila",
  head: "#c1121f",
  player: true,
};

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const rand = (low, high) => low + Math.random() * (high - low);

function collides(x, y) {
  return Object.values(STALLS).some(
    (s) => x + 9 > s.x && x - 9 < s.x + s.w && y + 4 > s.y && y - 6 < s.y + s.h
  );
}

function moveAxis(entity, axis, amount) {
  const nx = axis === "x" ? clamp(entity.x + amount, 20, W - 20) : entity.x;
  const ny = axis === "y" ? clamp(entity.y + amount, WALK_TOP, WALK_BOTTOM) : entity.y;
  if (!collides(nx, ny)) {
    entity.x = nx;
    entity.y = ny;
  }
}

function stallDistance(px, py, s) {
  const nx = clamp(px, s.x, s.x + s.w);
  const ny = clamp(py, s.y, s.y + s.h);
  return Math.hypot(px - nx, py - ny);
}

function makeTraders() {
  return Object.keys(STALLS).map((id, i) => {
    const s = STALLS[id];
    const top = s.y < 200;
    return {
      index: -1,
      look: TRADER_LOOKS[i],
      x: s.x + s.w / 2,
      y: top ? s.y + s.h + 14 : s.y - 8,
      dir: top ? "down" : "up",
      amp: 0,
      walk: 0,
      seed: i * 2.3,
    };
  });
}

function makeCustomers() {
  return CUSTOMER_LOOKS.map((look, i) => ({
    index: i,
    look,
    baseX: look.baseX,
    x: look.baseX,
    y: CUSTOMER_Y,
    tx: look.baseX,
    wait: i * 0.7,
    dir: "down",
    amp: 0,
    walk: 0,
    seed: i * 1.9,
  }));
}

function makeMotes() {
  return Array.from({ length: 26 }, () => ({
    x: rand(0, W),
    y: rand(160, 520),
    vx: rand(-8, 8),
    vy: rand(-4, -1),
    a: rand(0.3, 0.9),
  }));
}

// Mix a hex colour toward white (amount > 0) or black (amount < 0)
function shade(hex, amount) {
  const n = parseInt(hex.slice(1), 16);
  const mix = (c) => (amount >= 0 ? Math.round(c + (255 - c) * amount) : Math.round(c * (1 + amount)));
  return `rgb(${mix((n >> 16) & 255)},${mix((n >> 8) & 255)},${mix(n & 255)})`;
}

function limb(ctx, x1, y1, x2, y2, width, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function disc(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}

function poly(ctx, points, fill, stroke) {
  ctx.beginPath();
  points.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 0.9;
    ctx.stroke();
  }
}

function drawLabel(ctx, text, x, y, size, color) {
  ctx.font = `bold ${size}px system-ui, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineWidth = 3;
  ctx.strokeStyle = "rgba(0,0,0,0.55)";
  ctx.strokeText(text, x, y);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

function drawBanner(ctx, text, yFrac, textColor, background) {
  const sw = ctx.canvas.width;
  const sh = ctx.canvas.height;
  const fs = Math.round(sw / 50);
  ctx.font = `bold ${fs}px system-ui, sans-serif`;
  const w = Math.min(sw - 16, ctx.measureText(text).width + fs * 1.6);
  const h = fs * 2;
  const y = sh * yFrac;
  ctx.fillStyle = background;
  ctx.fillRect((sw - w) / 2, y - h / 2, w, h);
  ctx.fillStyle = textColor;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, sw / 2, y);
}

function drawGround(ctx, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, "#f1d29c");
  sky.addColorStop(1, "#dfa865");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // Paver tiles on the walkway
  for (let row = 150, r = 0; row < 390; row += 24, r++) {
    for (let col = -1; col < 17; col++) {
      const x = col * 60 + (r % 2) * 30;
      const shade = (r * 7 + col * 13 + 900) % 5;
      ctx.fillStyle = shade < 2 ? "#d9a66a" : shade < 4 ? "#d39c60" : "#dcab71";
      ctx.fillRect(x + 1, row + 1, 58, 22);
    }
  }

  // Sand speckles
  ctx.fillStyle = "rgba(120,70,30,0.13)";
  for (let i = 0; i < 180; i++) {
    ctx.fillRect((i * 97) % W, (i * 53) % H, 3, 2);
  }

  // Bunting in Nigerian flag colours
  const colours = ["#008751", "#ffffff", "#e8112d"];
  ctx.strokeStyle = "#5a3418";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, 150);
  ctx.lineTo(W, 150);
  ctx.stroke();
  for (let x = 10, i = 0; x < W; x += 32, i++) {
    poly(ctx, [[x, 150], [x + 14, 150], [x + 7, 164]], colours[i % 3]);
  }
  void time;
}

function drawDecor(ctx) {
  // Clay pots between the bottom stalls
  [
    [325, 372],
    [635, 372],
  ].forEach(([x, y]) => {
    ctx.fillStyle = "#b5562b";
    ctx.beginPath();
    ctx.ellipse(x, y, 9, 11, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#7a3418";
    ctx.fillRect(x - 6, y - 13, 12, 3);
  });

  // Woven baskets at the walkway edges
  [
    [26, 376],
    [934, 376],
  ].forEach(([x, y]) => {
    ctx.fillStyle = "#c58a4a";
    ctx.beginPath();
    ctx.ellipse(x, y, 14, 8, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = "#8a5a2b";
    ctx.lineWidth = 1;
    for (let k = -10; k <= 10; k += 5) {
      ctx.beginPath();
      ctx.moveTo(x + k, y - 6);
      ctx.lineTo(x + k * 0.7, y + 5);
      ctx.stroke();
    }
  });
}

function drawProduce(ctx, id, x, y, r) {
  if (id === "tomato") {
    disc(ctx, x, y, r, "#e63946");
    disc(ctx, x - r * 0.35, y - r * 0.35, r * 0.25, "rgba(255,255,255,0.55)");
    ctx.fillStyle = "#2d6a4f";
    ctx.fillRect(x - 2, y - r - 1, 4, 2);
  } else if (id === "onion") {
    disc(ctx, x, y, r, "#9b5de5");
    disc(ctx, x - r * 0.3, y - r * 0.3, r * 0.3, "rgba(255,255,255,0.5)");
  } else if (id === "pepper") {
    ctx.fillStyle = "#38b000";
    ctx.beginPath();
    ctx.ellipse(x, y, r * 0.55, r * 1.3, 0.4, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#2d6a4f";
    ctx.fillRect(x - 1, y - r * 1.4, 2, 2);
  } else if (id === "beans") {
    disc(ctx, x - r * 0.5, y, r * 0.75, "#6b2d12");
    disc(ctx, x + r * 0.5, y, r * 0.75, "#7f3a1a");
    disc(ctx, x, y - r * 0.6, r * 0.75, "#5a2410");
  } else if (id === "yam") {
    ctx.fillStyle = "#b5651d";
    ctx.beginPath();
    ctx.ellipse(x, y, r * 1.5, r * 0.9, -0.3, 0, TAU);
    ctx.fill();
    disc(ctx, x - r * 0.4, y, r * 0.15, "#7a4512");
    disc(ctx, x + r * 0.5, y + r * 0.2, r * 0.15, "#7a4512");
  }
}

function drawCrate(ctx, id, x, y) {
  ctx.fillStyle = "#8a5a2b";
  ctx.fillRect(x - 30, y - 10, 60, 24);

  if (id === "rice") {
    [-20, -2, 16].forEach((dx) => {
      ctx.fillStyle = "#f7f1df";
      ctx.fillRect(x + dx, y - 16, 16, 20);
      ctx.fillStyle = "#b89f6a";
      ctx.fillRect(x + dx, y - 9, 16, 3);
    });
    return;
  }

  const spots = [
    [-20, -6], [-7, -8], [7, -6], [20, -5],
    [-13, 1], [0, 0], [13, 2], [-20, 6], [20, 6],
  ];
  spots.forEach(([dx, dy]) => drawProduce(ctx, id, x + dx, y + dy - 2, 5.5));

  // Crate slats in front
  ctx.strokeStyle = "#5a3418";
  ctx.lineWidth = 1.2;
  [y + 6, y + 12].forEach((sy) => {
    ctx.beginPath();
    ctx.moveTo(x - 30, sy);
    ctx.lineTo(x + 30, sy);
    ctx.stroke();
  });
}

function drawStall(ctx, id, s, name, highlight) {
  // Back board and counter
  ctx.fillStyle = "#6b3f1d";
  ctx.fillRect(s.x + 2, s.y + 20, s.w - 4, s.h - 20);

  // Plank table top
  ctx.fillStyle = "#c2843f";
  ctx.fillRect(s.x + 6, s.y + 40, s.w - 12, s.h - 46);
  ctx.strokeStyle = "rgba(90,50,20,0.35)";
  ctx.lineWidth = 1;
  for (let px = s.x + 6; px < s.x + s.w - 6; px += 22) {
    ctx.beginPath();
    ctx.moveTo(px, s.y + 40);
    ctx.lineTo(px, s.y + s.h - 6);
    ctx.stroke();
  }

  // Coloured front skirt
  ctx.fillStyle = s.color;
  ctx.fillRect(s.x + 2, s.y + s.h - 8, s.w - 4, 8);

  // Three crates of produce
  [0.2, 0.5, 0.8].forEach((k) => drawCrate(ctx, id, s.x + s.w * k, s.y + 72));

  // Striped canopy with scalloped edge
  const stripe = s.w / 10;
  for (let i = 0; i < 10; i++) {
    const colour = i % 2 === 0 ? s.color : "#fff8e7";
    ctx.fillStyle = colour;
    ctx.fillRect(s.x + i * stripe, s.y, stripe + 0.5, 22);
    ctx.beginPath();
    ctx.arc(s.x + i * stripe + stripe / 2, s.y + 22, stripe / 2, 0, Math.PI);
    ctx.fill();
  }
  ctx.fillStyle = "#3b2414";
  ctx.fillRect(s.x, s.y - 3, s.w, 3);

  drawLabel(ctx, name, s.x + s.w / 2, s.y + 11, 15, "#ffffff");

  if (highlight) {
    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 4;
    ctx.strokeRect(s.x - 3, s.y - 3, s.w + 6, s.h + 6);
  }
}

// Optional character images: public/assets/characters/<sprite>.png
// If a file is missing, the drawn character is used instead.
{/*const spriteCache = {};
function getSprite(name) {
  if (!spriteCache[name]) {
    const img = new Image();
    const entry = { img, ready: false };
    img.onload = () => {
      entry.ready = true;
    };
    img.src = `/assets/characters/${name}.png`;
    spriteCache[name] = entry;
  }
  return spriteCache[name];
}*/}
// Load character images and track loading failures.
const spriteCache = {};

function getSprite(name) {
  if (!spriteCache[name]) {
    const img = new Image();

    const entry = {
      img,
      ready: false,
      failed: false,
    };

    img.onload = () => {
      entry.ready = true;
    };

    img.onerror = () => {
      entry.failed = true;
      console.error(`Could not load character image: ${img.src}`);
    };

    img.src = `/assets/characters/${name}.png`;

    spriteCache[name] = entry;
  }

  return spriteCache[name];
}

function drawSpriteHuman(ctx, c, time, img) {
  const { x, y, amp, walk, dir, look } = c;
  const height = 56;
  const width = (img.naturalWidth / img.naturalHeight) * height;
  const bob = Math.abs(Math.sin(walk)) * 1.5 * amp;
  const sway = Math.sin(walk) * 0.04 * amp;
  const breath = Math.sin(time * 2.2 + c.seed) * (1 - amp) * 0.6;
  const flip = dir === "left" ? -1 : 1;

  ctx.fillStyle = "rgba(70,35,10,0.3)";
  ctx.beginPath();
  ctx.ellipse(x, y + 1, 12, 4.5, 0, 0, TAU);
  ctx.fill();
  if (look.player) {
    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(x, y + 1, 15, 7, 0, 0, TAU);
    ctx.stroke();
  }

  ctx.save();
  ctx.translate(x, y + 2 - bob + breath * 0.5);
  ctx.rotate(sway);
  ctx.scale(flip, 1);
  ctx.drawImage(img, -width / 2, -height, width, height);
  ctx.restore();
}

{/*function drawHuman(ctx, c, time) {
  if (c.look.sprite) {
    const sprite = getSprite(c.look.sprite);
    if (sprite.ready) {
      drawSpriteHuman(ctx, c, time, sprite.img);
      return;
    }
  }
  const { x, y, look, dir, amp, walk } = c;
  const side = dir === "left" || dir === "right";
  const f = dir === "left" ? -1 : 1;
  const stride = Math.sin(walk) * amp;
  const lift = Math.max(0, -Math.cos(walk)) * amp;
  const breath = Math.sin(time * 2.2 + c.seed) * (1 - amp) * 0.7;
  const bob = lift * 1.5;
  const hipY = y - 14 - bob;
  const chestY = y - 27 - bob + breath;
  const headY = y - 37 - bob + breath;
  const skin = look.skin;
  const legColour = look.kind === "woman" ? skin : look.bottom;

  // Ground shadow (gold ring for the player)
  ctx.fillStyle = "rgba(70,35,10,0.3)";
  ctx.beginPath();
  ctx.ellipse(x, y + 1, 12, 4.5, 0, 0, TAU);
  ctx.fill();
  if (look.player) {
    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(x, y + 1, 15, 7, 0, 0, TAU);
    ctx.stroke();
  }

  // Legs and feet
  let footA;
  let footB;
  if (side) {
    footA = [x + f * stride * 6, y - lift * 2];
    footB = [x - f * stride * 6, y];
  } else {
    footA = [x - 3.5, y + stride * 3.5 - lift * 2];
    footB = [x + 3.5, y - stride * 3.5 - lift * 2];
  }
  const hipA = side ? [x, hipY] : [x - 3, hipY];
  const hipB = side ? [x, hipY] : [x + 3, hipY];
  limb(ctx, hipA[0], hipA[1], footA[0], footA[1], 4.2, legColour);
  limb(ctx, hipB[0], hipB[1], footB[0], footB[1], 4.2, legColour);
  disc(ctx, footA[0], footA[1], 2.6, "#2b1a10");
  disc(ctx, footB[0], footB[1], 2.6, "#2b1a10");

  // Back arm (side view, drawn behind the body)
  const armWidth = 3.6;
  const armColour = look.shirt;
  const armTo = (hx, hy) => {
    limb(ctx, x, chestY + 3, hx, hy, armWidth + 1.6, OUTLINE);
    limb(ctx, x, chestY + 3, hx, hy, armWidth, armColour);
    disc(ctx, hx, hy, 2.2, skin);
  };
  if (side) armTo(x - f * stride * 4, chestY + 11);

  // Torso
  const hw = side ? 5.5 : 8.5;
  const hemW = side ? 7 : 10.5;
  if (look.kind === "man") {
    poly(
      ctx,
      [[x - hw, chestY], [x + hw, chestY], [x + hemW, hipY + 2], [x - hemW, hipY + 2]],
      look.shirt,
      OUTLINE
    );
    poly(
      ctx,
      [[x - hw + 1.5, chestY + 1], [x + hw - 1.5, chestY + 1], [x + hw - 2, chestY + 4], [x - hw + 2, chestY + 4]],
      shade(look.shirt, 0.25)
    );
    if (!side) {
      ctx.strokeStyle = look.pattern;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x, chestY + 4);
      ctx.lineTo(x, hipY);
      ctx.stroke();
      poly(ctx, [[x - 3, chestY], [x + 3, chestY], [x, chestY + 4]], look.pattern);
    }
  } else {
    // Buba blouse over an iro wrapper skirt
    poly(
      ctx,
      [[x - hw, chestY], [x + hw, chestY], [x + hw - 1, hipY - 3], [x - hw + 1, hipY - 3]],
      look.shirt,
      OUTLINE
    );
    poly(
      ctx,
      [[x - hw + 1, hipY - 3], [x + hw - 1, hipY - 3], [x + hemW + 1, y - 1], [x - hemW - 1, y - 1]],
      look.bottom,
      OUTLINE
    );
    ctx.fillStyle = look.pattern;
    ctx.fillRect(x - hemW, y - 7, hemW * 2, 1.6);
    for (let k = 0; k < 6; k++) {
      const dx = side ? 0 : ((k % 3) - 1) * 4;
      const dy = 5 + Math.floor(k / 3) * 6 + (k % 2);
      disc(ctx, x + dx, chestY + dy, 1.1, look.pattern);
    }
  }

  // Front arm (after torso)
  if (side) {
    armTo(x + f * stride * 4, chestY + 11);
  } else {
    armTo(x - hw - 1.5, chestY + 11 - stride * 3);
    armTo(x + hw + 1.5, chestY + 11 + stride * 3);
  }

  // Neck
  ctx.fillStyle = skin;
  ctx.fillRect(x - 2.5, chestY - 3, 5, 4);

  // Head
  const headGrad = ctx.createRadialGradient(x - 2.5, headY - 2.5, 1, x, headY, 8);
  headGrad.addColorStop(0, shade(skin, 0.28));
  headGrad.addColorStop(0.65, skin);
  headGrad.addColorStop(1, shade(skin, -0.28));
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.arc(x, headY, 7.2, 0, TAU);
  ctx.fill();

  // Headwear and hair
  const head = look.head;
  if (dir === "up") {
    disc(ctx, x, headY, 7.6, look.headwear === "none" ? INK : head);
    if (look.headwear === "gele") disc(ctx, x - f * 3, headY + 5, 2.4, head);
  } else {
    const top = (radius, colour, cy) => {
      ctx.fillStyle = colour;
      ctx.beginPath();
      ctx.arc(x, cy, radius, Math.PI, 0);
      ctx.fill();
    };
    if (look.headwear === "gele") {
      top(8.4, head, headY - 0.5);
      ctx.fillStyle = head;
      ctx.fillRect(x - 8.4, headY - 0.5, 16.8, 2.4);
    } else if (look.headwear === "fila") {
      top(7.8, head, headY - 0.2);
      ctx.fillStyle = look.pattern;
      ctx.fillRect(x - 7.8, headY - 1.5, 15.6, 2);
    } else if (look.headwear === "turban") {
      top(8.8, head, headY - 1);
      ctx.fillStyle = "rgba(0,0,0,0.12)";
      ctx.fillRect(x - 8.8, headY - 2, 17.6, 3);
    } else {
      top(7.2, INK, headY);
    }
    ctx.fillStyle = INK;
    if (dir === "down") {
      [x - 2.6, x + 2.6].forEach((ex) => {
        disc(ctx, ex, headY + 1.2, 1.7, "#fffaf0");
        disc(ctx, ex, headY + 1.4, 1.0, INK);
      });
      ctx.strokeStyle = shade(skin, -0.45);
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.arc(x, headY + 3.2, 1.7, 0.25, Math.PI - 0.25);
      ctx.stroke();
    } else if (side) {
      disc(ctx, x + f * 2.2, headY + 1.2, 1.7, "#fffaf0");
      disc(ctx, x + f * 2.5, headY + 1.4, 1.0, INK);
    }
  }
}*/}

function drawHuman(ctx, c, time) {
  if (c.look.sprite) {
    const sprite = getSprite(c.look.sprite);

    // Display the new character image when it has loaded.
    if (sprite.ready) {
      drawSpriteHuman(ctx, c, time, sprite.img);
      return;
    }

    // Do not show the old illustrated character while loading.
    // Only use the old drawing if the image genuinely fails to load.
    if (!sprite.failed) {
      return;
    }
  }

  const { x, y, look, dir, amp, walk } = c;
  const side = dir === "left" || dir === "right";
  const f = dir === "left" ? -1 : 1;
  const stride = Math.sin(walk) * amp;
  const lift = Math.max(0, -Math.cos(walk)) * amp;
  const breath = Math.sin(time * 2.2 + c.seed) * (1 - amp) * 0.7;
  const bob = lift * 1.5;
  const hipY = y - 14 - bob;
  const chestY = y - 27 - bob + breath;
  const headY = y - 37 - bob + breath;
  const skin = look.skin;
  const legColour = look.kind === "woman" ? skin : look.bottom;

  ctx.fillStyle = "rgba(70,35,10,0.3)";
  ctx.beginPath();
  ctx.ellipse(x, y + 1, 12, 4.5, 0, 0, TAU);
  ctx.fill();

  if (look.player) {
    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(x, y + 1, 15, 7, 0, 0, TAU);
    ctx.stroke();
  }

  let footA;
  let footB;

  if (side) {
    footA = [x + f * stride * 6, y - lift * 2];
    footB = [x - f * stride * 6, y];
  } else {
    footA = [x - 3.5, y + stride * 3.5 - lift * 2];
    footB = [x + 3.5, y - stride * 3.5 - lift * 2];
  }

  const hipA = side ? [x, hipY] : [x - 3, hipY];
  const hipB = side ? [x, hipY] : [x + 3, hipY];

  limb(ctx, hipA[0], hipA[1], footA[0], footA[1], 4.2, legColour);
  limb(ctx, hipB[0], hipB[1], footB[0], footB[1], 4.2, legColour);

  disc(ctx, footA[0], footA[1], 2.6, "#2b1a10");
  disc(ctx, footB[0], footB[1], 2.6, "#2b1a10");

  const armWidth = 3.6;
  const armColour = look.shirt;

  const armTo = (hx, hy) => {
    limb(ctx, x, chestY + 3, hx, hy, armWidth + 1.6, OUTLINE);
    limb(ctx, x, chestY + 3, hx, hy, armWidth, armColour);
    disc(ctx, hx, hy, 2.2, skin);
  };

  if (side) {
    armTo(x - f * stride * 4, chestY + 11);
  }

  const hw = side ? 5.5 : 8.5;
  const hemW = side ? 7 : 10.5;

  if (look.kind === "man") {
    poly(
      ctx,
      [
        [x - hw, chestY],
        [x + hw, chestY],
        [x + hemW, hipY + 2],
        [x - hemW, hipY + 2],
      ],
      look.shirt,
      OUTLINE
    );

    poly(
      ctx,
      [
        [x - hw + 1.5, chestY + 1],
        [x + hw - 1.5, chestY + 1],
        [x + hw - 2, chestY + 4],
        [x - hw + 2, chestY + 4],
      ],
      shade(look.shirt, 0.25)
    );

    if (!side) {
      ctx.strokeStyle = look.pattern;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x, chestY + 4);
      ctx.lineTo(x, hipY);
      ctx.stroke();

      poly(
        ctx,
        [
          [x - 3, chestY],
          [x + 3, chestY],
          [x, chestY + 4],
        ],
        look.pattern
      );
    }
  } else {
    poly(
      ctx,
      [
        [x - hw, chestY],
        [x + hw, chestY],
        [x + hw - 1, hipY - 3],
        [x - hw + 1, hipY - 3],
      ],
      look.shirt,
      OUTLINE
    );

    poly(
      ctx,
      [
        [x - hw + 1, hipY - 3],
        [x + hw - 1, hipY - 3],
        [x + hemW + 1, y - 1],
        [x - hemW - 1, y - 1],
      ],
      look.bottom,
      OUTLINE
    );

    ctx.fillStyle = look.pattern;
    ctx.fillRect(x - hemW, y - 7, hemW * 2, 1.6);

    for (let k = 0; k < 6; k++) {
      const dx = side ? 0 : ((k % 3) - 1) * 4;
      const dy = 5 + Math.floor(k / 3) * 6 + (k % 2);
      disc(ctx, x + dx, chestY + dy, 1.1, look.pattern);
    }
  }

  if (side) {
    armTo(x + f * stride * 4, chestY + 11);
  } else {
    armTo(x - hw - 1.5, chestY + 11 - stride * 3);
    armTo(x + hw + 1.5, chestY + 11 + stride * 3);
  }

  ctx.fillStyle = skin;
  ctx.fillRect(x - 2.5, chestY - 3, 5, 4);

  const headGrad = ctx.createRadialGradient(
    x - 2.5,
    headY - 2.5,
    1,
    x,
    headY,
    8
  );

  headGrad.addColorStop(0, shade(skin, 0.28));
  headGrad.addColorStop(0.65, skin);
  headGrad.addColorStop(1, shade(skin, -0.28));

  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.arc(x, headY, 7.2, 0, TAU);
  ctx.fill();

  const head = look.head;

  if (dir === "up") {
    disc(ctx, x, headY, 7.6, look.headwear === "none" ? INK : head);

    if (look.headwear === "gele") {
      disc(ctx, x - f * 3, headY + 5, 2.4, head);
    }
  } else {
    const top = (radius, colour, cy) => {
      ctx.fillStyle = colour;
      ctx.beginPath();
      ctx.arc(x, cy, radius, Math.PI, 0);
      ctx.fill();
    };

    if (look.headwear === "gele") {
      top(8.4, head, headY - 0.5);
      ctx.fillStyle = head;
      ctx.fillRect(x - 8.4, headY - 0.5, 16.8, 2.4);
    } else if (look.headwear === "fila") {
      top(7.8, head, headY - 0.2);
      ctx.fillStyle = look.pattern;
      ctx.fillRect(x - 7.8, headY - 1.5, 15.6, 2);
    } else if (look.headwear === "turban") {
      top(8.8, head, headY - 1);
      ctx.fillStyle = "rgba(0,0,0,0.12)";
      ctx.fillRect(x - 8.8, headY - 2, 17.6, 3);
    } else {
      top(7.2, INK, headY);
    }

    ctx.fillStyle = INK;

    if (dir === "down") {
      [x - 2.6, x + 2.6].forEach((ex) => {
        disc(ctx, ex, headY + 1.2, 1.7, "#fffaf0");
        disc(ctx, ex, headY + 1.4, 1.0, INK);
      });

      ctx.strokeStyle = shade(skin, -0.45);
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.arc(x, headY + 3.2, 1.7, 0.25, Math.PI - 0.25);
      ctx.stroke();
    } else if (side) {
      disc(ctx, x + f * 2.2, headY + 1.2, 1.7, "#fffaf0");
      disc(ctx, x + f * 2.5, headY + 1.4, 1.0, INK);
    }
  }
}

function drawCustomerMarker(ctx, c, name) {
  ctx.fillStyle = "#ffd166";
  ctx.beginPath();
  ctx.arc(c.x, c.y - 52, 7, 0, TAU);
  ctx.fill();
  drawLabel(ctx, "!", c.x, c.y - 52, 11, "#3b2414");
  drawLabel(ctx, name, c.x, c.y - 66, 12, "#ffffff");
}

export default function MarketCanvas({
  products,
  activeIndex,
  customerName,
  paused,
  message,
  hints,
  counts,
  coachText,
  rewardEvent,
  onPickProduct,
  onReturnProduct,
  onHandOver,
}) {
  const canvasRef = useRef(null);
  const propsRef = useRef({});
  const keysRef = useRef({ up: false, down: false, left: false, right: false });
  const pendingActionRef = useRef(0);
  const pendingReturnRef = useRef(0);
  const playerRef = useRef({
    index: -2,
    look: PLAYER_LOOK,
    x: 560,
    y: 300,
    vx: 0,
    vy: 0,
    dir: "down",
    amp: 0,
    walk: 0,
    seed: 0,
  });
  const customersRef = useRef(null);
  if (customersRef.current === null) customersRef.current = makeCustomers();
  const tradersRef = useRef(null);
  if (tradersRef.current === null) tradersRef.current = makeTraders();
  const motesRef = useRef(null);
  if (motesRef.current === null) motesRef.current = makeMotes();
  const popupsRef = useRef([]);

  propsRef.current = {
    products,
    activeIndex,
    customerName,
    paused,
    message,
    hints,
    counts,
    coachText,
    onPickProduct,
    onReturnProduct,
    onHandOver,
  };

  // Keyboard: WASD / arrows to move, E to take or hand over, Q to put back
  useEffect(() => {
    const moves = {
      ArrowUp: "up",
      ArrowDown: "down",
      ArrowLeft: "left",
      ArrowRight: "right",
      w: "up",
      s: "down",
      a: "left",
      d: "right",
      W: "up",
      S: "down",
      A: "left",
      D: "right",
    };

    const isTyping = (event) => {
      const tag = event.target && event.target.tagName;
      return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
    };

    const onKeyDown = (event) => {
      if (isTyping(event) || event.ctrlKey || event.metaKey || event.altKey) return;
      const dir = moves[event.key];
      if (dir) {
        event.preventDefault();
        keysRef.current[dir] = true;
        return;
      }
      if (event.repeat) return;
      if (event.key === "e" || event.key === "E") pendingActionRef.current += 1;
      if (event.key === "q" || event.key === "Q") pendingReturnRef.current += 1;
    };

    const onKeyUp = (event) => {
      const dir = moves[event.key];
      if (dir) keysRef.current[dir] = false;
    };

    const clearKeys = () => {
      keysRef.current = { up: false, down: false, left: false, right: false };
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", clearKeys);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", clearKeys);
    };
  }, []);

  // Show a reward popup above the customer when an order is completed
  useEffect(() => {
    if (!rewardEvent) return;
    const customer = customersRef.current[propsRef.current.activeIndex];
    if (customer) {
      popupsRef.current.push({
        text: rewardEvent.text,
        x: customer.x,
        y: customer.y - 84,
        life: 1.8,
        color: "#ffd166",
      });
    }
  }, [rewardEvent]);

  // Game loop
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const player = playerRef.current;
    const customers = customersRef.current;
    const traders = tradersRef.current;
    const motes = motesRef.current;
    let raf = 0;
    let last = performance.now();
    let time = 0;

    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      time += dt;
      const props = propsRef.current;
      const keys = keysRef.current;

      // Keep the backing store matched to the displayed size so text stays sharp
      const cssW = canvas.clientWidth || W;
      const pxW = Math.round(cssW * (window.devicePixelRatio || 1));
      if (canvas.width !== pxW) {
        canvas.width = pxW;
        canvas.height = Math.round((pxW * 9) / 16);
      }

      // Player: eased acceleration for smooth, responsive walking
      let ix = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
      let iy = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);
      if (props.paused) {
        ix = 0;
        iy = 0;
      }
      if (ix || iy) {
        const len = Math.hypot(ix, iy);
        ix /= len;
        iy /= len;
      }
      player.vx += (ix * TOP_SPEED - player.vx) * Math.min(1, dt * ACCEL);
      player.vy += (iy * TOP_SPEED - player.vy) * Math.min(1, dt * ACCEL);
      moveAxis(player, "x", player.vx * dt);
      moveAxis(player, "y", player.vy * dt);

      const speed = Math.hypot(player.vx, player.vy);
      const moveAmt = clamp(speed / 110, 0, 1);
      player.amp += (moveAmt - player.amp) * Math.min(1, dt * 12);
      if (moveAmt > 0.02) player.walk += dt * (7 + moveAmt * 4);
      if (speed > 25) {
        if (Math.abs(player.vx) > Math.abs(player.vy)) {
          player.dir = player.vx < 0 ? "left" : "right";
        } else {
          player.dir = player.vy < 0 ? "up" : "down";
        }
      }

      // Customers wander, pause, and turn to face where they walk
      customers.forEach((c) => {
        if (c.wait > 0) {
          c.wait -= dt;
          c.amp += (0 - c.amp) * Math.min(1, dt * 8);
          return;
        }
        const dx = c.tx - c.x;
        if (Math.abs(dx) < 4) {
          c.wait = rand(0.8, 2.8);
          c.tx = clamp(c.baseX + rand(-110, 110), 70, 890);
          return;
        }
        c.x += clamp(dx, -40 * dt, 40 * dt);
        c.dir = dx < 0 ? "left" : "right";
        c.amp += (1 - c.amp) * Math.min(1, dt * 10);
        c.walk += dt * 9;
      });

      // What is the player near?
      const active = customers[props.activeIndex];
      let nearby = null;
      let best = Infinity;
      Object.keys(STALLS).forEach((id) => {
        const d = stallDistance(player.x, player.y, STALLS[id]);
        if (d < STALL_REACH && d < best) {
          best = d;
          nearby = { type: "stall", id };
        }
      });
      if (active) {
        const d = Math.hypot(player.x - active.x, player.y - active.y);
        if (d < CUSTOMER_REACH && d < best) {
          best = d;
          nearby = { type: "customer" };
        }
      }

      const productLabel = (id) => {
        const product = props.products.find((item) => item.id === id);
        return product ? product.label : id;
      };

      // Take / hand over (E or ACT)
      if (pendingActionRef.current > 0) {
        pendingActionRef.current = 0;
        if (nearby && !props.paused) {
          if (nearby.type === "stall") {
            props.onPickProduct(nearby.id);
            popupsRef.current.push({
              text: `+1 ${productLabel(nearby.id)}`,
              x: player.x,
              y: player.y - 46,
              life: 1,
              color: "#ffd166",
            });
          } else {
            props.onHandOver();
          }
        }
      }

      // Put back (Q or RETURN)
      if (pendingReturnRef.current > 0) {
        pendingReturnRef.current = 0;
        if (nearby && nearby.type === "stall" && !props.paused) {
          const count = (props.counts && props.counts[nearby.id]) || 0;
          if (count > 0) {
            props.onReturnProduct(nearby.id);
            popupsRef.current.push({
              text: `−1 ${productLabel(nearby.id)}`,
              x: player.x,
              y: player.y - 46,
              life: 1,
              color: "#ff8a80",
            });
          } else {
            popupsRef.current.push({
              text: props.hints.none,
              x: player.x,
              y: player.y - 46,
              life: 1.2,
              color: "#f4e3c4",
            });
          }
        }
      }

      popupsRef.current = popupsRef.current.filter((popup) => {
        popup.life -= dt;
        popup.y -= 22 * dt;
        return popup.life > 0;
      });

      // Dust motes drift over the market
      motes.forEach((m) => {
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        if (m.y < 150) m.y = 520;
        if (m.x < 0) m.x = W;
        if (m.x > W) m.x = 0;
      });

      // Camera follows the player
      const viewW = cssW < 600 ? 420 : 720;
      const viewH = (viewW * 9) / 16;
      const scale = canvas.width / viewW;
      const camX = clamp(player.x - viewW / 2, 0, W - viewW);
      const camY = clamp(player.y - viewH / 2, 0, H - viewH);

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(scale, 0, 0, scale, -camX * scale, -camY * scale);

      drawGround(ctx, time);
      drawDecor(ctx);
      Object.keys(STALLS).forEach((id) => {
        const product = props.products.find((item) => item.id === id);
        drawStall(
          ctx,
          id,
          STALLS[id],
          product ? product.label : id,
          nearby !== null && nearby.type === "stall" && nearby.id === id
        );
      });

      ctx.fillStyle = "rgba(255,246,220,0.55)";
      motes.forEach((m) => {
        ctx.globalAlpha = m.a;
        ctx.beginPath();
        ctx.arc(m.x, m.y, 1.6, 0, TAU);
        ctx.fill();
      });
      ctx.globalAlpha = 1;

      // Characters, depth-sorted by feet position
      const actors = [player, ...customers, ...traders];
      actors.sort((a, b) => a.y - b.y);
      actors.forEach((actor) => {
        drawHuman(ctx, actor, time);
        if (actor.index >= 0 && actor.index === props.activeIndex) {
          drawCustomerMarker(ctx, actor, props.customerName);
        }
      });

      popupsRef.current.forEach((popup) => {
        ctx.globalAlpha = Math.max(0, popup.life);
        drawLabel(ctx, popup.text, popup.x, popup.y, 14, popup.color);
      });
      ctx.globalAlpha = 1;

      // Screen-space prompts
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      if (nearby) {
        const text =
          nearby.type === "stall"
            ? `${productLabel(nearby.id)} · ${props.hints.pick} · ${props.hints.back}`
            : props.hints.hand;
        drawBanner(ctx, text, 0.92, "#ffffff", "rgba(59,36,20,0.88)");
      }
      // First-time coaching while the basket is empty
      if (!nearby && !props.paused && props.coachText && Object.keys(props.counts || {}).length === 0) {
        drawBanner(ctx, props.coachText, 0.1, "#ffffff", "rgba(0,135,81,0.9)");
      }
      if (props.message) {
        drawBanner(ctx, props.message, 0.8, "#ffd166", "rgba(59,36,20,0.92)");
      }

      raf = requestAnimationFrame(frame);
    }

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Touch hold helpers for the on-screen D-pad
  const hold = (dir) => ({
    onPointerDown: () => {
      keysRef.current[dir] = true;
    },
    onPointerUp: () => {
      keysRef.current[dir] = false;
    },
    onPointerLeave: () => {
      keysRef.current[dir] = false;
    },
    onPointerCancel: () => {
      keysRef.current[dir] = false;
    },
  });

  return (
    <div className="market-wrap">
      <canvas
        ref={canvasRef}
        width={W}
        height={H}
        className="market-canvas"
        role="img"
        aria-label="Top-down Nigerian market walkway with stalls, traders and customers"
      />

      <div className="market-controls">
        <div className="dpad">
          <button type="button" className="dpad-up" aria-label="Move up" {...hold("up")}>
            ▲
          </button>
          <button type="button" className="dpad-left" aria-label="Move left" {...hold("left")}>
            ◀
          </button>
          <button type="button" className="dpad-right" aria-label="Move right" {...hold("right")}>
            ▶
          </button>
          <button type="button" className="dpad-down" aria-label="Move down" {...hold("down")}>
            ▼
          </button>
        </div>

        <div className="action-group">
          <button
            type="button"
            className="ret-button"
            aria-label="Put back one item"
            onPointerDown={() => {
              pendingReturnRef.current += 1;
            }}
          >
            RETURN
          </button>
          <button
            type="button"
            className="act-button"
            aria-label="Take item or hand over order"
            onPointerDown={() => {
              pendingActionRef.current += 1;
            }}
          >
            ACT
          </button>
        </div>
      </div>

      <p className="market-keys">{hints.keys}</p>
    </div>
  );
}