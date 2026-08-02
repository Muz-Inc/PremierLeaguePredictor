import { useEffect } from 'react';

export const HelpModal = ({ open, onClose }) => {
  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/90 p-4 sm:items-center">
      <div className="my-4 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-emerald-400">How scoring works</h2>
            <p className="mt-2 text-slate-400">A quick overview of scoring and update behavior.</p>
          </div>
          <button
            onClick={onClose}
            className="rounded-full bg-slate-800 p-2 text-slate-300 hover:bg-slate-700"
            aria-label="Close help"
          >
            ×
          </button>
        </div>

        <div className="mt-6 space-y-5 text-slate-300">
          <div>
            <h3 className="text-lg font-semibold text-slate-100">Scoring</h3>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-slate-400">
              <li>Each team is scored by the absolute difference between predicted position and actual position.</li>
              <li>Lower score is better: perfect predictions earn a score of 0.</li>
              <li>Exact matches are also counted, so the leaderboard breaks ties by the number of exact picks.</li>
            </ul>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-slate-100">Updates</h3>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-slate-400">
              <li>Standings are refreshed automatically every 30 minutes during matchdays.</li>
              <li>You can also force a manual refresh with the admin update endpoint.</li>
              <li>Scores are recalculated whenever the official standings are updated.</li>
            </ul>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-slate-100">Using the app</h3>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-slate-400">
              <li>Click 'View my predictions' to see and edit your current table.</li>
              <li>Click another user to view their predictions in read-only mode.</li>
              <li>Your display name and leaderboard position update after scores are recalculated.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
