// world.js — game state, the puzzle chain, Tobin's memory, dialogue, inventory.
// One job: what is true in the workshop, and what happens when the player acts.

import { HOTSPOTS, TOBIN, LINES, TOBIN_TALK, SMALL_CLOCK_JOKES, LOOK, ITEMS } from "./config.js";
import { playPickup, playChime, playFlutter, playTalk, playTick } from "./audio.js";

export function createWorld() {
  return {
    // Puzzle flags. The chain: key + candle -> light the works -> free the moth -> wind.
    hasKey: false,
    hasCandle: false,
    candleLit: false,
    mothSeen: false,
    mothFreed: false,
    clockWound: false,
    won: false,
    // Side puzzle: the little clock stopped at three. Optional, never gates the win.
    littleClockFixed: false,
    triedWindEarly: false,
    metMoth: false,
    // Inventory holds exactly two objects; both must be visible in the screenshots.
    inventory: [],
    selectedItem: null,
    // Dialogue: one line on screen, the rest queued.
    dialogue: null,
    dialogueQueue: [],
    // Tobin cycles his lines per progress state (graded hints, in-game hint book).
    tobinCycle: 0,
    jokeCycle: 0,
    // The moth: hidden -> in the works -> flying -> resting at the window.
    moth: { mode: "hidden", x: 600, y: 352, t: 0 },
    // Wren, the player, walks to a hotspot and then the action runs.
    wren: { x: 150, targetX: null, walking: false, facing: 1, bob: 0 },
    pendingAction: null, // { kind: 'hotspot'|'tobin', id, itemId }
    time: 0,
    tickAcc: 0,
    chimeNotes: [],
    muted: false,
    hover: null, // { x, y, label } set by input.js for the tooltip
  };
}

export function resetWorld(world) {
  const fresh = createWorld();
  Object.assign(world, fresh);
  say(world, LINES.intro.speaker, LINES.intro.text);
}

// --- Dialogue ---

export function say(world, speaker, text) {
  world.dialogue = { speaker, text };
  playTalk();
}

export function sayLines(world, lines) {
  if (!lines.length) return;
  const [first, ...rest] = lines;
  world.dialogueQueue = rest.map((l) => ({ speaker: l.speaker, text: l.text }));
  say(world, first.speaker, first.text);
}

export function advanceDialogue(world) {
  if (world.dialogueQueue.length) {
    const next = world.dialogueQueue.shift();
    say(world, next.speaker, next.text);
    return true;
  }
  return false;
}

// --- Inventory ---

export function giveItem(world, itemId) {
  if (!world.inventory.includes(itemId)) {
    world.inventory.push(itemId);
    playPickup();
  }
}

export function selectItem(world, itemId) {
  if (world.inventory.includes(itemId)) {
    world.selectedItem = world.selectedItem === itemId ? null : itemId;
  }
}

// --- Tobin's memory: his lines change with what the player has done. ---

function tobinState(world) {
  if (world.won) return "won";
  if (world.mothFreed) return "mothFreed";
  if (world.mothSeen) return "mothSeen";
  if (world.hasKey && world.hasCandle) return "hasBoth";
  if (world.hasKey) return "hasKey";
  return "start";
}

export function talkToTobin(world) {
  const state = tobinState(world);
  const lines = TOBIN_TALK[state];
  const line = lines[world.tobinCycle % lines.length];
  world.tobinCycle += 1;
  say(world, "Tobin", line);
}

// --- The puzzle chain. Every puzzle is a lock, a key and a door. ---

function windClock(world) {
  world.clockWound = true;
  world.won = true;
  playChime();
  world.chimeNotes = [];
  for (let i = 0; i < 7; i++) {
    world.chimeNotes.push({ x: 560 + (i - 3) * 26, y: 120 - i * 8, t: -i * 0.18, born: world.time });
  }
  sayLines(world, [LINES.win, { speaker: "Wren", text: "Tick. Tock. Tick. Tock. The whole room is breathing again." }]);
}

