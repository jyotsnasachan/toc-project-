function splitCsv(input) {
  return input
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function normalizeStateSet(states) {
  return [...new Set(states)].sort();
}

export function parseNfaDefinition(form) {
  const states = splitCsv(form.states);
  const alphabet = splitCsv(form.alphabet);
  const finalStates = new Set(splitCsv(form.finalStates));
  const transitions = {};

  form.transitions
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .forEach((line) => {
      const [left, right] = line.split('=').map((part) => part.trim());
      if (!left || !right) {
        return;
      }

      const [from, symbol] = left.split(',').map((part) => part.trim());
      if (!from || !symbol) {
        return;
      }

      if (!transitions[from]) {
        transitions[from] = {};
      }

      transitions[from][symbol] = normalizeStateSet(splitCsv(right));
    });

  return {
    states,
    alphabet,
    transitions,
    startState: form.startState.trim(),
    finalStates,
    input: form.inputString.trim(),
  };
}

export function validateNfaDefinition(nfa) {
  if (!nfa.states.length) {
    return 'Add at least one state.';
  }

  if (!nfa.alphabet.length) {
    return 'Add at least one alphabet symbol.';
  }

  if (!nfa.startState || !nfa.states.includes(nfa.startState)) {
    return 'The start state must be listed in the state set.';
  }

  for (const finalState of nfa.finalStates) {
    if (!nfa.states.includes(finalState)) {
      return `Final state "${finalState}" is not listed in the states.`;
    }
  }

  for (const symbol of nfa.input) {
    if (!nfa.alphabet.includes(symbol)) {
      return `Input symbol "${symbol}" is not in the alphabet.`;
    }
  }

  return null;
}

export function epsilonClosure(stateSet, transitions) {
  const stack = [...stateSet];
  const closure = new Set(stateSet);

  while (stack.length) {
    const state = stack.pop();
    const epsilonTargets = transitions[state]?.['ε'] || transitions[state]?.epsilon || [];

    epsilonTargets.forEach((target) => {
      if (!closure.has(target)) {
        closure.add(target);
        stack.push(target);
      }
    });
  }

  return normalizeStateSet([...closure]);
}

export function moveNfa(stateSet, symbol, transitions) {
  const next = new Set();

  stateSet.forEach((state) => {
    const targets = transitions[state]?.[symbol] || [];
    targets.forEach((target) => next.add(target));
  });

  return normalizeStateSet([...next]);
}

export function simulateNfa(nfa) {
  const steps = [];
  let currentStates = epsilonClosure([nfa.startState], nfa.transitions);

  steps.push({
    index: 0,
    symbol: 'start',
    states: currentStates,
    details: `epsilon-closure({${nfa.startState}}) = {${currentStates.join(', ')}}`,
  });

  for (let index = 0; index < nfa.input.length; index += 1) {
    const symbol = nfa.input[index];
    const moved = moveNfa(currentStates, symbol, nfa.transitions);
    const closure = epsilonClosure(moved, nfa.transitions);

    steps.push({
      index: index + 1,
      symbol,
      states: closure,
      details: `move({${currentStates.join(', ')}}, ${symbol}) = {${moved.join(', ')}}; epsilon-closure = {${closure.join(', ')}}`,
    });

    currentStates = closure;
  }

  return {
    accepted: currentStates.some((state) => nfa.finalStates.has(state)),
    finalStates: currentStates,
    steps,
  };
}

function setKey(states) {
  return states.length ? states.join(',') : '∅';
}

export function convertNfaToDfa(nfa) {
  const startSet = epsilonClosure([nfa.startState], nfa.transitions);
  const queue = [startSet];
  const seen = new Set([setKey(startSet)]);
  const rows = [];

  while (queue.length) {
    const currentSet = queue.shift();
    const row = {
      stateSet: currentSet,
      transitions: {},
      isFinal: currentSet.some((state) => nfa.finalStates.has(state)),
    };

    nfa.alphabet.forEach((symbol) => {
      const moved = moveNfa(currentSet, symbol, nfa.transitions);
      const targetSet = epsilonClosure(moved, nfa.transitions);
      const key = setKey(targetSet);

      row.transitions[symbol] = targetSet;

      if (!seen.has(key)) {
        seen.add(key);
        queue.push(targetSet);
      }
    });

    rows.push(row);
  }

  return rows;
}
