import { useState, useEffect } from 'react';
import { HelpModal } from '../components/Shared/HelpModal';
import { useUserContext } from '../context/UserContext';
import { useLeaderboard } from '../hooks/useLeaderboard';
import { useStandings } from '../hooks/useStandings';

export const LandingPage = () => {
  // const [landingTab, setLandingTab] = useState("users");
  // const [showHelpModal, setShowHelpModal] = useState(false);
  // const { currentUserId, isLoaded, isSignedIn, users, userListStatus, loadUserList, getToken } = useUserContext();
  // const { leaderboard, leaderboardStatus, loadLeaderboard } = useLeaderboard(getToken);
  // const { standings, standingsStatus, currentStandingsSeason, loadStandings } = useStandings(getToken);

  // useEffect(() => {
  //   if (!isLoaded || !isSignedIn) return;
  //   loadUserList();
  // }, [isLoaded, isSignedIn, loadUserList]);

  // const selectLandingTab = (tab) => {
  //   setLandingTab(tab);
  //   if (tab === "leaderboard") {
  //     loadLeaderboard();
  //   } else if (tab === "table") {
  //     loadStandings();
  //   }
  // };

  // const otherUsers = users.filter((entry) => (entry.user_id || entry.id) !== currentUserId);

  return (
    <div className="min-h- bg-slate-900 text-white select-none">
    </div>
  );
};
