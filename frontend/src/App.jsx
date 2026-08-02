import { useState, useEffect } from 'react';
import { useAuth, useUser } from '@clerk/clerk-react';
import { LoadingState } from './components/Shared/LoadingState';
import { SignInPage } from './components/Shared/SignInPage';
import { LandingPage } from './pages/LandingPage';
import { PredictionViewPage } from './pages/PredictionViewPage';
import { usePredictions } from './hooks/usePredictions';
import { useUsers } from './hooks/useUsers';
import { KICKOFF_DEADLINE } from './constants/teams';

const formatDeadlineForUser = (date) => {
  if (!date) return '—';
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return '—';

  try {
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(parsed);
  } catch {
    return parsed.toLocaleString();
  }
};

export default function App() {
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const { user } = useUser();
  
  const [pageMode, setPageMode] = useState("landing");
  const [isEditing, setIsEditing] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [saveToastMessage, setSaveToastMessage] = useState("");
  
  const currentUserId = user?.id ?? "";
  const { users, userListStatus, loadUserList } = useUsers(getToken);
  const {
    teams,
    setTeams,
    viewingUserId,
    setViewingUserId,
    viewingUserName,
    setViewingUserName,
    viewStatus,
    saveStatus,
    isLoadingPredictions,
    loadUserPredictions: loadUserPredictionsHook,
    savePredictions: savePredictionsHook,
  } = usePredictions(getToken, currentUserId, users, user);

  // Check Lock Deadline on load
  useEffect(() => {
    const checkTime = () => {
      const now = new Date();
      if (now >= KICKOFF_DEADLINE) {
        setIsLocked(true);
      }
    };
    checkTime();
    const intervalId = setInterval(checkTime, 10000);
    return () => clearInterval(intervalId);
  }, []);

  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;
    loadUserList();
  }, [isLoaded, isSignedIn, loadUserList]);

  useEffect(() => {
    if (!saveToastMessage) return;
    const timerId = setTimeout(() => setSaveToastMessage(""), 2800);
    return () => clearTimeout(timerId);
  }, [saveToastMessage]);

  const handleLoadUserPredictions = async (targetUserId) => {
    setIsEditing(false);
    setPageMode("view");
    await loadUserPredictionsHook(targetUserId);
  };

  const handleSavePredictions = async () => {
    const result = await savePredictionsHook(teams, user, isSignedIn, isLoaded, viewingUserId, currentUserId);
    if (result?.ok) {
      setSaveToastMessage(result.message || "Predictions saved successfully.");
      setIsEditing(false);
    }
  };

  if (!isLoaded) {
    return <LoadingState />;
  }

  if (!isSignedIn) {
    return <SignInPage />;
  }

  if (pageMode === "landing") {
    return (
      <LandingPage
        user={user}
        getToken={getToken}
        currentUserId={currentUserId}
        onViewPredictions={handleLoadUserPredictions}
        isLoaded={isLoaded}
        isSignedIn={isSignedIn}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <div className="mx-auto max-w-7xl px-4 py-2 text-right text-sm text-slate-400">
        Predictions lock at {formatDeadlineForUser(KICKOFF_DEADLINE)}
      </div>
      <PredictionViewPage
        teams={teams}
        setTeams={setTeams}
        viewingUserId={viewingUserId}
        viewingUserName={viewingUserName}
        currentUserId={currentUserId}
        isLocked={isLocked}
        isEditing={isEditing}
        setIsEditing={setIsEditing}
        isLoadingPredictions={isLoadingPredictions}
        onDashboard={() => {
          setPageMode("landing");
          setIsEditing(false);
        }}
        saveStatus={saveStatus}
        viewStatus={viewStatus}
        saveToastMessage={saveToastMessage}
        onSave={handleSavePredictions}
      />
    </div>
  );
}