import { useMemo, useState } from 'react';
import { parseDfaDefinition, simulateDfa, validateDfaDefinition } from '../utils/dfa';

const initialForm = {
  states: 'q0,q1',
  alphabet: '0,1',
  transitions: 'q0,0=q0\nq0,1=q1\nq1,0=q0\nq1,1=q1',
  startState: 'q0',
  finalStates: 'q1',
  inputString: '1011',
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

function DFA() {
  const [form, setForm] = useState(initialForm);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const parsedDfa = useMemo(() => parseDfaDefinition(form), [form]);

  const handleChange = (field) => (event) => {
    setForm((current) => ({
      ...current,
      [field]: event.target.value,
    }));
  };

  const handleSimulate = () => {
    const validationError = validateDfaDefinition(parsedDfa);
    if (validationError) {
      setError(validationError);
      setResult(null);
      return;
    }

    const nextResult = simulateDfa(parsedDfa);
    setError(nextResult.error || '');
    setResult(nextResult);
  };

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-panel">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-teal-700">
            DFA Simulator
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-slate-900">
            Deterministic finite automaton runner
          </h2>
        </div>
        <button
          type="button"
          onClick={handleSimulate}
          className="rounded-full bg-teal-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-700"
        >
          Simulate String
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
            placeholder="q1,q2"
          />
          <div className="sm:col-span-2">
            <TextAreaField
              label="Transitions"
              value={form.transitions}
              onChange={handleChange('transitions')}
              placeholder="q0,0=q1"
            />
          </div>
          <div className="sm:col-span-2">
            <InputField
              label="Input String"
              value={form.inputString}
              onChange={handleChange('inputString')}
              placeholder="1011"
            />
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-3xl bg-slate-900 p-6 text-slate-100">
            <p className="text-sm font-medium text-slate-300">Machine summary</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-slate-400">States</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {parsedDfa.states.map((state) => {
                    const isFinal = parsedDfa.finalStates.has(state);
                    const isActive = result?.finalState === state;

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
                        {state === parsedDfa.startState ? ' (start)' : ''}
                        {isFinal ? ' (final)' : ''}
                      </span>
                    );
                  })}
                </div>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Alphabet</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {parsedDfa.alphabet.map((symbol) => (
                    <span
                      key={symbol}
                      className="rounded-full bg-slate-800 px-3 py-2 text-sm text-slate-200"
                    >
                      {symbol}
                    </span>
                  ))}
                </div>
              </div>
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
                ? `Final state: ${result.finalState}`
                : 'Press "Simulate String" to run the current definition.'}
            </p>
            {error ? <p className="mt-3 text-sm font-medium text-rose-700">{error}</p> : null}
          </div>
        </div>
      </div>

      <div className="mt-8 rounded-3xl border border-slate-200 bg-slate-50 p-6">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-lg font-semibold text-slate-900">Step-by-step transitions</h3>
          <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-500">
            Active state highlighted in amber
          </span>
        </div>
        <div className="mt-5 grid gap-3">
          {result?.steps?.map((step) => (
            <div
              key={`${step.index}-${step.symbol}`}
              className={`rounded-2xl border px-4 py-4 ${
                step.status === 'missing'
                  ? 'border-rose-200 bg-rose-50'
                  : step.status === 'initial'
                    ? 'border-slate-200 bg-white'
                    : 'border-teal-100 bg-white'
              }`}
            >
              <p className="text-sm font-semibold text-slate-700">
                {step.status === 'initial'
                  ? `Step 0: Start at ${step.to}`
                  : `Step ${step.index}: Read "${step.symbol}"`}
              </p>
              {step.status !== 'initial' ? (
                <p className="mt-1 text-sm text-slate-600">
                  {step.to
                    ? `${step.from} --${step.symbol}--> ${step.to}`
                    : `No transition defined from ${step.from} on ${step.symbol}`}
                </p>
              ) : null}
            </div>
          ))}
          {!result ? (
            <p className="rounded-2xl border border-dashed border-slate-300 px-4 py-6 text-sm text-slate-500">
              Your transition trace will appear here after the first simulation.
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}

export default DFA;
