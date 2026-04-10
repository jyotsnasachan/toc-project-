import DFA from '../components/DFA';
import NFA from '../components/NFA';

function Automata() {
  return (
    <div className="space-y-8">
      <section className="rounded-3xl border border-white/60 bg-white/80 p-8 shadow-panel backdrop-blur">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-teal-700">
          Automata Simulator
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
          Deterministic and non-deterministic finite automata
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600">
          Define your machine components, run strings through the automaton, and inspect each
          intermediate state set. DFA comes first here, followed by NFA tools including subset
          construction.
        </p>
      </section>

      <DFA />
      <NFA />
    </div>
  );
}

export default Automata;
