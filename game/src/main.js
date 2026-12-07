// main.js — boot and game loop for "The Clockmaker's Moth".
// One job: start the world, run the loop, render one frozen frame for ?shot=N.

import { CANVAS_W, CANVAS_H, LINES } from "./config.js";
import { createWorld, say, updateWorld } from "./world.js";
import { updateWalk } from "./walk.js";
import { bindInput } from "./input.js";
import { render } from "./paint.js";
import { shotNumber, applyShot } from "./shots.js";

function boot() {
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const world = createWorld();
  say(world, LINES.intro.speaker, LINES.intro.text);
  bindInput(canvas, world);

  // For debugging and for the screenshot pass: the live world, on the window.
  window.__game = { world, canvas };

  const shot = shotNumber();
  if (shot) {
    // A staged screenshot: one deterministic frame, no loop, no time passing.
    applyShot(world, shot);
    render(ctx, world);
    return;
  }

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    updateWorld(world, dt);
    updateWalk(world, dt);
    render(ctx, world);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
