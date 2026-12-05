// The night nurse's memory order (night 3). Pure rules: no DOM, no drawing.
//
// Flow: intro lines → she teaches you 반죽 with the first clue → you pick a base,
// then the next clue appears, and so on → you serve it (one try) → her reaction → she goes.
// The shift clock stands still while this happens, and nothing comes out of your stock.
import { DISHES, INGREDIENTS, STEPS, NURSE, MEMORY_ANSWER, TIP_FIT } from './data.js';

export function memoryActive(game) {
  return !!game.shift?.memory?.active;
}

export function startMemory(game) {
  const s = game.shift;
  s.memory = {
    active: true,
    stage: 'intro',        // intro → cook → ready → result → (done)
    lineIdx: 0,            // which line of dialogue is showing in intro/result
    picks: [],             // [base, sauce, topping] as picked
    revealed: 0,           // how many clues she has given
    correct: null,
  };
  s.events.push({ type: 'memoryStart', at: s.clock });
}

export function memoryLines(game) {
  const m = game.shift?.memory;
  if (!m) return [];
  const L = NURSE.lines[3];
  if (m.stage === 'intro') return L.intro;
  if (m.stage === 'result') return m.correct ? L.correct : L.wrong;
  return [];
}

export function memoryClues(game) {
  const m = game.shift?.memory;
  if (!m) return [];
  return NURSE.lines[3].clues.slice(0, m.revealed);
}

export function memoryStep(game) {
  const m = game.shift?.memory;
  if (!m || m.stage !== 'cook') return null;
  return STEPS[m.picks.length];
}

// Click to move the dialogue on.
export function memoryAdvance(game) {
  const s = game.shift;
  const m = s?.memory;
  if (!m?.active) return false;
  if (m.stage === 'intro') {
    m.lineIdx += 1;
    if (m.lineIdx >= NURSE.lines[3].intro.length) {
      m.stage = 'cook';
      m.revealed = 1;
      if (!game.knowsBanjuk) {
        game.knowsBanjuk = true;
        s.events.push({ type: 'learn', ingredient: 'banjuk', at: s.clock });
      }
    }
    return true;
  }
  if (m.stage === 'result') {
    m.lineIdx += 1;
    if (m.lineIdx >= memoryLines(game).length) finishMemory(game);
    return true;
  }
  return false;
}

export function memoryPick(game, ingId) {
  const m = game.shift?.memory;
  if (!m?.active || m.stage !== 'cook') return false;
  const step = STEPS[m.picks.length];
  const ing = INGREDIENTS[ingId];
  if (!ing || ing.step !== step) return false;
  if (ing.secret ? !game.knowsBanjuk : !game.unlocked.includes(ingId)) return false;
  m.picks.push(ingId);
  m.revealed = Math.max(m.revealed, Math.min(NURSE.lines[3].clues.length, m.picks.length + 1));
  if (m.picks.length === STEPS.length) m.stage = 'ready';
  return true;
}

// Start the bowl over (before serving). Clues already given stay.
export function memoryRestart(game) {
  const m = game.shift?.memory;
  if (!m?.active || (m.stage !== 'cook' && m.stage !== 'ready')) return false;
  m.picks = [];
  m.stage = 'cook';
  return true;
}

// One try.
export function memoryServe(game) {
  const s = game.shift;
  const m = s?.memory;
  if (!m?.active || m.stage !== 'ready') return false;
  m.correct = MEMORY_ANSWER.every((id, i) => m.picks[i] === id);
  game.memoryResult = m.correct ? 'correct' : 'wrong';
  m.stage = 'result';
  m.lineIdx = 0;
  // she pays for her bowl either way; the right one gets the warm tip
  const price = DISHES.sujebi.price;
  const tip = m.correct ? TIP_FIT : 0;
  s.sales += price;
  s.tips += tip;
  s.served += 1;
  if (m.correct) s.fitCount += 1;
  game.money += price + tip;
  s.events.push({ type: 'memoryServed', correct: m.correct, price, tip, at: s.clock });
  return true;
}

function finishMemory(game) {
  const s = game.shift;
  const idx = s.line.findIndex((c) => c.nurse);
  if (idx >= 0) s.line.splice(idx, 1);
  s.nurse.state = 'gone';
  s.memory.active = false;
  s.memory.stage = 'done';
  s.events.push({ type: 'nurseLeaves', at: s.clock });
}
