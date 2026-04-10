import { useMemo, useState } from 'react';
import { parseGrammar, runCyk, validateCykInput } from '../utils/cyk';

const initialForm = {
  grammar: 'S -> AB | BC\nA -> BA | a\nB -> CC | b\nC -> AB | a',
  inputString: 'baaba',
};

function CYK() {
  const [form, setForm] = useState(initialForm);
  const [result, setResult] = useState(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [error, setError] = useState('');

  const grammar = useMemo(() => parseGrammar(form.grammar), [form.grammar]);
  const visibleStepCount = result ? stepIndex + 1 : 0;

  const handleChange = (field) => (event) => {
    setForm((current) => ({
      ...current,
      [field]: event.target.value,
    }));
  };

  const handleGenerate = () => {
    const nextInput = form.inputString.trim();
    const validationError = validateCykInput(grammar, nextInput);

    if (validationError) {
      setError(validationError);
      setResult(null);
      setStepIndex(0);
      return;
    }

    const cykResult = runCyk(grammar, nextInput);
    setResult(cykResult);
    setStepIndex(0);
    setError('');
  };

  const handleAdvance = () => {
    if (!result) {
      return;
    }

    setStepIndex((current) => Math.min(current + 1, result.steps.length - 1));
  };

  const handleResetView = () => {
    setStepIndex(0);
  };

  const currentStep = result?.steps?.[stepIndex];

  const cellVisible = (rowIndex, columnIndex) => {
    if (!result) {
      return false;
    }

    return result.steps
      .slice(0, visibleStepCount)
      .some((step) => step.row === rowIndex && step.column === columnIndex);
  };

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-panel">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-700">
            CYK Parser
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-slate-900">
            Chomsky Normal Form table visualizer
          </h2>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleResetView}
            className="rounded-full border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Reset View
          </button>
          <button
            type="button"
            onClick={handleGenerate}
            className="rounded-full bg-amber-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-400"
          >
            Generate Table
          </button>
        </div>
      </div>

      <div className="mt-8 grid gap-8 xl:grid-cols-[0.95fr_1.05fr]">
        <div className="space-y-4">
          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-700">Grammar in CNF</span>
            <textarea
              className="min-h-56 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-amber-500 focus:bg-white"
              value={form.grammar}
              onChange={handleChange('grammar')}
              placeholder="S -> AB | a"
            />
          </label>
          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-700">Input String</span>
            <input
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-amber-500 focus:bg-white"
              value={form.inputString}
              onChange={handleChange('inputString')}
              placeholder="baaba"
            />
          </label>
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
            <p className="text-sm font-semibold text-slate-700">CNF reminder</p>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Use productions of the form <span className="font-semibold">A -&gt; BC</span> or
              <span className="font-semibold"> A -&gt; a</span>. The start symbol is taken from the
              first rule in the grammar.
            </p>
          </div>
        </div>

        <div className="space-y-6">
          <div
            className={`rounded-3xl border p-6 ${
              result?.accepted
                ? 'border-emerald-200 bg-emerald-50'
                : result
                  ? 'border-rose-200 bg-rose-50'
                  : 'border-slate-200 bg-slate-50'
            }`}
          >
            <p className="text-sm font-semibold text-slate-700">Parse result</p>
            <p className="mt-2 text-2xl font-semibold text-slate-900">
              {result ? (result.accepted ? 'Accepted' : 'Rejected') : 'Awaiting input'}
            </p>
            <p className="mt-2 text-sm text-slate-600">
              {result
                ? `Accepted if ${result.startSymbol} appears in the top cell.`
                : 'Generate the table to inspect each CYK span.'}
            </p>
            {error ? <p className="mt-3 text-sm font-medium text-rose-700">{error}</p> : null}
          </div>

          <div className="rounded-3xl bg-slate-900 p-6 text-slate-100">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-slate-300">Step controller</p>
                <p className="mt-1 text-sm text-slate-400">
                  Reveal the CYK table cell by cell in fill order.
                </p>
              </div>
              <button
                type="button"
                onClick={handleAdvance}
                disabled={!result || stepIndex >= result.steps.length - 1}
                className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-900 transition disabled:cursor-not-allowed disabled:opacity-50"
              >
                Next Step
              </button>
            </div>
            <div className="mt-4 rounded-2xl bg-slate-800 p-4">
              <p className="text-sm font-semibold text-white">
                {currentStep
                  ? `Current cell: row ${currentStep.row + 1}, column ${currentStep.column + 1}, span ${currentStep.span}`
                  : 'Generate a CYK table to begin.'}
              </p>
              <p className="mt-2 text-sm text-slate-300">
                {currentStep ? currentStep.reason : 'Cell explanations will appear here.'}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 rounded-3xl border border-slate-200 bg-slate-50 p-6">
        <div className="flex items-center justify-between gap-4">
          <h3 className="text-lg font-semibold text-slate-900">CYK table</h3>
          <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-500">
            Current step highlighted in amber
          </span>
        </div>

        {result ? (
          <div className="mt-6 overflow-x-auto">
            <div className="grid min-w-[720px] gap-3">
              {result.table
                .map((row, rowIndex) => ({ row, rowIndex }))
                .reverse()
                .map(({ row, rowIndex }) => (
                  <div
                    key={`row-${rowIndex}`}
                    className="grid gap-3"
                    style={{
                      gridTemplateColumns: `repeat(${result.table.length - rowIndex}, minmax(0, 1fr))`,
                    }}
                  >
                    {row.slice(0, result.table.length - rowIndex).map((cell, columnIndex) => {
                      const isVisible = cellVisible(rowIndex, columnIndex);
                      const isCurrent =
                        currentStep?.row === rowIndex && currentStep?.column === columnIndex;

                      return (
                        <div
                          key={`cell-${rowIndex}-${columnIndex}`}
                          className={`min-h-28 rounded-2xl border p-4 transition ${
                            isCurrent
                              ? 'border-amber-400 bg-amber-50'
                              : isVisible
                                ? 'border-slate-200 bg-white'
                                : 'border-dashed border-slate-300 bg-slate-100'
                          }`}
                        >
                          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                            span {rowIndex + 1}
                          </p>
                          {isVisible ? (
                            <>
                              <div className="mt-3 flex flex-wrap gap-2">
                                {cell.symbols.length ? (
                                  cell.symbols.map((symbol) => (
                                    <span
                                      key={`${rowIndex}-${columnIndex}-${symbol}`}
                                      className="rounded-full bg-teal-100 px-3 py-1 text-xs font-semibold text-teal-800"
                                    >
                                      {symbol}
                                    </span>
                                  ))
                                ) : (
                                  <span className="rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold text-rose-700">
                                    empty
                                  </span>
                                )}
                              </div>
                              <p className="mt-3 text-xs leading-5 text-slate-500">{cell.reason}</p>
                            </>
                          ) : (
                            <p className="mt-6 text-sm text-slate-400">Hidden until revealed</p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ))}

              <div
                className="grid gap-3 pt-2"
                style={{ gridTemplateColumns: `repeat(${form.inputString.trim().length}, minmax(0, 1fr))` }}
              >
                {form.inputString
                  .trim()
                  .split('')
                  .map((symbol, index) => (
                    <div
                      key={`input-${index}`}
                      className="rounded-2xl bg-slate-900 px-4 py-3 text-center text-sm font-semibold text-white"
                    >
                      {symbol}
                    </div>
                  ))}
              </div>
            </div>
          </div>
        ) : (
          <p className="mt-6 rounded-2xl border border-dashed border-slate-300 px-4 py-8 text-sm text-slate-500">
            The CYK table will render here after you generate a parse.
          </p>
        )}
      </div>
    </section>
  );
}

export default CYK;
