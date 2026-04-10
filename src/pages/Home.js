import { Link } from 'react-router-dom';

function Home() {
  return (
    <div className="space-y-10">
      <section className="grid gap-8 rounded-3xl border border-white/50 bg-white/80 p-8 shadow-panel backdrop-blur lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-5">
          <span className="inline-flex rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">
            Formal Languages Lab
          </span>
          <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
            Visualize finite automata and CYK parsing without leaving the same workspace.
          </h1>
          <p className="max-w-2xl text-base leading-7 text-slate-600">
            This simulator is designed for hands-on learning: test strings against DFA and
            NFA definitions, inspect step-by-step state transitions, convert NFA to DFA, and
            build CYK tables interactively for CFGs in CNF.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/automata"
              className="rounded-full bg-teal-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-700"
            >
              Open Automata Lab
            </Link>
            <Link
              to="/cyk"
              className="rounded-full border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"
            >
              Open CYK Visualizer
            </Link>
          </div>
        </div>

        <div className="grid gap-4">
          <div className="rounded-2xl bg-slate-900 p-5 text-slate-100">
            <p className="text-sm font-medium text-teal-300">Included tools</p>
            <ul className="mt-3 space-y-2 text-sm text-slate-300">
              <li>DFA simulator with transition trace</li>
              <li>NFA simulator with epsilon support</li>
              <li>Subset construction preview</li>
              <li>CYK table generation and acceptance check</li>
            </ul>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <p className="text-sm font-semibold text-slate-800">Suggested workflow</p>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Start with the Automata page to define machines, then move to CYK when you want
              to inspect parsing of CNF grammars using a dynamic programming table.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;
