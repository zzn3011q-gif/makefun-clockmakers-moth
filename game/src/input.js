// input.js — mouse, touch and keyboard for "The Clockmaker's Moth".
// One job: turn a click into "walk there, then do it", and a hover into a label.

import { HOTSPOTS, TOBIN } from "./config.js";
import { uiHit } from "./paint.js";
import { walkTo } from "./walk.js";
import { selectItem, advanceDialogue, resetWorld, hoverLabel, lookAt } from "./world.js";
import { ensureAudio, toggleMute } from "./audio.js";

function toCanvasCoords(canvas, e) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return {
    x: (e.clientX - rect.left) * scaleX,
    y: (e.clientY - rect.top) * scaleY,
  };
}

function inRect(x, y, r) {
  return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
}

function hotspotAt(x, y) {
  for (const key of ["clock", "workbench", "window", "little"]) {
    if (inRect(x, y, HOTSPOTS[key].rect)) return key;
  }
  return null;
}

export function bindInput(canvas, world) {
  canvas.addEventListener("contextmenu", (e) => e.preventDefault());

  // Right-click Look: the second verb. No walk — just look and learn.
  canvas.addEventListener("mousedown", (e) => {
    if (e.button !== 2) return;
    const { x, y } = toCanvasCoords(canvas, e);
    if (y >= 600) return;
    if (inRect(x, y, TOBIN.rect)) {
      lookAt(world, "tobin");
      return;
    }
    const hs = hotspotAt(x, y);
    if (hs) lookAt(world, hs);
  });

  canvas.addEventListener("mousemove", (e) => {
    const { x, y } = toCanvasCoords(canvas, e);
    const ui = uiHit(x, y);
    let label = null;
    let pointer = false;
    if (ui) {
      if (ui.kind === "slot") {
        const itemId = ui.slot === 0 ? "key" : "candle";
        label = world.inventory.includes(itemId)
          ? itemId === "key" ? "Brass Key — click to select" : "Candle — click to select"
          : "Empty slot";
        pointer = true;
      } else if (ui.kind === "mute") {
        label = world.muted ? "Sound: off — click for on" : "Sound: on — click for off";
        pointer = true;
      } else if (ui.kind === "restart") {
        label = "Start over";
        pointer = true;
      }
    } else if (y < 600) {
      if (inRect(x, y, TOBIN.rect)) {
        label = hoverLabel(world, "tobin");
        pointer = true;
      } else {
        const hs = hotspotAt(x, y);
        if (hs) {
          label = hoverLabel(world, hs);
          pointer = true;
        }
      }
    }
    world.hover = label ? { x, y, label } : null;
    canvas.style.cursor = pointer ? "pointer" : "default";
  });

  canvas.addEventListener("click", (e) => {
    ensureAudio();
    const { x, y } = toCanvasCoords(canvas, e);
    const ui = uiHit(x, y);
    if (ui) {
      if (ui.kind === "dialogue") {
        advanceDialogue(world);
        return;
      }
      if (ui.kind === "slot") {
        selectItem(world, ui.slot === 0 ? "key" : "candle");
        return;
      }
      if (ui.kind === "mute") {
        world.muted = toggleMute();
        return;
      }
      if (ui.kind === "restart") {
        resetWorld(world);
        return;
      }
      return; // inventory strip: nothing else to do.
    }
    if (y >= 600) return;
    // Tobin first: he stands in front of the bench.
    if (inRect(x, y, TOBIN.rect)) {
      walkTo(world, TOBIN.groundX, { kind: "tobin" });
      return;
    }
    const hs = hotspotAt(x, y);
    if (hs) {
      const itemId = world.selectedItem;
      walkTo(world, HOTSPOTS[hs].groundX, {
        kind: "hotspot",
        id: hs,
        itemId,
      });
      // An item is used once, then put away: the next click acts bare-handed,
      // so the player never gets stuck re-using the same item by accident.
      if (itemId) world.selectedItem = null;
      return;
    }
    // Empty floor or wall: just walk there. No dead ends, no punishment.
    const tx = Math.max(60, Math.min(1240, x));
    walkTo(world, tx, null);
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "m" || e.key === "M") {
      world.muted = toggleMute();
    } else if (e.key === "r" || e.key === "R") {
      resetWorld(world);
    } else if (e.key === "1") {
      selectItem(world, "key");
    } else if (e.key === "2") {
      selectItem(world, "candle");
    } else if (e.key === "Escape") {
      world.selectedItem = null;
    }
  });
}
