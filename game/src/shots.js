// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules forward
// from a fresh engine for a fixed script, so the frame is what a short game really looks
// like and the same seed always gives the same frame.
import { SCREEN_HOW, SCREEN_OVER, SCREEN_PLAY } from "./engine.js";

// Set the engine to the named scene (start, play or end; any other name is start) and return
// the screen to paint and the best score to show beside it.
export function stageShot(name, engine) {
  const state = engine.state;
  if (name === "play") {
    engine.startRound();
    const words = state.family.words.slice(0, 6);
    for (const word of words) {
      engine.submit(word);
      engine.tick(3);
    }
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === "end") {
    engine.startRound();
    const words = state.family.words.slice(0, 8);
    for (const word of words) {
      engine.submit(word);
      engine.tick(4);
    }
    engine.submit("banana");
    engine.tick(60);
    return { screen: SCREEN_OVER, best: state.score };
  }
  return { screen: SCREEN_HOW, best: 0 };
}
