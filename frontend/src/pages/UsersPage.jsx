import { useUserContext } from '../context/UserContext';
import { UserCard } from '../components/Cards/UserCard';
import { useNavigate } from 'react-router-dom';
const getCurrentUserLabel = (currentUser) => {
  if (currentUser?.fullName) return currentUser.fullName;
  if (currentUser?.primaryEmailAddress?.emailAddress) return currentUser.primaryEmailAddress.emailAddress;
  return currentUser?.id || 'Unknown user';
};

export const UsersPage = () => {
  const { currentUser, currentUserId, users, loadUserList, userListStatus } = useUserContext();
  const otherUsers = users.filter((entry) => (entry.user_id || entry.id) !== currentUserId);
  const navigate = useNavigate();
  const handleViewPredictions = () => {
    // Prediction view is not wired into the router yet.
    console.warn('Prediction view is not wired yet.');
    navigate(`/users/${currentUserId}/predictions`);
  };

  return (
    <section className="bg-slate-950 rounded-3xl border border-slate-800 p-6 shadow-xl">

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6 pb-6 border-b border-slate-800">
        <div>
          <p className="text-sm text-slate-400 uppercase tracking-widest">Logged in as</p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-100 mt-2">
            {getCurrentUserLabel(currentUser)}
          </h2>
        </div>
        <button
          onClick={handleViewPredictions}
          disabled={!currentUser?.id}
          className="inline-flex items-center justify-center rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-emerald-400 transition"
        >
          View my predictions
        </button>
      </div>
      <div className="flex items-center justify-between mb-5 gap-4">
        <div>
          <h4 className="text-lg font-semibold text-slate-100">Other users</h4>
          <p className="text-slate-500 text-sm">View predictions for everyone in the group.</p>
        </div>
        <button
          onClick={loadUserList}
          className="rounded-xl bg-slate-800 px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-700 transition"
        >
          Refresh
        </button>
      </div>

      {userListStatus ? (
        <p className="text-slate-400 mb-4">{userListStatus}</p>
      ) : null}

      {!otherUsers || otherUsers.length === 0 ? (
        <p className="text-slate-400">No other users have been added yet.</p>
      ) : (
        <div className="space-y-3">
          {otherUsers.map((otherUser) => (
            <UserCard
              key={otherUser.user_id || otherUser.id}
              user={otherUser}
              onViewPredictions={() => handleViewPredictions(otherUser.user_id || otherUser.id)}
            />
          ))}
        </div>
      )}
    </section>

  )
};
