import { LeaderboardEntryCard } from '../components/Cards/LeaderboardEntryCard';
import { useUserContext } from '../context/UserContext';
import { useLeaderboard } from '../hooks/useLeaderboard';

export const LeaderboardPage = () => {
  const { getToken } = useUserContext();
  const { leaderboard, leaderboardStatus, loadLeaderboard } = useLeaderboard(getToken);
  return (
    <section className="bg-slate-950 rounded-3xl border border-slate-800 p-6 shadow-xl">

      <div className="mt-6">
        <div className="flex items-center justify-between mb-4 gap-4">
          <div>
            <h4 className="text-lg font-semibold text-slate-100">Leaderboard</h4>
            <p className="text-slate-500 text-sm">Ranking based on the latest score recalculation.</p>
          </div>
          <span className="text-sm text-slate-400">{leaderboardStatus || `${leaderboard?.length} entries`}</span>
        </div>

        {leaderboardStatus ? (
          <p className="text-slate-400">{leaderboardStatus}</p>
        ) : leaderboard?.length === 0 ? (
          <p className="text-slate-400">No leaderboard data available yet.</p>
        ) : (
          <div className="space-y-3">
            {leaderboard.map((entry, index) => (
              <LeaderboardEntryCard
                key={entry.user_id || `${entry.display_name || 'entry'}-${index}`}
                entry={entry}
                rank={index + 1}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  )
};
