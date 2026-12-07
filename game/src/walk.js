// walk.js — Wren walks to the clicked spot, then the action runs.
// One job: walking and using answer at once (the player never waits on a cutscene).

import { WALK_SPEED, FLOOR_Y } from "./config.js";
import { doHotspot, talkToTobin } from "./world.js";

// Ask Wren to walk to x, then run the action when she arrives.
export function walkTo(world, x, action) {
  world.wren.targetX = x;
  world.wren.walking = true;
  world.pendingAction = action || null;
  // Face the way she is going.
  if (x < world.wren.x) world.wren.facing = -1;
  if (x > world.wren.x) world.wren.facing = 1;
}

export function updateWalk(world, dt) {
  const wren = world.wren;
  if (!wren.walking || wren.targetX === null) return;
  const dx = wren.targetX - wren.x;
  const step = WALK_SPEED * dt;
  if (Math.abs(dx) <= step) {
    wren.x = wren.targetX;
    wren.walking = false;
    wren.targetX = null;
    wren.bob = 0;
    const action = world.pendingAction;
    world.pendingAction = null;
    if (action) runAction(world, action);
    return;
  }
  wren.x += Math.sign(dx) * step;
  wren.facing = dx > 0 ? 1 : -1;
  wren.bob += dt * 11;
}

function runAction(world, action) {
  if (action.kind === "tobin") {
    talkToTobin(world);
    return;
  }
  if (action.kind === "hotspot") {
    doHotspot(world, action.id, action.itemId);
  }
}

// Where Wren stands on the floor.
export function wrenFeet(world) {
  return { x: world.wren.x, y: FLOOR_Y };
}
