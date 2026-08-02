export const StandingsEntryCard = ({ team, position, styles }) => (
  <div className={`grid grid-cols-[48px_minmax(0,1fr)] items-center gap-3 rounded-2xl ${styles} bg-slate-900 p-4`}>
    <div className="font-semibold text-slate-200">{position}</div>
    <div className="text-slate-100">{team}</div>
  </div>
);
