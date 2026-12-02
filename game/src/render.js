// Paints engine state into the page: one screen at a time, rebuilt from the state, so what
// the player sees is always exactly what the engine holds. The live timer is the one part
// updated in place, through updateTimer, so the input never loses focus mid-round.
import { ROUND_SECONDS, WILD_EVERY } from "./config.js";
import { SCREEN_HOW, SCREEN_OVER, SCREEN_PLAY } from "./engine.js";
import { streakMultiplier } from "./scoring.js";

function esc(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function howHtml(best) {
  const bestLine = best > 0
    ? "<p class=\"bestline\">Best round score so far: <b>" + best + "</b></p>"
    : "<p class=\"bestline\">No rounds played yet - set the first score.</p>";
  return "<section class=\"card\">"
    + "<p class=\"eyebrow\">A 60-second word sprint</p>"
    + "<h1>RHYME<br><span class=\"rush\">RUSH</span></h1>"
    + "<p class=\"tagline\">How many words can you rhyme before the clock runs out?</p>"
    + "<ol class=\"rules\">"
    + "<li><span class=\"num\">1</span><span>A rhyme family drops - like <b>-IGHT</b>. Type any real word that rhymes with it.</span></li>"
    + "<li><span class=\"num\">2</span><span>Every new rhyme scores - <b>longer words score more</b>.</span></li>"
    + "<li><span class=\"num\">3</span><span><b>Three correct in a row</b> starts a streak. Streaks multiply points, up to x4.</span></li>"
    + "<li><span class=\"num\">4</span><span>A wrong word or a repeat <b>breaks the streak</b>. Sixty seconds per round.</span></li>"
    + "</ol>"
    + "<div class=\"twist\"><b>THE TWIST:</b> every 3rd round is a <b>WILD round</b> - every rhyme scores <b>DOUBLE</b>, and streaks still stack on top. A wild x4 streak pays eight times a plain rhyme.</div>"
    + "<p class=\"controls\">Controls: type a word, press <kbd>Enter</kbd> or click <b>SHOUT</b>. <kbd>P</kbd> pauses, <kbd>Esc</kbd> quits to this screen.</p>"
    + "<button class=\"bigbtn\" data-action=\"start\">START ROUND 1</button>"
    + bestLine
    + "</section>";
}

function playHtml(state, paused) {
  const seconds = Math.ceil(state.timeLeft);
  const streakMult = streakMultiplier(state.streak);
  const streakText = state.streak >= 3 ? state.streak + " - x" + streakMult : String(state.streak);
  const streakClass = state.streak >= 3 ? "pill streak-on" : "pill";
  const timeClass = state.timeLeft <= 10 ? "pill low" : "pill";
  const barClass = state.timeLeft <= 10 ? "timerbar low" : "timerbar";
  const wildBadge = state.wild ? "<span class=\"wildbadge\">WILD x2</span>" : "";
  const samples = state.family.words.slice(0, 3).map(function (w) { return "<b>" + w.toUpperCase() + "</b>"; }).join(" &middot; ");
  const chips = state.found.length === 0
    ? "<span class=\"empty\">No rhymes yet - type your first one above.</span>"
    : state.found.map(function (f) {
        return "<span class=\"chip\">" + esc(f.word.toUpperCase()) + "<span class=\"pts\">+" + f.points + "</span></span>";
      }).join("");
  const veil = paused
    ? "<div class=\"pausedveil\">PAUSED - press <b>P</b> or <button class=\"resume-link\" data-action=\"resume\">RESUME</button> to keep rhyming</div>"
    : "";
  return "<section class=\"card\">"
    + "<div class=\"topbar\">"
    + "<div class=\"pill\"><div class=\"lbl\">Round</div><div class=\"val\">" + state.round + "</div></div>"
    + "<div class=\"" + timeClass + "\" id=\"timepill\"><div class=\"lbl\">Time left</div><div class=\"val\" id=\"timeval\">" + seconds + "</div></div>"
    + "<div class=\"pill\"><div class=\"lbl\">Round score</div><div class=\"val\" id=\"scoreval\">" + state.score + "</div></div>"
    + "<div class=\"" + streakClass + "\" id=\"streakpill\"><div class=\"lbl\">Streak</div><div class=\"val\" id=\"streakval\">" + streakText + "</div></div>"
    + "</div>"
    + "<div class=\"" + barClass + "\" id=\"timerbar\"><div id=\"timerfill\" style=\"width:" + (state.timeLeft / ROUND_SECONDS * 100) + "%\"></div></div>"
    + veil
    + "<div class=\"family\">"
    + "<div class=\"prompt\">Rhyme with words ending in</div>"
    + "<div><span class=\"ending\">" + esc(state.family.ending) + "</span>" + wildBadge + "</div>"
    + "<div class=\"samples\">Like " + samples + "</div>"
    + "</div>"
    + "<div class=\"guessrow\">"
    + "<input id=\"guess\" type=\"text\" placeholder=\"Type a rhyme, then Enter...\" autocomplete=\"off\" autocapitalize=\"off\" spellcheck=\"false\" maxlength=\"20\"" + (paused ? " disabled" : "") + ">"
    + "<button class=\"shoutbtn\" data-action=\"shout\">SHOUT</button>"
    + "</div>"
    + "<div class=\"feedback " + state.feedback.kind + "\">" + esc(state.feedback.text) + "</div>"
    + "<p class=\"foundhead\">Found " + state.found.length + " of " + state.family.words.length + " &middot; total score " + state.total + "</p>"
    + "<div class=\"chips\">" + chips + "</div>"
    + "</section>";
}

function overHtml(state, best, isNewBest) {
  const nextWild = (state.round + 1) % WILD_EVERY === 0;
  const nextLabel = nextWild ? "NEXT ROUND - WILD x2!" : "NEXT ROUND";
  const newBest = isNewBest ? "<p class=\"bestline\">NEW BEST ROUND!</p>" : "";
  const wordList = state.found.length === 0
    ? "No rhymes found this round - the family was <b>" + esc(state.family.ending) + "</b>. Have another go!"
    : "You found: <b>" + state.found.map(function (f) { return esc(f.word.toUpperCase()); }).join(", ") + "</b>";
  return "<section class=\"card\">"
    + "<p class=\"eyebrow\">Round " + state.round + " over &middot; family " + esc(state.family.ending) + (state.wild ? " &middot; wild round" : "") + "</p>"
    + "<h1>TIME IS UP!</h1>"
    + "<div class=\"bigscore\">" + state.score + "</div>"
    + "<div class=\"overstats\">"
    + "<div class=\"pill\"><div class=\"lbl\">Words found</div><div class=\"val\">" + state.found.length + " / " + state.family.words.length + "</div></div>"
    + "<div class=\"pill\"><div class=\"lbl\">Best streak</div><div class=\"val\">" + state.bestStreak + "</div></div>"
    + "<div class=\"pill\"><div class=\"lbl\">Total score</div><div class=\"val\">" + state.total + "</div></div>"
    + "</div>"
    + newBest
    + "<p class=\"wordlist\">" + wordList + "</p>"
    + "<p class=\"bestline\">Best round score: <b>" + best + "</b></p>"
    + "<button class=\"bigbtn\" data-action=\"next\">" + nextLabel + "</button>"
    + "<button class=\"ghostbtn\" data-action=\"title\">TITLE SCREEN</button>"
    + "</section>";
}

export function createRenderer(app) {
  function render(state, best, paused, isNewBest) {
    if (state.screen === SCREEN_PLAY) app.innerHTML = playHtml(state, paused === true);
    else if (state.screen === SCREEN_OVER) app.innerHTML = overHtml(state, best, isNewBest === true);
    else app.innerHTML = howHtml(best);
  }

  // The per-frame timer paint: text, bar and low-time colour, without rebuilding the screen.
  function updateTimer(state) {
    const fill = document.getElementById("timerfill");
    const val = document.getElementById("timeval");
    if (!fill || !val) return;
    val.textContent = String(Math.ceil(state.timeLeft));
    fill.style.width = (state.timeLeft / ROUND_SECONDS * 100) + "%";
    const low = state.timeLeft <= 10;
    const pill = document.getElementById("timepill");
    const bar = document.getElementById("timerbar");
    if (pill) pill.classList.toggle("low", low);
    if (bar) bar.classList.toggle("low", low);
  }

  function focusGuess() {
    const input = document.getElementById("guess");
    if (input) input.focus();
  }

  return { render: render, updateTimer: updateTimer, focusGuess: focusGuess };
}
