export const LeaderboardEntryCard = ({ entry, rank }) => {
  const displayName = entry.display_name || entry.user_id || 'Unknown user';

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-slate-400 font-semibold">#{rank}</p>
          <p className="font-semibold text-slate-100 truncate">{displayName}</p>
          <p className="text-slate-500 text-xs truncate">{entry.user_id}</p>
        </div>
        <div className="grid grid-cols-2 gap-4 text-right text-slate-200 sm:gap-6">
          <div>
            <div className="font-semibold">Score</div>
            <div className="text-slate-400">{entry.total_score}</div>
          </div>
          <div>
            <div className="font-semibold">Exact</div>
            <div className="text-slate-400">{entry.exact_matches}</div>
          </div>
        </div>
      </div>
    </div>
  );
};
