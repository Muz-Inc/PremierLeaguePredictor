import { StandingsEntryCard } from '../Cards/StandingsEntryCard';
import { getStandingsRowStyles } from '../../utils/styling';

export const StandingsTab = ({ standings, standingsStatus, currentStandingsSeason }) => (
  <div className="mt-6">
    <div className="flex items-center justify-between mb-4 gap-4">
      <div>
        <h4 className="text-lg font-semibold text-slate-100">Official Premier League Table</h4>
        <p className="text-slate-500 text-sm">Latest stored standings from the backend.</p>
      </div>
      <span className="text-sm text-slate-400">{standingsStatus || (currentStandingsSeason ? `Season ${currentStandingsSeason}` : '')}</span>
    </div>

    {standingsStatus ? (
      <p className="text-slate-400">{standingsStatus}</p>
    ) : standings.length === 0 ? (
      <p className="text-slate-400">No official table data available.</p>
    ) : (
      <div className="space-y-2">
        {standings.map((team, index) => (
          <StandingsEntryCard
            key={team}
            team={team}
            position={index + 1}
            styles={getStandingsRowStyles(index)}
          />
        ))}
      </div>
    )}
  </div>
);
