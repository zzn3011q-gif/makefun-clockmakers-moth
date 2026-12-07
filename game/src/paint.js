// paint.js — every pixel of "The Clockmaker's Moth" is drawn here in code.
// One job: a painted storybook room, characters, hotspots, dialogue, inventory.

import {
  CANVAS_W, CANVAS_H, SCENE_H, DIALOGUE_Y, DIALOGUE_H, INVENTORY_Y, INVENTORY_H,
  FLOOR_Y, HOTSPOTS, TOBIN, COLORS, GAME_TITLE, LINES,
} from "./config.js";

export const SLOT_W = 100;
export const SLOT_H = 48;
export const SLOT_Y = INVENTORY_Y + 7;
export const SLOT_X0 = 922;
export const MUTE_BTN = { x: 1206, y: INVENTORY_Y + 12, w: 44, h: 38 };
export const RESTART_BTN = { x: 1154, y: INVENTORY_Y + 12, w: 44, h: 38 };

// Which UI element, if any, is under (x, y)? Used by input.js.
export function uiHit(x, y) {
  if (y >= DIALOGUE_Y && y < DIALOGUE_Y + DIALOGUE_H) return { kind: "dialogue" };
  if (y >= INVENTORY_Y) {
    if (x >= MUTE_BTN.x && x < MUTE_BTN.x + MUTE_BTN.w && y >= MUTE_BTN.y && y < MUTE_BTN.y + MUTE_BTN.h) {
      return { kind: "mute" };
    }
    if (x >= RESTART_BTN.x && x < RESTART_BTN.x + RESTART_BTN.w && y >= RESTART_BTN.y && y < RESTART_BTN.y + RESTART_BTN.h) {
      return { kind: "restart" };
    }
    for (let i = 0; i < 2; i++) {
      const sx = SLOT_X0 + i * (SLOT_W + 10);
      if (x >= sx && x < sx + SLOT_W && y >= SLOT_Y && y < SLOT_Y + SLOT_H) {
        return { kind: "slot", slot: i };
      }
    }
    return { kind: "inventory" };
  }
  return null;
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(" ");
  const lines = [];
  let line = "";
  for (const word of words) {
    const test = line ? line + " " + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

// --- The room ---

function drawRoom(ctx, world) {
  const t = world.time;
  // Wall.
  const wallGrad = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  wallGrad.addColorStop(0, "#96714f");
  wallGrad.addColorStop(1, COLORS.wall);
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 0, CANVAS_W, SCENE_H);
  // Wainscot.
  ctx.fillStyle = COLORS.wainscot;
  ctx.fillRect(0, 440, CANVAS_W, 80);
  ctx.fillStyle = "#7d5a38";
  ctx.fillRect(0, 440, CANVAS_W, 6);
  // Floor planks.
  ctx.fillStyle = COLORS.floor;
  ctx.fillRect(0, FLOOR_Y, CANVAS_W, SCENE_H - FLOOR_Y);
  ctx.fillStyle = COLORS.floorDark;
  for (let x = 0; x < CANVAS_W; x += 128) {
    ctx.fillRect(x, FLOOR_Y, 3, SCENE_H - FLOOR_Y);
  }
  ctx.fillRect(0, FLOOR_Y, CANVAS_W, 3);
  // Rug under the great clock.
  ctx.fillStyle = COLORS.rugEdge;
  ellipse(ctx, 560, 572, 268, 26);
  ctx.fill();
  ctx.fillStyle = COLORS.rug;
  ellipse(ctx, 560, 572, 248, 20);
  ctx.fill();
  ctx.strokeStyle = COLORS.rugEdge;
  ctx.lineWidth = 2;
  ellipse(ctx, 560, 572, 180, 13);
  ctx.stroke();
  // Door, far left.
  ctx.fillStyle = "#4a2f1d";
  rr(ctx, 24, 300, 116, 220, 40);
  ctx.fill();
  ctx.fillStyle = "#6b4a2f";
  rr(ctx, 32, 312, 100, 208, 34);
  ctx.fill();
  ctx.fillStyle = COLORS.brass;
  ctx.beginPath();
  ctx.arc(120, 420, 6, 0, Math.PI * 2);
  ctx.fill();
  // Pendant lamp with warm light.
  ctx.strokeStyle = "#3a2a1a";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(720, 0);
  ctx.lineTo(720, 66);
  ctx.stroke();
  ctx.fillStyle = "#2e2013";
  ctx.beginPath();
  ctx.moveTo(696, 66);
  ctx.lineTo(744, 66);
  ctx.lineTo(732, 92);
  ctx.lineTo(708, 92);
  ctx.closePath();
  ctx.fill();
  const glow = ctx.createRadialGradient(720, 96, 8, 720, 96, 320);
  const glowAlpha = world.won ? 0.34 : 0.22;
  glow.addColorStop(0, `rgba(255, 207, 125, ${glowAlpha})`);
  glow.addColorStop(1, "rgba(255, 207, 125, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(340, 0, 760, 560);
  ctx.fillStyle = "#ffe9b0";
  ellipse(ctx, 720, 96, 12, 7);
  ctx.fill();
  // Dust motes drifting in the lamplight.
  ctx.fillStyle = "rgba(255, 233, 176, 0.5)";
  for (let i = 0; i < 14; i++) {
    const mx = 620 + ((i * 67 + t * 6) % 220);
    const my = 120 + ((i * 53 + t * 9) % 300);
    ctx.beginPath();
    ctx.arc(mx, my, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

// --- Round window: dusk sky, moon, moths outside ---

function drawWindow(ctx, world) {
  const cx = 1062;
  const cy = 150;
  const r = 88;
  const sky = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
  sky.addColorStop(0, "#1d2745");
  sky.addColorStop(0.55, COLORS.windowSky);
  sky.addColorStop(1, COLORS.windowDusk);
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = sky;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  // Stars.
  ctx.fillStyle = "rgba(255, 244, 214, 0.9)";
  const stars = [[1010, 90], [1030, 120], [1100, 80], [1120, 110], [1000, 140], [1080, 100]];
  for (const [sx, sy] of stars) {
    ctx.beginPath();
    ctx.arc(sx, sy, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  // Moon.
  ctx.fillStyle = "#f7ead0";
  ctx.beginPath();
  ctx.arc(1115, 105, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e3d3ae";
  ctx.beginPath();
  ctx.arc(1110, 101, 4, 0, Math.PI * 2);
  ctx.arc(1120, 110, 3, 0, Math.PI * 2);
  ctx.fill();
  // Distant hills.
  ctx.fillStyle = "#232c47";
  ctx.beginPath();
  ctx.moveTo(cx - r, cy + 40);
  ctx.quadraticCurveTo(cx - 20, cy - 10, cx + 30, cy + 30);
  ctx.quadraticCurveTo(cx + 80, cy + 55, cx + r, cy + 42);
  ctx.lineTo(cx + r, cy + r);
  ctx.lineTo(cx - r, cy + r);
  ctx.closePath();
  ctx.fill();
  // Two small moths outside, drifting.
  ctx.fillStyle = "rgba(242, 234, 216, 0.85)";
  for (let i = 0; i < 2; i++) {
    const mx = 1000 + i * 60 + Math.sin(world.time * 0.7 + i * 2) * 10;
    const my = 120 + i * 26 + Math.cos(world.time * 0.9 + i) * 8;
    ellipse(ctx, mx - 4, my, 5, 3);
    ctx.fill();
    ellipse(ctx, mx + 4, my, 5, 3);
    ctx.fill();
  }
  ctx.restore();
  // Frame + muntins.
  ctx.strokeStyle = COLORS.clockCase;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "#5d4128";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx - r, cy);
  ctx.lineTo(cx + r, cy);
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx, cy + r);
  ctx.stroke();
  ctx.fillStyle = COLORS.brass;
  ctx.beginPath();
  ctx.arc(cx, cy, 6, 0, Math.PI * 2);
  ctx.fill();
}

// --- Wall of small clocks, each showing a different wrong time ---
// The first one stopped at three — until Wren winds it with the brass key.

function drawSmallClocks(ctx, world) {
  const clocks = [
    { x: 92, y: 118, r: 34, h: 3, m: 0 },
    { x: 182, y: 88, r: 26, h: 9, m: 45 },
    { x: 252, y: 148, r: 30, h: 6, m: 30 },
    { x: 142, y: 218, r: 24, h: 1, m: 13 },
    { x: 302, y: 92, r: 22, h: 11, m: 58 },
  ];
  for (let i = 0; i < clocks.length; i++) {
    const c = clocks[i];
    ctx.fillStyle = COLORS.clockCase;
    ctx.beginPath();
    ctx.arc(c.x, c.y, c.r + 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = COLORS.clockFace;
    ctx.beginPath();
    ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#3a2a1a";
    ctx.lineWidth = 2;
    let ha;
    let ma;
    if (i === 0 && world.littleClockFixed) {
      // Wound: it keeps the great clock's time, ticking after the win.
      const sec = world.won ? world.time % 60 : 0;
      ma = (47 + sec / 60) * (Math.PI / 30) - Math.PI / 2;
      ha = (6 + 47 / 60 + sec / 3600) * (Math.PI / 6) - Math.PI / 2;
    } else {
      ha = ((c.h % 12) + c.m / 60) * (Math.PI / 6) - Math.PI / 2;
      ma = c.m * (Math.PI / 30) - Math.PI / 2;
    }
    ctx.beginPath();
    ctx.moveTo(c.x, c.y);
    ctx.lineTo(c.x + Math.cos(ha) * c.r * 0.5, c.y + Math.sin(ha) * c.r * 0.5);
    ctx.moveTo(c.x, c.y);
    ctx.lineTo(c.x + Math.cos(ma) * c.r * 0.8, c.y + Math.sin(ma) * c.r * 0.8);
    ctx.stroke();
    ctx.fillStyle = "#3a2a1a";
    ctx.beginPath();
    ctx.arc(c.x, c.y, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

// --- The Great Clock: the focal point ---

function drawGreatClock(ctx, world) {
  const cx = 560;
  // Case.
  ctx.fillStyle = COLORS.clockCase;
  rr(ctx, 452, 84, 216, 336, 14);
  ctx.fill();
  ctx.fillStyle = "#5d3a22";
  rr(ctx, 462, 94, 196, 316, 10);
  ctx.fill();
  // Crest: a small crescent moon on top.
  ctx.fillStyle = COLORS.clockGold;
  ctx.beginPath();
  ctx.arc(560, 66, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.clockCase;
  ctx.beginPath();
  ctx.arc(566, 62, 13, 0, Math.PI * 2);
  ctx.fill();
  // Face.
  const faceY = 210;
  ctx.fillStyle = COLORS.clockFace;
  ctx.beginPath();
  ctx.arc(cx, faceY, 78, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = COLORS.clockGold;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx, faceY, 78, 0, Math.PI * 2);
  ctx.stroke();
  // Tick marks.
  ctx.strokeStyle = "#3a2a1a";
  ctx.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 66, faceY + Math.sin(a) * 66);
    ctx.lineTo(cx + Math.cos(a) * 74, faceY + Math.sin(a) * 74);
    ctx.stroke();
  }
  // Hands: frozen at dusk (6:47) until wound, then ticking.
  let hourAngle;
  let minuteAngle;
  if (world.won) {
    const sec = world.time % 60;
    minuteAngle = (47 + sec / 60) * (Math.PI / 30) - Math.PI / 2;
    hourAngle = (6 + 47 / 60 + sec / 3600) * (Math.PI / 6) - Math.PI / 2;
  } else {
    hourAngle = (6 + 47 / 60) * (Math.PI / 6) - Math.PI / 2;
    minuteAngle = 47 * (Math.PI / 30) - Math.PI / 2;
  }
  ctx.strokeStyle = "#2e2013";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx, faceY);
  ctx.lineTo(cx + Math.cos(hourAngle) * 40, faceY + Math.sin(hourAngle) * 40);
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, faceY);
  ctx.lineTo(cx + Math.cos(minuteAngle) * 60, faceY + Math.sin(minuteAngle) * 60);
  ctx.stroke();
  ctx.fillStyle = COLORS.clockGold;
  ctx.beginPath();
  ctx.arc(cx, faceY, 6, 0, Math.PI * 2);
  ctx.fill();
  // Works panel below the face: dark until lit, then shows the gears + moth.
  ctx.fillStyle = "#241610";
  rr(ctx, 482, 306, 156, 96, 8);
  ctx.fill();
  if (world.candleLit) {
    const warm = ctx.createRadialGradient(560, 354, 6, 560, 354, 90);
    warm.addColorStop(0, "rgba(255, 207, 125, 0.5)");
    warm.addColorStop(1, "rgba(255, 207, 125, 0)");
    ctx.fillStyle = warm;
    ctx.fillRect(482, 306, 156, 96);
    // Gears, kept to the sides so the pendulum and the moth read clearly.
    ctx.strokeStyle = COLORS.brass;
    ctx.lineWidth = 3;
    for (const [gx, gy, gr] of [[515, 350, 18], [605, 350, 14]]) {
      ctx.beginPath();
      ctx.arc(gx, gy, gr, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4 + world.time * (world.won ? 0.6 : 0);
        ctx.beginPath();
        ctx.moveTo(gx + Math.cos(a) * gr, gy + Math.sin(a) * gr);
        ctx.lineTo(gx + Math.cos(a) * (gr + 6), gy + Math.sin(a) * (gr + 6));
        ctx.stroke();
      }
    }
  }
  // Pendulum: still until wound, then swinging in the middle of the works.
  const swing = world.won ? Math.sin(world.time * 2.2) * 0.22 : 0;
  ctx.strokeStyle = COLORS.brass;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(560, 310);
  ctx.lineTo(560 + Math.sin(swing) * 16, 378);
  ctx.stroke();
  ctx.fillStyle = COLORS.clockGold;
  ellipse(ctx, 560 + Math.sin(swing) * 16, 378, 12, 15);
  ctx.fill();
}

// --- Workbench: drawer, candle, tools, jars ---

function drawWorkbench(ctx, world) {
  // Shelf with jars and gears above the bench.
  ctx.fillStyle = "#4a2f1d";
  ctx.fillRect(856, 356, 380, 10);
  ctx.fillStyle = "#7d8a6a";
  rr(ctx, 880, 322, 26, 34, 6);
  ctx.fill();
  ctx.fillStyle = "#a33e2e";
  rr(ctx, 930, 326, 22, 30, 6);
  ctx.fill();
  ctx.fillStyle = COLORS.brass;
  ctx.beginPath();
  ctx.arc(1000, 340, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#c9973f";
  rr(ctx, 1060, 330, 30, 26, 4);
  ctx.fill();
  ctx.fillStyle = "#5d6e8a";
  rr(ctx, 1090, 324, 24, 32, 6);
  ctx.fill();
  // Bench top and legs.
  ctx.fillStyle = "#6b4a2f";
  ctx.fillRect(836, 440, 416, 22);
  ctx.fillStyle = "#54371f";
  ctx.fillRect(856, 462, 18, 118);
  ctx.fillRect(1214, 462, 18, 118);
  // Drawer: closed until the key is taken, then slid open.
  ctx.fillStyle = "#7d5a38";
  if (world.hasKey) {
    rr(ctx, 866, 466, 120, 54, 6);
    ctx.fill();
    ctx.fillStyle = "#54371f";
    ctx.fillRect(866, 466, 120, 8);
  } else {
    rr(ctx, 880, 466, 104, 54, 6);
    ctx.fill();
    ctx.fillStyle = COLORS.brass;
    ctx.beginPath();
    ctx.arc(932, 493, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  // Candle on the bench until taken (clear of Tobin, who stands right).
  if (!world.hasCandle) {
    ctx.fillStyle = "#f7ead0";
    rr(ctx, 1032, 408, 18, 32, 4);
    ctx.fill();
    const flame = 0.6 + Math.sin(world.time * 9) * 0.25;
    ctx.fillStyle = "#ffcf7d";
    ctx.beginPath();
    ctx.ellipse(1041, 400, 5, 8 * flame + 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff3cf";
    ctx.beginPath();
    ctx.ellipse(1041, 402, 2.5, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Tools: hammer, screwdriver, scattered gears.
  ctx.strokeStyle = "#3a2a1a";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(1085, 440);
  ctx.lineTo(1100, 420);
  ctx.stroke();
  ctx.fillStyle = "#8a8a8a";
  rr(ctx, 1092, 408, 22, 12, 4);
  ctx.fill();
  ctx.strokeStyle = COLORS.brass;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(990, 428, 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(1020, 432, 7, 0, Math.PI * 2);
  ctx.stroke();
}

// --- Tobin, the clockmaker ---

function drawTobin(ctx, world) {
  const x = TOBIN.standX;
  const y = TOBIN.standY;
  const polish = Math.sin(world.time * 1.4) * 4;
  // Shadow.
  ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
  ellipse(ctx, x, y + 4, 52, 8);
  ctx.fill();
  // Coat.
  ctx.fillStyle = COLORS.tobinCoat;
  ctx.beginPath();
  ctx.moveTo(x - 34, y);
  ctx.lineTo(x - 30, y - 150);
  ctx.quadraticCurveTo(x, y - 168, x + 30, y - 150);
  ctx.lineTo(x + 34, y);
  ctx.closePath();
  ctx.fill();
  // Apron.
  ctx.fillStyle = "#d9c9a8";
  ctx.beginPath();
  ctx.moveTo(x - 22, y - 6);
  ctx.lineTo(x - 20, y - 132);
  ctx.lineTo(x + 20, y - 132);
  ctx.lineTo(x + 22, y - 6);
  ctx.closePath();
  ctx.fill();
  // Arm polishing a gear (gentle motion).
  ctx.strokeStyle = COLORS.tobinCoat;
  ctx.lineWidth = 13;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - 24, y - 128);
  ctx.lineTo(x - 52, y - 96 + polish);
  ctx.stroke();
  ctx.fillStyle = COLORS.brass;
  ctx.beginPath();
  ctx.arc(x - 54, y - 94 + polish, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#3a2a1a";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x - 54, y - 94 + polish, 10, 0, Math.PI * 2);
  ctx.stroke();
  // Head, beard, spectacles, cap.
  ctx.fillStyle = "#e8c39a";
  ctx.beginPath();
  ctx.arc(x, y - 178, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e8e2d4";
  ctx.beginPath();
  ctx.moveTo(x - 20, y - 172);
  ctx.quadraticCurveTo(x - 22, y - 138, x, y - 134);
  ctx.quadraticCurveTo(x + 22, y - 138, x + 20, y - 172);
  ctx.quadraticCurveTo(x, y - 160, x - 20, y - 172);
  ctx.fill();
  ctx.strokeStyle = "#3a2a1a";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x - 9, y - 180, 7, 0, Math.PI * 2);
  ctx.arc(x + 9, y - 180, 7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 2, y - 180);
  ctx.lineTo(x + 2, y - 180);
  ctx.stroke();
  ctx.fillStyle = "#4a5a3a";
  ctx.beginPath();
  ctx.arc(x, y - 196, 24, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x - 26, y - 198, 52, 6);
  ctx.fillStyle = "#2e2013";
  ctx.beginPath();
  ctx.arc(x - 8, y - 179, 1.8, 0, Math.PI * 2);
  ctx.arc(x + 8, y - 179, 1.8, 0, Math.PI * 2);
  ctx.fill();
}

// --- Wren, the player: hooded apprentice, teal cloak, satchel ---

function drawWren(ctx, world) {
  const wren = world.wren;
  const x = wren.x;
  const y = FLOOR_Y;
  const f = wren.facing;
  const walking = wren.walking;
  const bob = walking ? Math.abs(Math.sin(wren.bob)) * 4 : Math.sin(world.time * 1.8) * 1.5;
  const legSwing = walking ? Math.sin(wren.bob) * 14 : 0;
  // Shadow.
  ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
  ellipse(ctx, x, y + 4, 34, 6);
  ctx.fill();
  // Legs.
  ctx.strokeStyle = "#3a2a1a";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x, y - 52 + bob * 0.3);
  ctx.lineTo(x - 8 + legSwing, y);
  ctx.moveTo(x, y - 52 + bob * 0.3);
  ctx.lineTo(x + 8 - legSwing, y);
  ctx.stroke();
  // Cloak.
  ctx.fillStyle = COLORS.teal;
  ctx.beginPath();
  ctx.moveTo(x - 24, y - 48 + bob * 0.3);
  ctx.quadraticCurveTo(x - 28, y - 108 + bob, x, y - 112 + bob);
  ctx.quadraticCurveTo(x + 28, y - 108 + bob, x + 24, y - 48 + bob * 0.3);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS.tealDark;
  ctx.beginPath();
  ctx.moveTo(x - 24, y - 48 + bob * 0.3);
  ctx.lineTo(x + 24, y - 48 + bob * 0.3);
  ctx.lineTo(x + 20, y - 62 + bob * 0.3);
  ctx.lineTo(x - 20, y - 62 + bob * 0.3);
  ctx.closePath();
  ctx.fill();
  // Satchel on the far side.
  ctx.fillStyle = "#8a6a4f";
  ellipse(ctx, x - f * 20, y - 72 + bob, 11, 13);
  ctx.fill();
  ctx.strokeStyle = "#6b4a2f";
  ctx.lineWidth = 2;
  ellipse(ctx, x - f * 20, y - 72 + bob, 11, 13);
  ctx.stroke();
  // Hood + face.
  ctx.fillStyle = COLORS.tealDark;
  ctx.beginPath();
  ctx.arc(x, y - 122 + bob, 19, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f2c9a0";
  ctx.beginPath();
  ctx.arc(x + f * 5, y - 120 + bob, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#2e2013";
  ctx.beginPath();
  ctx.arc(x + f * 9, y - 122 + bob, 1.8, 0, Math.PI * 2);
  ctx.fill();
}

// --- The moon-moth ---

function drawMoth(ctx, world) {
  const moth = world.moth;
  if (moth.mode === "hidden") return;
  let x = moth.x;
  let y = moth.y;
  let flutter = 0;
  if (moth.mode === "works") {
    flutter = Math.sin(world.time * 7) * 4;
    y += Math.sin(world.time * 9) * 3;
  } else if (moth.mode === "flying") {
    flutter = Math.sin(world.time * 14) * 6;
  }
  ctx.save();
  ctx.shadowColor = "rgba(255, 240, 200, 0.9)";
  ctx.shadowBlur = 16;
  ctx.fillStyle = COLORS.moth;
  const flap = moth.mode === "window" ? 0.4 : 0.9 + Math.sin(world.time * 12) * 0.35;
  ctx.save();
  ctx.translate(x, y + flutter);
  ctx.rotate(-0.3);
  ellipse(ctx, -8, -3, 10, 5 * flap + 2);
  ctx.fill();
  ellipse(ctx, 8, -3, 10, 5 * flap + 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = "#6b5a3a";
  ellipse(ctx, x, y + flutter, 3, 7);
  ctx.fill();
  ctx.restore();
}

// --- Hotspot markers: pulsing gold rings + name tags ---

function drawHotspots(ctx, world) {
  const pulse = 0.55 + Math.sin(world.time * 2.4) * 0.25;
  ctx.textAlign = "center";
  ctx.font = "600 13px Georgia, 'Times New Roman', serif";
  for (const key of ["clock", "workbench", "window", "little"]) {
    const hs = HOTSPOTS[key];
    const { x, y } = hs.marker;
    ctx.strokeStyle = `rgba(232, 182, 76, ${pulse})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(x, y, 12 + Math.sin(world.time * 2.4) * 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = `rgba(232, 182, 76, ${pulse})`;
    ctx.beginPath();
    ctx.arc(x, y, 3.5, 0, Math.PI * 2);
    ctx.fill();
    // Name tag.
    const label = hs.name;
    const w = ctx.measureText(label).width + 18;
    const ly = y - 34;
    ctx.fillStyle = "rgba(36, 26, 18, 0.88)";
    rr(ctx, x - w / 2, ly - 11, w, 22, 11);
    ctx.fill();
    ctx.strokeStyle = "rgba(217, 164, 65, 0.7)";
    ctx.lineWidth = 1;
    rr(ctx, x - w / 2, ly - 11, w, 22, 11);
    ctx.stroke();
    ctx.fillStyle = "#f7ead0";
    ctx.fillText(label, x, ly + 4);
  }
  ctx.textAlign = "left";
}

// --- Chime notes after the win ---

function drawChimeNotes(ctx, world) {
  if (!world.won) return;
  ctx.font = "700 22px Georgia, serif";
  ctx.fillStyle = "rgba(255, 220, 140, 0.9)";
  ctx.textAlign = "center";
  const symbols = ["♪", "♫", "♪", "♫", "♪", "♫", "♪"];
  world.chimeNotes.forEach((n, i) => {
    const age = world.time - n.born + n.t;
    if (age < 0) return;
    const ny = n.y - age * 26;
    const alpha = Math.max(0, 0.9 - age * 0.25);
    ctx.fillStyle = `rgba(255, 220, 140, ${alpha})`;
    ctx.fillText(symbols[i % symbols.length], n.x + Math.sin(age * 2 + i) * 6, ny);
  });
  ctx.textAlign = "left";
}

// --- Dialogue bar ---

function drawDialogue(ctx, world) {
  ctx.fillStyle = COLORS.dialogueBg;
  ctx.fillRect(0, DIALOGUE_Y, CANVAS_W, DIALOGUE_H);
  ctx.fillStyle = COLORS.dialogueBorder;
  ctx.fillRect(0, DIALOGUE_Y, CANVAS_W, 3);
  const d = world.dialogue;
  if (!d) return;
  // Speaker in gold, text in cream, two lines fit the bar.
  ctx.font = "700 15px Georgia, 'Times New Roman', serif";
  const speakerLabel = d.speaker + ": ";
  const speakerW = ctx.measureText(speakerLabel).width;
  ctx.fillStyle = COLORS.clockGold;
  ctx.fillText(speakerLabel, 28, DIALOGUE_Y + 24);
  ctx.fillStyle = COLORS.text;
  ctx.font = "15px Georgia, 'Times New Roman', serif";
  const lines = wrapText(ctx, d.text, 1060);
  if (lines[0]) ctx.fillText(lines[0], 28 + speakerW, DIALOGUE_Y + 24);
  if (lines[1]) ctx.fillText(lines[1], 28, DIALOGUE_Y + 45);
  if (world.dialogueQueue.length) {
    ctx.fillStyle = COLORS.textDim;
    ctx.font = "13px Georgia, serif";
    ctx.fillText("▼", CANVAS_W - 40, DIALOGUE_Y + 34);
  }
}

// --- Inventory strip ---

function drawKeyIcon(ctx, x, y, s) {
  ctx.strokeStyle = COLORS.brass;
  ctx.fillStyle = COLORS.brass;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, 7 * s, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 6 * s, y);
  ctx.lineTo(x + 22 * s, y);
  ctx.moveTo(x + 16 * s, y);
  ctx.lineTo(x + 16 * s, y + 7 * s);
  ctx.moveTo(x + 21 * s, y);
  ctx.lineTo(x + 21 * s, y + 5 * s);
  ctx.stroke();
}

function drawCandleIcon(ctx, x, y, s) {
  ctx.fillStyle = "#f7ead0";
  rr(ctx, x - 5 * s, y - 8 * s, 10 * s, 18 * s, 2 * s);
  ctx.fill();
  ctx.fillStyle = "#ffcf7d";
  ctx.beginPath();
  ctx.ellipse(x, y - 13 * s, 3.5 * s, 6 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fff3cf";
  ctx.beginPath();
  ctx.ellipse(x, y - 12 * s, 1.8 * s, 3 * s, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawInventory(ctx, world) {
  ctx.fillStyle = COLORS.inventoryBg;
  ctx.fillRect(0, INVENTORY_Y, CANVAS_W, INVENTORY_H);
  ctx.fillStyle = COLORS.dialogueBorder;
  ctx.fillRect(0, INVENTORY_Y, CANVAS_W, 2);
  // Title + hint on the left.
  ctx.fillStyle = COLORS.clockGold;
  ctx.font = "700 17px Georgia, 'Times New Roman', serif";
  ctx.fillText(GAME_TITLE, 28, INVENTORY_Y + 24);
  ctx.fillStyle = COLORS.textDim;
  ctx.font = "13px Georgia, 'Times New Roman', serif";
  ctx.fillText("Click a gold ring to walk there. Right-click to look. Click Tobin to talk. 1 / 2 select an item.", 28, INVENTORY_Y + 46);
  // Item slots.
  const labels = ["Brass Key", "Candle"];
  for (let i = 0; i < 2; i++) {
    const sx = SLOT_X0 + i * (SLOT_W + 10);
    const itemId = i === 0 ? "key" : "candle";
    const owned = world.inventory.includes(itemId);
    const selected = world.selectedItem === itemId;
    ctx.fillStyle = selected ? "#3a2c14" : "#2a2015";
    rr(ctx, sx, SLOT_Y, SLOT_W, SLOT_H, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? COLORS.gold : "#6b5a3a";
    ctx.lineWidth = selected ? 2.5 : 1.5;
    rr(ctx, sx, SLOT_Y, SLOT_W, SLOT_H, 8);
    ctx.stroke();
    if (owned) {
      if (itemId === "key") drawKeyIcon(ctx, sx + 22, SLOT_Y + 24, 1.1);
      else drawCandleIcon(ctx, sx + 22, SLOT_Y + 26, 1.1);
      ctx.fillStyle = COLORS.text;
      ctx.font = "12px Georgia, serif";
      ctx.fillText(labels[i], sx + 48, SLOT_Y + 28);
    } else {
      ctx.fillStyle = "#6b5a3a";
      ctx.font = "12px Georgia, serif";
      ctx.fillText("—", sx + 48, SLOT_Y + 28);
    }
  }
  // Restart + mute buttons.
  ctx.fillStyle = "#2a2015";
  rr(ctx, RESTART_BTN.x, RESTART_BTN.y, RESTART_BTN.w, RESTART_BTN.h, 6);
  ctx.fill();
  ctx.strokeStyle = "#6b5a3a";
  ctx.lineWidth = 1.5;
  rr(ctx, RESTART_BTN.x, RESTART_BTN.y, RESTART_BTN.w, RESTART_BTN.h, 6);
  ctx.stroke();
  ctx.fillStyle = COLORS.text;
  ctx.font = "15px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("↺", RESTART_BTN.x + 22, RESTART_BTN.y + 25);
  ctx.fillStyle = "#2a2015";
  rr(ctx, MUTE_BTN.x, MUTE_BTN.y, MUTE_BTN.w, MUTE_BTN.h, 6);
  ctx.fill();
  ctx.strokeStyle = "#6b5a3a";
  rr(ctx, MUTE_BTN.x, MUTE_BTN.y, MUTE_BTN.w, MUTE_BTN.h, 6);
  ctx.stroke();
  ctx.fillStyle = COLORS.text;
  ctx.fillText(isMutedLabel(world) ? "♪̸" : "♪", MUTE_BTN.x + 22, MUTE_BTN.y + 25);
  ctx.textAlign = "left";
}

function isMutedLabel(world) {
  return world.muted;
}

// --- Win banner ---

function drawWinBanner(ctx, world) {
  if (!world.won) return;
  const bw = 560;
  const bh = 84;
  const bx = (CANVAS_W - bw) / 2;
  const by = 210;
  ctx.fillStyle = "rgba(36, 26, 18, 0.92)";
  rr(ctx, bx, by, bw, bh, 12);
  ctx.fill();
  ctx.strokeStyle = COLORS.clockGold;
  ctx.lineWidth = 2;
  rr(ctx, bx, by, bw, bh, 12);
  ctx.stroke();
  ctx.fillStyle = COLORS.clockGold;
  ctx.font = "700 30px Georgia, 'Times New Roman', serif";
  ctx.textAlign = "center";
  ctx.fillText(LINES.winBanner, CANVAS_W / 2, by + 40);
  ctx.fillStyle = COLORS.text;
  ctx.font = "15px Georgia, serif";
  ctx.fillText(LINES.winBannerSub, CANVAS_W / 2, by + 66);
  ctx.textAlign = "left";
}

// --- Hover tooltip: the cursor says what answers back ---

function drawHoverLabel(ctx, world) {
  const hover = world.hover;
  if (!hover || !hover.label) return;
  ctx.font = "600 13px Georgia, 'Times New Roman', serif";
  const w = ctx.measureText(hover.label).width + 20;
  let x = hover.x + 16;
  let y = hover.y - 14;
  if (x + w > CANVAS_W - 8) x = hover.x - w - 12;
  if (y < 8) y = hover.y + 20;
  ctx.fillStyle = "rgba(36, 26, 18, 0.92)";
  rr(ctx, x, y, w, 24, 12);
  ctx.fill();
  ctx.strokeStyle = "rgba(217, 164, 65, 0.8)";
  ctx.lineWidth = 1;
  rr(ctx, x, y, w, 24, 12);
  ctx.stroke();
  ctx.fillStyle = "#f7ead0";
  ctx.fillText(hover.label, x + 10, y + 17);
}

// --- Vignette + warm light after the win ---

function drawLight(ctx, world) {
  const warm = ctx.createRadialGradient(560, 240, 60, 560, 240, 700);
  warm.addColorStop(0, `rgba(255, 207, 125, ${world.won ? 0.16 : 0.05})`);
  warm.addColorStop(1, "rgba(255, 207, 125, 0)");
  ctx.fillStyle = warm;
  ctx.fillRect(0, 0, CANVAS_W, SCENE_H);
  const vig = ctx.createRadialGradient(640, 300, 260, 640, 300, 760);
  vig.addColorStop(0, "rgba(0, 0, 0, 0)");
  vig.addColorStop(1, "rgba(20, 12, 6, 0.35)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, CANVAS_W, SCENE_H);
}

// --- Main render ---

export function render(ctx, world) {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  drawRoom(ctx, world);
  drawSmallClocks(ctx, world);
  drawWindow(ctx, world);
  drawGreatClock(ctx, world);
  drawWorkbench(ctx, world);
  drawTobin(ctx, world);
  drawWren(ctx, world);
  drawMoth(ctx, world);
  drawHotspots(ctx, world);
  drawChimeNotes(ctx, world);
  drawLight(ctx, world);
  drawWinBanner(ctx, world);
  drawDialogue(ctx, world);
  drawInventory(ctx, world);
  drawHoverLabel(ctx, world);
}
