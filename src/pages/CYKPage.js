import CYK from '../components/CYK';

function CYKPage() {
  return (
    <div className="space-y-8">
      <section className="rounded-3xl border border-white/60 bg-white/80 p-8 shadow-panel backdrop-blur">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-700">
          CYK Visualizer
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
          Context-free grammar parsing with a transparent table view
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600">
          Enter a grammar in Chomsky Normal Form, generate the CYK table, and inspect each
          cell as it is filled. The parser component will be added after the automata tools.
        </p>
      </section>

      <CYK />
    </div>
  );
}

export default CYKPage;
