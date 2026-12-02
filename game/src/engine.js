// The game itself, with no DOM in it: rounds, the clock, guesses and scoring. The renderer
// paints this state and main.js drives it, so the same engine can be steered by a real player
// or, for screenshots, by the scripted scenes in shots.js.
import { ROUND_SECONDS, WILD_EVERY } from "./config.js";
import { RHYME_FAMILIES } from "./rhyme-families.js";
import { pickOther } from "./random.js";
import { combinedMultiplier, wordPoints } from "./scoring.js";

export const SCREEN_HOW = "how";
export const SCREEN_PLAY = "play";
export const SCREEN_OVER = "over";

export function createEngine(random) {
  const state = {
    screen: SCREEN_HOW,
    round: 1,
    wild: false,
    familyIndex: -1,
    family: null,
    familySet: null,
    timeLeft: ROUND_SECONDS,
    score: 0,
    total: 0,
    streak: 0,
    bestStreak: 0,
    found: [],
    foundSet: new Set(),
    feedback: { text: "Type a rhyme and shout it!", kind: "info" },
  };

  function dealFamily() {
    const index = pickOther(random, RHYME_FAMILIES, state.familyIndex);
    state.familyIndex = index;
    state.family = RHYME_FAMILIES[index];
    state.familySet = new Set(state.family.words);
  }

  function startRound() {
    dealFamily();
    state.wild = state.round % WILD_EVERY === 0;
    state.timeLeft = ROUND_SECONDS;
    state.score = 0;
    state.streak = 0;
    state.found = [];
    state.foundSet = new Set();
    state.screen = SCREEN_PLAY;
    state.feedback = {
      text: state.wild
        ? "WILD ROUND - every rhyme scores DOUBLE!"
        : "Round " + state.round + " - rhyme with " + state.family.ending,
      kind: "info",
    };
  }

  function submit(rawWord) {
    if (state.screen !== SCREEN_PLAY) return null;
    const word = String(rawWord || "").trim().toLowerCase();
    if (word === "") {
      state.feedback = { text: "Type a word first.", kind: "info" };
      return { ok: false, reason: "empty" };
    }
    if (/[^a-z]/.test(word)) {
      state.streak = 0;
      state.feedback = { text: "Letters only - that is not a word.", kind: "bad" };
      return { ok: false, reason: "letters" };
    }
    if (state.foundSet.has(word)) {
      state.streak = 0;
      state.feedback = { text: word.toUpperCase() + " is already found - streak broken!", kind: "bad" };
      return { ok: false, reason: "repeat" };
    }
    if (!state.familySet.has(word)) {
      state.streak = 0;
      state.feedback = { text: word.toUpperCase() + " does not rhyme with " + state.family.ending + " - streak broken!", kind: "bad" };
      return { ok: false, reason: "miss" };
    }
    state.streak += 1;
    if (state.streak > state.bestStreak) state.bestStreak = state.streak;
    const points = wordPoints(word, state.streak, state.wild);
    state.score += points;
    state.total += points;
    state.found.push({ word: word, points: points });
    state.foundSet.add(word);
    const mult = combinedMultiplier(state.streak, state.wild);
    state.feedback = {
      text: "+" + points + "  " + word.toUpperCase() + (mult === "" ? "!" : " - streak " + mult + "!"),
      kind: "good",
    };
    return { ok: true, word: word, points: points, streak: state.streak };
  }

  // Advance the clock by dt seconds. Returns true the moment the round ends.
  function tick(dt) {
    if (state.screen !== SCREEN_PLAY) return false;
    state.timeLeft -= dt;
    if (state.timeLeft > 0) return false;
    state.timeLeft = 0;
    state.screen = SCREEN_OVER;
    return true;
  }

  function nextRound() {
    state.round += 1;
    startRound();
  }

  function toTitle() {
    state.screen = SCREEN_HOW;
  }

  function samples() {
    return state.family ? state.family.words.slice(0, 3) : [];
  }

  return {
    state: state,
    startRound: startRound,
    nextRound: nextRound,
    toTitle: toTitle,
    submit: submit,
    tick: tick,
    samples: samples,
  };
}
