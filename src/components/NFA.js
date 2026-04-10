import { useMemo, useState } from 'react';
import {
  convertNfaToDfa,
  parseNfaDefinition,
  simulateNfa,
  validateNfaDefinition,
} from '../utils/nfa';

const initialForm = {
  states: 'q0,q1,q2',
  alphabet: '0,1',
  transitions: 'q0,ε=q1\nq0,ε=q2\nq1,0=q1\nq1,1=q1,q2\nq2,1=q2',
  startState: 'q0',
  finalStates: 'q2',
  inputString: '11',
};

function InputField({ label, value, onChange, placeholder }) {
  return (
    <label className="space-y-2">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      <input
        className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:bg-white"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
      />
    </label>
  );
}

function TextAreaField({ label, value, onChange, placeholder }) {
  return (
    <label className="space-y-2">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      <textarea
        className="min-h-40 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:bg-white"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
      />
    </label>
  );
}

function NFA() {
  const [form, setForm] = useState(initialForm);
  const [result, setResult] = useState(null);
  const [conversion, setConversion] = useState([]);
  const [error, setError] = useState('');

  const parsedNfa = useMemo(() => parseNfaDefinition(form), [form]);

  const handleChange = (field) => (event) => {
    setForm((current) => ({
      ...current,
      [field]: event.target.value,
    }));
  };

  const handleRun = () => {
    const validationError = validateNfaDefinition(parsedNfa);
    if (validationError) {
      setError(validationError);
      setResult(null);
      setConversion([]);
      return;
    }

    setError('');
    setResult(simulateNfa(parsedNfa));
    setConversion(convertNfaToDfa(parsedNfa));
  };

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-panel">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-teal-700">
            NFA Simulator
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-slate-900">
            Epsilon-aware non-deterministic simulation
          </h2>
        </div>
        <button
          type="button"
          onClick={handleRun}
          className="rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
        >
          Run NFA + Convert
        </button>
      </div>

      <div className="mt-8 grid gap-8 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="grid gap-4 sm:grid-cols-2">
          <InputField
            label="States"
            value={form.states}
            onChange={handleChange('states')}
            placeholder="q0,q1,q2"
          />
          <InputField
            label="Alphabet"
            value={form.alphabet}
            onChange={handleChange('alphabet')}
            placeholder="0,1"
          />
          <InputField
            label="Start State"
            value={form.startState}
            onChange={handleChange('startState')}
            placeholder="q0"
          />
          <InputField
            label="Final States"
            value={form.finalStates}
            onChange={handleChange('finalStates')}
            placeholder="q2"
          />
          <div className="sm:col-span-2">
            <TextAreaField
              label="Transitions"
              value={form.transitions}
              onChange={handleChange('transitions')}
              placeholder="q0,ε=q1,q2"
            />
          </div>
          <div className="sm:col-span-2">
            <InputField
              label="Input String"
              value={form.inputString}
              onChange={handleChange('inputString')}
              placeholder="11"
            />
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-3xl bg-slate-900 p-6 text-slate-100">
            <p className="text-sm font-medium text-slate-300">Current active states</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {parsedNfa.states.map((state) => {
                const isActive = result?.finalStates?.includes(state);
                const isFinal = parsedNfa.finalStates.has(state);

                return (
                  <span
                    key={state}
                    className={`rounded-full px-3 py-2 text-sm ${
                      isActive
                        ? 'bg-amber-400 text-slate-950'
                        : isFinal
                          ? 'bg-teal-500/20 text-teal-200'
                          : 'bg-slate-800 text-slate-200'
                    }`}
                  >
                    {state}
                    {state === parsedNfa.startState ? ' (start)' : ''}
                    {isFinal ? ' (final)' : ''}
                  </span>
                );
              })}
            </div>
          </div>

          <div
            className={`rounded-3xl border p-6 ${
              result?.accepted
                ? 'border-emerald-200 bg-emerald-50'
                : result
                  ? 'border-rose-200 bg-rose-50'
                  : 'border-slate-200 bg-slate-50'
            }`}
          >
            <p className="text-sm font-semibold text-slate-700">Result</p>
            <p className="mt-2 text-2xl font-semibold text-slate-900">
              {result ? (result.accepted ? 'Accepted' : 'Rejected') : 'Ready to simulate'}
            </p>
            <p className="mt-2 text-sm text-slate-600">
              {result
                ? `Final state set: {${result.finalStates.join(', ')}}`
                : 'Run the NFA to inspect epsilon closures and reachable states.'}
            </p>
            {error ? <p className="mt-3 text-sm font-medium text-rose-700">{error}</p> : null}
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1fr]">
        <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
          <h3 className="text-lg font-semibold text-slate-900">Step-by-step state sets</h3>
          <div className="mt-5 space-y-3">
            {result?.steps?.map((step) => (
              <div key={`${step.index}-${step.symbol}`} className="rounded-2xl bg-white p-4">
                <p className="text-sm font-semibold text-slate-700">
                  {step.index === 0
                    ? 'Step 0: Initial epsilon closure'
                    : `Step ${step.index}: Read "${step.symbol}"`}
                </p>
                <p className="mt-1 text-sm text-slate-600">{step.details}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {step.states.map((state) => (
                    <span
                      key={`${step.index}-${state}`}
                      className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800"
                    >
                      {state}
                    </span>
                  ))}
                  {!step.states.length ? (
                    <span className="rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold text-rose-700">
                      empty set
                    </span>
                  ) : null}
                </div>
              </div>
            ))}
            {!result ? (
              <p className="rounded-2xl border border-dashed border-slate-300 px-4 py-6 text-sm text-slate-500">
                State sets will appear here once you run the NFA.
              </p>
            ) : null}
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
          <h3 className="text-lg font-semibold text-slate-900">Subset construction</h3>
          <p className="mt-2 text-sm text-slate-600">
            Each row represents one DFA state created from an NFA state subset.
          </p>
          <div className="mt-5 space-y-3">
            {conversion.map((row) => (
              <div key={row.stateSet.join('|') || 'empty'} className="rounded-2xl bg-white p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-slate-800">
                    {`{${row.stateSet.join(', ') || '∅'}}`}
                  </p>
                  {row.isFinal ? (
                    <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                      accepting DFA state
                    </span>
                  ) : null}
                </div>
                <div className="mt-3 grid gap-2">
                  {parsedNfa.alphabet.map((symbol) => (
                    <p key={`${row.stateSet.join('|')}-${symbol}`} className="text-sm text-slate-600">
                      {symbol} → {`{${row.transitions[symbol]?.join(', ') || '∅'}}`}
                    </p>
                  ))}
                </div>
              </div>
            ))}
            {!conversion.length ? (
              <p className="rounded-2xl border border-dashed border-slate-300 px-4 py-6 text-sm text-slate-500">
                Converted DFA states will appear here after validation and simulation.
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}

export default NFA;
