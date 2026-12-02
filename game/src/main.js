// Boot and the one loop: the engine advances in real time, the renderer paints what is
// there, and input is read as the player types. The game moves between three screens:
// how-to-play, play and round over.
//
// ?seed=N fixes the family dealing. ?shot=start|play|end (with &seed=N) stages that scene
// instead of running the loop, paints it twice and sets window.__shotReady for a screenshot.
import { BEST_KEY } from "./config.js";
import { createRandom } from "./random.js";
import { createEngine, SCREEN_HOW, SCREEN_OVER, SCREEN_PLAY } from "./engine.js";
import { createRenderer } from "./render.js";
import { stageShot } from "./shots.js";

const params = new URLSearchParams(window.location.search);
const shot = params.get("shot");
const seedParam = Number.parseInt(params.get("seed") || "", 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const app = document.getElementById("app");
const status = document.getElementById("status");
const engine = createEngine(createRandom(seed));
const renderer = createRenderer(app);

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) || "0", 10) || 0;
  } catch (err) {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch (err) {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

if (shot) {
  const scene = stageShot(shot, engine);
  let painted = 0;
  (function paint() {
    renderer.render(engine.state, scene.best, false, false);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  })();
} else {
  runGame();
}

function runGame() {
  let best = readBest();
  let paused = false;
  let isNewBest = false;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function paint() {
    renderer.render(engine.state, best, paused, isNewBest);
  }

  function startRound() {
    isNewBest = false;
    engine.startRound();
    paused = false;
    paint();
    renderer.focusGuess();
    announce("Round " + engine.state.round + ". Rhyme with " + engine.state.family.ending + ". Sixty seconds.");
  }

  function endRound() {
    if (engine.state.score > best) {
      best = engine.state.score;
      isNewBest = true;
      saveBest(best);
    }
    paint();
    announce("Time is up. Round score " + engine.state.score + ". Best " + best + ".");
  }

  function shout() {
    const input = document.getElementById("guess");
    if (!input) return;
    const result = engine.submit(input.value);
    input.value = "";
    paint();
    renderer.focusGuess();
    if (result && result.ok) announce("+" + result.points + " for " + result.word + ".");
    else if (result) announce(engine.state.feedback.text);
  }

  app.addEventListener("click", function (event) {
    const target = event.target.closest("[data-action]");
    if (!target) return;
    const action = target.getAttribute("data-action");
    if (paused && action !== "resume") return;
    if (action === "start") startRound();
    else if (action === "next") startRoundNext();
    else if (action === "title") {
      engine.toTitle();
      paused = false;
      paint();
      announce("Rhyme Rush. Press Space or click to start.");
    } else if (action === "shout") shout();
    else if (action === "resume") {
      paused = false;
      paint();
      renderer.focusGuess();
    }
  });

  function startRoundNext() {
    isNewBest = false;
    engine.nextRound();
    paused = false;
    paint();
    renderer.focusGuess();
    announce("Round " + engine.state.round + ". Rhyme with " + engine.state.family.ending + ". Sixty seconds.");
  }

  window.addEventListener("keydown", function (event) {
    const state = engine.state;
    if (event.code === "KeyP" && state.screen === SCREEN_PLAY) {
      paused = !paused;
      paint();
      if (!paused) renderer.focusGuess();
      announce(paused ? "Paused." : "Playing.");
      return;
    }
    if (event.code === "Escape" && state.screen === SCREEN_PLAY) {
      engine.toTitle();
      paused = false;
      paint();
      return;
    }
    if (event.code === "Enter" && state.screen === SCREEN_PLAY && !paused) {
      const input = document.getElementById("guess");
      if (document.activeElement === input) {
        event.preventDefault();
        shout();
      }
      return;
    }
    if ((event.code === "Space" || event.code === "Enter") && (state.screen === SCREEN_HOW || state.screen === SCREEN_OVER)) {
      event.preventDefault();
      if (state.screen === SCREEN_HOW) startRound();
      else startRoundNext();
    }
  });

  // Leaving the tab pauses a running game rather than letting the clock run unseen.
  document.addEventListener("visibilitychange", function () {
    if (document.hidden && engine.state.screen === SCREEN_PLAY && !paused) {
      paused = true;
      paint();
      announce("Paused.");
    }
  });

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.25);
    last = now;
    if (engine.state.screen === SCREEN_PLAY && !paused) {
      if (engine.tick(dt)) endRound();
      else renderer.updateTimer(engine.state);
    }
  }

  announce("Rhyme Rush. Press Space or click to start.");
  paint();
  requestAnimationFrame(frame);
}
