import { useState, useCallback } from 'react';
import { API_BASE_URL } from '../constants/teams';

export const useUsers = (getToken) => {
  const [users, setUsers] = useState([]);
  const [userListStatus, setUserListStatus] = useState("");

  const loadUserList = useCallback(async () => {
    setUserListStatus("Loading users...");
    try {
      const token = await getToken({ skipCache: true });
      const response = await fetch(`${API_BASE_URL}/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        setUserListStatus("Unable to load users.");
        return;
      }

      const data = await response.json();
      setUsers(Array.isArray(data.users) ? data.users : []);
      setUserListStatus("");
    } catch (error) {
      setUserListStatus("Unable to load users.");
    }
  }, [getToken]);

  return { users, userListStatus, loadUserList };
};
