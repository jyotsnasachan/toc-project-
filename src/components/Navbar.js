import { NavLink } from 'react-router-dom';

const linkBase =
  'rounded-full px-4 py-2 text-sm font-medium transition-colors duration-200';

function Navbar() {
  return (
    <nav className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/85 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <div>
          <p className="text-lg font-semibold tracking-tight text-slate-900">
            Automata + CYK Hybrid Simulator
          </p>
          <p className="text-sm text-slate-500">
            Explore DFA, NFA, and CYK parsing in one place
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <NavLink
            to="/"
            className={({ isActive }) =>
              `${linkBase} ${
                isActive
                  ? 'bg-teal-600 text-white shadow-md'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`
            }
          >
            Home
          </NavLink>
          <NavLink
            to="/automata"
            className={({ isActive }) =>
              `${linkBase} ${
                isActive
                  ? 'bg-teal-600 text-white shadow-md'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`
            }
          >
            Automata
          </NavLink>
          <NavLink
            to="/cyk"
            className={({ isActive }) =>
              `${linkBase} ${
                isActive
                  ? 'bg-teal-600 text-white shadow-md'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`
            }
          >
            CYK
          </NavLink>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
