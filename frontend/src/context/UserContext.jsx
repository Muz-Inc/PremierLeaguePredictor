import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth, useUser } from '@clerk/clerk-react';
import { API_BASE_URL } from '../constants/teams';

const UserContext = createContext(null);

const getCurrentUserLabel = (user) => {
  if (!user) return '';
  if (user.fullName) return user.fullName;
  if (user.primaryEmailAddress?.emailAddress) return user.primaryEmailAddress.emailAddress;
  return user.username || user.id || '';
};

export const UserProvider = ({ children }) => {
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const { user } = useUser();
  const [users, setUsers] = useState([]);
  const [userListStatus, setUserListStatus] = useState('');

  const loadUserList = useCallback(async () => {
    setUserListStatus('Loading users...');

    try {
      const token = await getToken({ skipCache: true });
      const response = await fetch(`${API_BASE_URL}/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        setUserListStatus('Unable to load users.');
        return;
      }

      const data = await response.json();
      setUsers(Array.isArray(data.users) ? data.users : []);
      setUserListStatus('');
    } catch (error) {
      setUserListStatus('Unable to load users.');
    }
  }, [getToken]);

  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;
    loadUserList();
  }, [isLoaded, isSignedIn, loadUserList]);

  const value = useMemo(
    () => ({
      currentUser: user,
      currentUserId: user?.id ?? '',
      currentUserName: getCurrentUserLabel(user),
      isLoaded,
      isSignedIn,
      getToken,
      users,
      userListStatus,
      loadUserList,
    }),
    [user, isLoaded, isSignedIn, getToken, users, userListStatus, loadUserList],
  );

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
};

export const useUserContext = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUserContext must be used within a UserProvider');
  }

  return context;
};
