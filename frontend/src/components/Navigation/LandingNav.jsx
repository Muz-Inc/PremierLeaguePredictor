import { SignedIn, UserButton } from '@clerk/clerk-react';

export const LandingNav = ({ landingTab, onTabChange, onHelpClick }) => (
  <nav className="bg-slate-950 border-b border-slate-800 sticky top-0 z-50 shadow-md">
    <div className="max-w-7xl mx-auto flex items-center justify-between px-3 py-1.5">
      <div className="flex items-center gap-2">
        <img src="/logo.png" alt="PL Predictor" className="inline-block w-14 h-14" />
        <h1 className="text-xl sm:text-2xl font-bold text-emerald-400 tracking-tight items-center">26/27 PL Predictor</h1>
      </div>
      <div className="flex items-center gap-3">
        <button
          onClick={onHelpClick}
          className="rounded-xl bg-slate-800 px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-700 transition"
        >
          Help
        </button>
        <div className="flex items-center gap-2 py-1.5 px-3 rounded-full">
          <SignedIn>
            <UserButton />
          </SignedIn>
        </div>
      </div>
    </div>
    <div className="border-t border-slate-800">
      <div className="max-w-7xl mx-auto flex gap-6 px-3">
        {[
          { id: 'users', label: 'Users' },
          { id: 'leaderboard', label: 'Leaderboard' },
          { id: 'table', label: 'Premier League Table' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => onTabChange(tab.id)}
            className={`py-3 text-sm font-semibold transition border-b-2 ${
              landingTab === tab.id
                ? 'border-emerald-500 text-emerald-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </div>
  </nav>
);
