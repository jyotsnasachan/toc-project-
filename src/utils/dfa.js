function splitCsv(input) {
  return input
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

export function parseDfaDefinition(form) {
  const states = splitCsv(form.states);
  const alphabet = splitCsv(form.alphabet);
  const finals = new Set(splitCsv(form.finalStates));
  const transitions = {};

  const transitionLines = form.transitions
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  transitionLines.forEach((line) => {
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

    transitions[from][symbol] = right;
  });

  return {
    states,
    alphabet,
    transitions,
    startState: form.startState.trim(),
    finalStates: finals,
    input: form.inputString.trim(),
  };
}

export function validateDfaDefinition(dfa) {
  if (!dfa.states.length) {
    return 'Add at least one state.';
  }

  if (!dfa.alphabet.length) {
    return 'Add at least one alphabet symbol.';
  }

  if (!dfa.startState) {
    return 'Provide a start state.';
  }

  if (!dfa.states.includes(dfa.startState)) {
    return 'The start state must exist in the state list.';
  }

  for (const finalState of dfa.finalStates) {
    if (!dfa.states.includes(finalState)) {
      return `Final state "${finalState}" is not listed in the states.`;
    }
  }

  for (const symbol of dfa.input) {
    if (!dfa.alphabet.includes(symbol)) {
      return `Input symbol "${symbol}" is not in the alphabet.`;
    }
  }

  return null;
}

export function simulateDfa(dfa) {
  const steps = [];
  let currentState = dfa.startState;

  steps.push({
    index: 0,
    symbol: 'start',
    from: null,
    to: currentState,
    status: 'initial',
  });

  for (let index = 0; index < dfa.input.length; index += 1) {
    const symbol = dfa.input[index];
    const nextState = dfa.transitions[currentState]?.[symbol];

    if (!nextState) {
      steps.push({
        index: index + 1,
        symbol,
        from: currentState,
        to: null,
        status: 'missing',
      });

      return {
        accepted: false,
        finalState: currentState,
        steps,
        error: `Missing transition for (${currentState}, ${symbol}).`,
      };
    }

    steps.push({
      index: index + 1,
      symbol,
      from: currentState,
      to: nextState,
      status: 'ok',
    });

    currentState = nextState;
  }

  return {
    accepted: dfa.finalStates.has(currentState),
    finalState: currentState,
    steps,
    error: null,
  };
}
