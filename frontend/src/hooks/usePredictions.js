import { useState, useCallback } from 'react';
import { API_BASE_URL, INITIAL_TEAMS } from '../constants/teams';

export const usePredictions = (getToken, currentUserId, users, user) => {
  const [teams, setTeams] = useState(INITIAL_TEAMS);
  const [viewingUserId, setViewingUserId] = useState("");
  const [viewingUserName, setViewingUserName] = useState("");
  const [viewStatus, setViewStatus] = useState("");
  const [saveStatus, setSaveStatus] = useState("");
  const [isLoadingPredictions, setIsLoadingPredictions] = useState(false);

  const getUserLabel = useCallback((value) => {
    if (!value) return "";
    if (typeof value === "string") return value;
    if (typeof value === "object") {
      return value.fullName || value.emailAddress || value.username || "";
    }
    return "";
  }, []);

  const loadUserPredictions = useCallback(async (targetUserId) => {
    if (!targetUserId) {
      setViewStatus("Unable to load predictions for this user.");
      setIsLoadingPredictions(false);
      return false;
    }

    setViewStatus("Loading predictions...");
    setSaveStatus("");
    setViewingUserId(targetUserId);
    setTeams([]);
    setIsLoadingPredictions(true);

    const defaultName = targetUserId === currentUserId
      ? getUserLabel(user?.fullName) || getUserLabel(user?.primaryEmailAddress) || user?.id || ""
      : users.find((entry) => (entry.user_id || entry.id) === targetUserId)?.display_name || targetUserId;
    setViewingUserName(defaultName);

    try {
      const token = await getToken({ skipCache: true });
      const response = await fetch(`${API_BASE_URL}/users/${encodeURIComponent(targetUserId)}/predictions`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        if (response.status === 404) {
          setTeams(INITIAL_TEAMS);
          setViewStatus("No saved predictions found yet.");
        } else {
          setTeams(INITIAL_TEAMS);
          setViewStatus("Unable to load predictions.");
        }
        setIsLoadingPredictions(false);
        return false;
      }

      const data = await response.json();
      setTeams(Array.isArray(data.predictions) && data.predictions.length === 20 ? data.predictions : INITIAL_TEAMS);
      
      if (targetUserId === currentUserId) {
        setViewingUserName(getUserLabel(user?.fullName) || getUserLabel(user?.primaryEmailAddress) || user?.id || targetUserId);
      } else {
        const selectedUser = users.find((entry) => (entry.user_id || entry.id) === targetUserId);
        setViewingUserName(selectedUser?.display_name || targetUserId);
      }
      
      setViewStatus("");
      setIsLoadingPredictions(false);
      return true;
    } catch (error) {
      setTeams(INITIAL_TEAMS);
      setViewStatus("Unable to load predictions.");
      setIsLoadingPredictions(false);
      return false;
    }
  }, [getToken, currentUserId, users, user]);

  const savePredictions = useCallback(async (teamsToSave, user, isSignedIn, isLoaded, viewingUserIdLocal, currentUserIdLocal) => {
    if (!isLoaded || !isSignedIn) {
      setSaveStatus("Sign in to save your predictions.");
      return { ok: false };
    }

    if (viewingUserIdLocal !== currentUserIdLocal) {
      setSaveStatus("You can only update your own predictions.");
      return { ok: false };
    }

    try {
      setSaveStatus("Saving predictions...");
      const token = await getToken();
      const response = await fetch(`${API_BASE_URL}/predictions`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          predictions: teamsToSave,
          display_name: getUserLabel(user?.fullName) || getUserLabel(user?.primaryEmailAddress) || user?.id,
        }),
      });

      if (response.ok) {
        setSaveStatus("");
        return { ok: true, message: "Predictions saved successfully." };
      } else {
        const body = await response.json().catch(() => null);
        setSaveStatus(body?.detail || "Failed to save predictions.");
        return { ok: false };
      }
    } catch (error) {
      setSaveStatus("Failed to save predictions.");
      return { ok: false };
    }
  }, [getToken, getUserLabel]);

  return {
    teams,
    setTeams,
    viewingUserId,
    setViewingUserId,
    viewingUserName,
    setViewingUserName,
    viewStatus,
    saveStatus,
    isLoadingPredictions,
    loadUserPredictions,
    savePredictions,
  };
};
