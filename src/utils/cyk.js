function createEmptyTable(length) {
  return Array.from({ length }, () =>
    Array.from({ length }, () => ({
      symbols: [],
      reason: '',
    }))
  );
}

export function parseGrammar(input) {
  const terminalRules = {};
  const binaryRules = {};
  let startSymbol = '';

  input
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .forEach((line, index) => {
      const [left, right] = line.split('->').map((part) => part.trim());
      if (!left || !right) {
        return;
      }

      if (index === 0) {
        startSymbol = left;
      }

      right.split('|').forEach((option) => {
        const production = option.trim();

        if (production.length === 1 && production === production.toLowerCase()) {
          if (!terminalRules[production]) {
            terminalRules[production] = [];
          }

          terminalRules[production].push(left);
          return;
        }

        if (production.length === 2) {
          if (!binaryRules[production]) {
            binaryRules[production] = [];
          }

          binaryRules[production].push(left);
        }
      });
    });

  return { startSymbol, terminalRules, binaryRules };
}

export function validateCykInput(grammar, inputString) {
  if (!grammar.startSymbol) {
    return 'Provide at least one valid grammar rule in CNF form, such as S -> AB | a.';
  }

  if (!inputString) {
    return 'Enter a string to parse.';
  }

  return null;
}

export function runCyk(grammar, inputString) {
  const length = inputString.length;
  const table = createEmptyTable(length);
  const steps = [];

  for (let column = 0; column < length; column += 1) {
    const token = inputString[column];
    const derives = [...new Set(grammar.terminalRules[token] || [])].sort();

    table[0][column] = {
      symbols: derives,
      reason: derives.length
        ? `Variables deriving "${token}": ${derives.join(', ')}`
        : `No variable derives terminal "${token}"`,
    };

    steps.push({
      row: 0,
      column,
      span: 1,
      symbols: table[0][column].symbols,
      reason: table[0][column].reason,
    });
  }

  for (let span = 2; span <= length; span += 1) {
    for (let column = 0; column <= length - span; column += 1) {
      const matches = new Set();
      const combinations = [];

      for (let split = 1; split < span; split += 1) {
        const leftCell = table[split - 1][column];
        const rightCell = table[span - split - 1][column + split];

        leftCell.symbols.forEach((leftSymbol) => {
          rightCell.symbols.forEach((rightSymbol) => {
            const pair = `${leftSymbol}${rightSymbol}`;
            const derives = grammar.binaryRules[pair] || [];

            if (derives.length) {
              combinations.push(`${pair} => ${derives.join(', ')}`);
              derives.forEach((symbol) => matches.add(symbol));
            }
          });
        });
      }

      const symbols = [...matches].sort();
      table[span - 1][column] = {
        symbols,
        reason: combinations.length
          ? combinations.join(' | ')
          : 'No binary productions matched for this span.',
      };

      steps.push({
        row: span - 1,
        column,
        span,
        symbols,
        reason: table[span - 1][column].reason,
      });
    }
  }

  const accepted = table[length - 1][0]?.symbols.includes(grammar.startSymbol) || false;

  return {
    accepted,
    table,
    steps,
    startSymbol: grammar.startSymbol,
  };
}
