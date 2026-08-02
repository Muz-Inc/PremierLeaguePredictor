import { SignedIn, UserButton } from '@clerk/clerk-react';

export const ViewNav = ({ viewingUserName, viewingOwnPredictions, onDashboard, onHelpClick }) => (
  <nav className="bg-slate-950 border-b border-slate-800 sticky top-0 z-50 shadow-md">
    <div className="max-w-7xl mx-auto flex items-center justify-between px-3 py-3">
      <div className="flex items-center gap-4">
        <button
          onClick={onDashboard}
          className="rounded-lg bg-slate-800 px-3 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-700 transition"
        >
          ← Dashboard
        </button>
        <div className="hidden sm:block text-slate-600">|</div>
        <div className="hidden sm:block">
          <p className="text-xs uppercase tracking-widest text-slate-500">Viewing</p>
          <h1 className="text-lg font-bold text-emerald-400 truncate max-w-xs">
            {viewingOwnPredictions ? 'My Predictions' : viewingUserName}
          </h1>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <button
          onClick={onHelpClick}
          className="rounded-xl bg-slate-800 px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-700 transition"
        >
          Help
        </button>
        <div className="flex items-center gap-2 bg-slate-800 py-1.5 px-3 rounded-full border border-slate-700">
          <SignedIn>
            <UserButton />
          </SignedIn>
        </div>
      </div>
    </div>
  </nav>
);
