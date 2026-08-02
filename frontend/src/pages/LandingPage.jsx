import { useState, useEffect } from 'react';
import { LandingNav } from '../components/Navigation/LandingNav';
import { UsersTab } from '../components/Landing/UsersTab';
import { LeaderboardTab } from '../components/Landing/LeaderboardTab';
import { StandingsTab } from '../components/Landing/StandingsTab';
import { HelpModal } from '../components/Shared/HelpModal';
import { useUsers } from '../hooks/useUsers';
import { useLeaderboard } from '../hooks/useLeaderboard';
import { useStandings } from '../hooks/useStandings';

export const LandingPage = ({ user, getToken, currentUserId, onViewPredictions, isLoaded, isSignedIn }) => {
  const [landingTab, setLandingTab] = useState("users");
  const [showHelpModal, setShowHelpModal] = useState(false);
  
  const { users, userListStatus, loadUserList } = useUsers(getToken);
  const { leaderboard, leaderboardStatus, loadLeaderboard } = useLeaderboard(getToken);
  const { standings, standingsStatus, currentStandingsSeason, loadStandings } = useStandings(getToken);

  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;
    loadUserList();
  }, [isLoaded, isSignedIn, loadUserList]);

  const selectLandingTab = (tab) => {
    setLandingTab(tab);
    if (tab === "leaderboard") {
      loadLeaderboard();
    } else if (tab === "table") {
      loadStandings();
    }
  };

  const otherUsers = users.filter((entry) => (entry.user_id || entry.id) !== currentUserId);

  return (
    <div className="min-h-screen bg-slate-900 text-white select-none">
      <LandingNav
        landingTab={landingTab}
        onTabChange={selectLandingTab}
        onHelpClick={() => setShowHelpModal(true)}
      />

      <main className="max-w-2xl mx-auto py-8 px-3 sm:py-12 sm:px-6">
        <section className="bg-slate-950 rounded-3xl border border-slate-800 p-6 shadow-xl">
          {landingTab === 'users' && (
            <UsersTab
              currentUser={user}
              otherUsers={otherUsers}
              userListStatus={userListStatus}
              onViewPredictions={onViewPredictions}
              onRefresh={loadUserList}
            />
          )}

          {landingTab === 'leaderboard' && (
            <LeaderboardTab
              leaderboard={leaderboard}
              leaderboardStatus={leaderboardStatus}
            />
          )}

          {landingTab === 'table' && (
            <StandingsTab
              standings={standings}
              standingsStatus={standingsStatus}
              currentStandingsSeason={currentStandingsSeason}
            />
          )}
        </section>
      </main>

      <HelpModal open={showHelpModal} onClose={() => setShowHelpModal(false)} />
    </div>
  );
};
