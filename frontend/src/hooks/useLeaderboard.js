import { useState, useCallback } from 'react';
import { API_BASE_URL } from '../constants/teams';
import { useEffect } from 'react';

export const useLeaderboard = (getToken) => {
  const [leaderboard, setLeaderboard] = useState([]);
  const [leaderboardStatus, setLeaderboardStatus] = useState("");

  const loadLeaderboard = useCallback(async () => {
    setLeaderboardStatus("Loading leaderboard...");
    setLeaderboard([]);
    try {
      const token = await getToken({ skipCache: true });
      const response = await fetch(`${API_BASE_URL}/leaderboard`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        setLeaderboardStatus("Unable to load leaderboard.");
        return;
      }

      const data = await response.json();
      setLeaderboard(Array.isArray(data) ? data : []);
      setLeaderboardStatus("");
    } catch (error) {
      setLeaderboardStatus("Unable to load leaderboard.");
    }
  }, [getToken]);
  useEffect(() => {
    loadLeaderboard();
  }, [loadLeaderboard]);

  return { leaderboard, leaderboardStatus, loadLeaderboard };
};
