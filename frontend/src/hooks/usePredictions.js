import { useState, useCallback, useEffect } from 'react';
import { API_BASE_URL, INITIAL_TEAMS } from '../constants/teams';
import { useUserContext } from '../context/UserContext';

export const usePredictions = (userId) => {
  const {
    currentUser,
    currentUserId,
    currentUserName,
    users,
    isLoaded,
    isSignedIn,
    getToken,
  } = useUserContext();

  const [teams, setTeams] = useState(INITIAL_TEAMS);
  const [viewingUserId, setViewingUserId] = useState('');
  const [viewingUserName, setViewingUserName] = useState('');
  const [viewStatus, setViewStatus] = useState('');
  const [saveStatus, setSaveStatus] = useState('');
  const [isLoadingPredictions, setIsLoadingPredictions] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const getUserLabel = useCallback((user) => {
    if (!user) return '';
    return user.fullName || user.primaryEmailAddress?.emailAddress || user.username || user.id || '';
  }, []);

  const getDefaultUserName = useCallback(
    (targetUserId) => {
      if (!targetUserId) return '';
      if (targetUserId === currentUserId) {
        return currentUserName || getUserLabel(currentUser) || targetUserId;
      }

      const selectedUser = users.find((entry) => (entry.user_id || entry.id) === targetUserId);
      return selectedUser?.display_name || selectedUser?.fullName || selectedUser?.username || targetUserId;
    },
    [currentUser, currentUserId, currentUserName, getUserLabel, users],
  );

  const loadUserPredictions = useCallback(async (targetUserId) => {
    console.log('Loading predictions for user:', targetUserId);
    if (!targetUserId) {
      setViewStatus('Unable to load predictions for this user.');
      setIsLoadingPredictions(false);
      return false;
    }

    setViewStatus('Loading predictions...');
    setSaveStatus('');
    setViewingUserId(targetUserId);
    setViewingUserName(getDefaultUserName(targetUserId));
    setIsLoadingPredictions(true);
    setTeams([]);

    try {
      const token = await getToken({ skipCache: true });
      const response = await fetch(`${API_BASE_URL}/users/${encodeURIComponent(targetUserId)}/predictions`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        setTeams(INITIAL_TEAMS);
        setViewStatus(response.status === 404 ? 'No saved predictions found yet.' : 'Unable to load predictions.');
        setIsLoadingPredictions(false);
        return false;
      }

      const data = await response.json();
      setTeams(Array.isArray(data.predictions) && data.predictions.length === 20 ? data.predictions : INITIAL_TEAMS);
      setViewingUserName(getDefaultUserName(targetUserId));
      setViewStatus('');
      setIsLoadingPredictions(false);
      return true;
    } catch (error) {
      setTeams(INITIAL_TEAMS);
      setViewStatus('Unable to load predictions.');
      setIsLoadingPredictions(false);
      return false;
    }
  }, [getDefaultUserName, getToken]);

  useEffect(() => {
    console.log('usePredictions: userId changed, loading predictions for:', userId);
    loadUserPredictions(userId);
  }, [userId, loadUserPredictions]);

  const savePredictions = useCallback(async () => {
    if (!isLoaded || !isSignedIn) {
      setSaveStatus('Sign in to save your predictions.');
      return { ok: false };
    }

    if (viewingUserId !== currentUserId) {
      setSaveStatus('You can only update your own predictions.');
      return { ok: false };
    }

    if (!viewingUserId) {
      setSaveStatus('Unable to save predictions for this user.');
      return { ok: false };
    }

    setIsSaving(true);
    setSaveStatus('Saving predictions...');

    try {
      const token = await getToken();
      const response = await fetch(`${API_BASE_URL}/predictions`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          predictions: teams,
          display_name: currentUserName || getUserLabel(currentUser) || currentUserId,
        }),
      });

      if (!response.ok) {
        const body = await response.json().catch(() => null);
        setSaveStatus(body?.detail || 'Failed to save predictions.');
        return { ok: false };
      }

      setSaveStatus('');
      return { ok: true, message: 'Predictions saved successfully.' };
    } catch (error) {
      setSaveStatus('Failed to save predictions.');
      return { ok: false };
    } finally {
      setIsSaving(false);
    }
  }, [currentUser, currentUserId, currentUserName, getToken, getUserLabel, isLoaded, isSignedIn, teams, viewingUserId]);

  return {
    teams,
    setTeams,
    viewingUserId,
    viewingUserName,
    viewStatus,
    saveStatus,
    isLoadingPredictions,
    isSaving,
    isCurrentUserViewing: viewingUserId === currentUserId,
    loadUserPredictions,
    savePredictions,
  };
};

