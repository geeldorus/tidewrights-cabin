// Screenshot states (?shot=cover|title|play|end), built by playing the real
// rules so every frame is a state the game itself can reach.
import { newGame, act } from './model.js';

export function shotState(name, seed) {
  const g = newGame(seed);
  if (name === 'title') return g;
  act(g, 'start'); // title -> play
  if (name === 'play') {
    act(g, 'teapot'); act(g, 'chart'); act(g, 'keep_shell');
    g.timeLeft = 9 * 60 + 41;
    return g;
  }
  // Late game, shared by cover and end: two locks open, room turned twice.
  act(g, 'teapot'); act(g, 'drawer'); act(g, 'chart');
  g.dials = [...g.safeCode]; act(g, 'safeHandle');
  act(g, 'keep_shell'); act(g, 'keep_coin'); act(g, 'keep_photo'); act(g, 'keep_stamp');
  act(g, 'lampPanel'); act(g, 'prismStand');       // prism fitted, notch 1
  act(g, 'prismStand'); act(g, 'prismStand');      // notch 3 — one turn from true
  if (name === 'cover') {
    g.timeLeft = 3 * 60 + 47;
    g.message = 'Beam one notch off the door eye. Turn the prism once more…';
    return g;
  }
  act(g, 'prismStand');                            // notch 4: beam aligned
  for (const d of g.doorCode) act(g, 'key' + d);   // key the lit code
  g.timeLeft = 2 * 60 + 58;
  return g; // end: escaped
}
