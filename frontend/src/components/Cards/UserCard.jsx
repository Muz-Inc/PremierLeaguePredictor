export const UserCard = ({ user, isCurrentUser, onViewPredictions }) => {
  const resolvedUserId = user.user_id || user.id || '';
  const resolvedDisplayName = user.display_name || resolvedUserId || 'Unknown user';

  return (
  <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900 p-4">
    <div>
      <p className="font-semibold text-slate-100 truncate">{resolvedDisplayName}</p>
      <p className="text-slate-500 text-sm">View this user's predictions.</p>
    </div>
    <button
      onClick={() => onViewPredictions(resolvedUserId)}
      disabled={!resolvedUserId}
      className="rounded-xl bg-slate-800 px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-700 transition"
    >
      View
    </button>
  </div>
  );
};
