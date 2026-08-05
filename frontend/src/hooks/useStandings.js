import { useState, useCallback } from 'react';
import { API_BASE_URL } from '../constants/teams';
import { useEffect } from 'react';

export const useStandings = (getToken) => {
  const [standings, setStandings] = useState([]);
  const [standingsStatus, setStandingsStatus] = useState("");
  const [currentStandingsSeason, setCurrentStandingsSeason] = useState("");

  const loadStandings = useCallback(async () => {
    setStandingsStatus("Loading table...");
    setStandings([]);
    setCurrentStandingsSeason("");
    try {
      const token = await getToken({ skipCache: true });
      const response = await fetch(`${API_BASE_URL}/standings`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        setStandingsStatus("Unable to load Premier League table.");
        return;
      }

      const data = await response.json();
      setStandings(Array.isArray(data.standings) ? data.standings : []);
      setCurrentStandingsSeason(data.season || "");
      setStandingsStatus("");
    } catch (error) {
      setStandingsStatus("Unable to load Premier League table.");
    }
  }, [getToken]);

  useEffect(() => {
    loadStandings();
  }, [loadStandings]);

  return { standings, standingsStatus, currentStandingsSeason, loadStandings };
};