export function doHotspot(world, hotspotId, itemId) {
  const item = itemId || null;
  if (hotspotId === "workbench") {
    if (item === "key") {
      say(world, LINES.wrongKeyOnBench.speaker, LINES.wrongKeyOnBench.text);
      return;
    }
    if (item === "candle") {
      say(world, LINES.wrongCandleOnBench.speaker, LINES.wrongCandleOnBench.text);
      return;
    }
    if (!world.hasKey) {
      world.hasKey = true;
      giveItem(world, ITEMS.key.id);
      say(world, LINES.takeKey.speaker, LINES.takeKey.text);
      return;
    }
    if (!world.hasCandle) {
      world.hasCandle = true;
      giveItem(world, ITEMS.candle.id);
      say(world, LINES.takeCandle.speaker, LINES.takeCandle.text);
      return;
    }
    say(world, LINES.benchDone.speaker, LINES.benchDone.text);
    return;
  }

  if (hotspotId === "clock") {
    if (item === "candle") {
      if (!world.candleLit) {
        world.candleLit = true;
        world.mothSeen = true;
        world.metMoth = true;
        world.moth.mode = "works";
        world.moth.x = 600;
        world.moth.y = 352;
        playFlutter();
        sayLines(world, [
          LINES.candleOnClock,
          { speaker: "Tobin", text: "Careful — that's a moon-moth. It only lands where the light is honest." },
        ]);
      } else {
        say(world, LINES.candleAlreadyLit.speaker, LINES.candleAlreadyLit.text);
      }
      return;
    }
    if (item === "key") {
      if (!world.mothFreed) {
        world.triedWindEarly = true;
        say(world, LINES.windTooEarly.speaker, LINES.windTooEarly.text);
      } else if (!world.clockWound) {
        windClock(world);
      } else {
        say(world, LINES.clockWound.speaker, LINES.clockWound.text);
      }
      return;
    }
    // No item: look, or free the moth once it is revealed.
    if (world.mothSeen && !world.mothFreed) {
      world.mothFreed = true;
      world.moth.mode = "flying";
      world.moth.t = 0;
      world.moth.x = 600;
      world.moth.y = 352;
      playFlutter();
      sayLines(world, [LINES.mothFreed, LINES.mothFreedTobin]);
      return;
    }
    if (world.clockWound) {
      say(world, LINES.clockWound.speaker, LINES.clockWound.text);
      return;
    }
    if (world.mothFreed) {
      say(world, LINES.windReady.speaker, LINES.windReady.text);
      return;
    }
    if (world.candleLit) {
      say(world, LINES.clockDarkAgain.speaker, LINES.clockDarkAgain.text);
      return;
    }
    say(world, LINES.clockDark.speaker, LINES.clockDark.text);
    return;
  }

  if (hotspotId === "window") {
    if (item === "key") {
      say(world, LINES.wrongKeyOnWindow.speaker, LINES.wrongKeyOnWindow.text);
      return;
    }
    if (item === "candle") {
      say(world, LINES.wrongCandleOnWindow.speaker, LINES.wrongCandleOnWindow.text);
      return;
    }
    if (world.mothFreed) {
      say(world, LINES.windowMoth.speaker, LINES.windowMoth.text);
      return;
    }
    world.metMoth = true;
    say(world, LINES.windowDusk.speaker, LINES.windowDusk.text);
    return;
  }

  if (hotspotId === "little") {
    if (item === "key") {
      if (!world.littleClockFixed) {
        world.littleClockFixed = true;
        playTick();
        say(world, LINES.littleWound.speaker, LINES.littleWound.text);
      } else {
        say(world, LINES.littleTicking.speaker, LINES.littleTicking.text);
      }
      return;
    }
    if (item === "candle") {
      say(world, LINES.littleCandle.speaker, LINES.littleCandle.text);
      return;
    }
    // No item: examine the wall of small clocks, one joke at a time.
    if (world.littleClockFixed) {
      say(world, LINES.littleTicking.speaker, LINES.littleTicking.text);
      return;
    }
    const joke = SMALL_CLOCK_JOKES[world.jokeCycle % SMALL_CLOCK_JOKES.length];
    world.jokeCycle += 1;
    say(world, "Wren", joke);
    return;
  }
}

// Right-click Look: the second verb. No walk, just a look and a line.
export function lookAt(world, targetId) {
  const line = LOOK[targetId];
  if (!line) return;
  say(world, line.speaker, line.text);
}

// What the hover label says for a hotspot, given the selected item.
export function hoverLabel(world, hotspotId) {
  const sel = world.selectedItem;
  if (hotspotId === "tobin") return "Tobin — Talk";
  const hs = HOTSPOTS[hotspotId];
  if (!hs) return "";
  if (sel === "key" && hotspotId === "clock") {
    return world.mothFreed ? "Great Clock — Wind it" : "Great Clock — Wind it (the moth first)";
  }
  if (sel === "candle" && hotspotId === "clock") {
    return world.candleLit ? "Great Clock — Already lit" : "Great Clock — Light the works";
  }
  if (sel === "key" && hotspotId === "little") {
    return world.littleClockFixed ? "Little Clock — Already wound" : "Little Clock — Wind it";
  }
  if (sel === "candle" && hotspotId === "little") {
    return "Little Clock — Needs winding, not light";
  }
  if (sel) return `${hs.name} — Use ${sel === "key" ? "Brass Key" : "Candle"}`;
  if (hotspotId === "clock") return "Great Clock — Look";
  if (hotspotId === "little") {
    return world.littleClockFixed
      ? "Little Clock — Ticking again"
      : "Little Clock — Stopped at three";
  }
  if (hotspotId === "workbench") {
    if (!world.hasKey) return "Workbench — Open the drawer";
    if (!world.hasCandle) return "Workbench — Take the candle";
    return "Workbench — Look";
  }
  return "Round Window — Look outside";
}

export function updateWorld(world, dt) {
  world.time += dt;
  // The moth flies from the works to the window over ~1.6s, then rests there.
  const moth = world.moth;
  if (moth.mode === "flying") {
    moth.t += dt;
    const k = Math.min(1, moth.t / 1.6);
    const ease = 1 - Math.pow(1 - k, 2);
    moth.x = 600 + (1062 - 600) * ease;
    moth.y = 352 + (150 - 352) * ease - Math.sin(k * Math.PI) * 90;
    if (k >= 1) {
      moth.mode = "window";
      moth.x = 1062;
      moth.y = 150;
    }
  }
  // After the win, the clock ticks once a second and the room keeps time.
  if (world.won) {
    world.tickAcc += dt;
    if (world.tickAcc >= 1) {
      world.tickAcc -= 1;
      playTick();
    }
  }
}
