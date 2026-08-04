import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { ViewNav } from '../components/Navigation/ViewNav';
import { PredictionTable } from '../components/Prediction/PredictionTable';
import { PredictionControls } from '../components/Prediction/PredictionControls';
import { HelpModal } from '../components/Shared/HelpModal';
import { usePredictions } from '../hooks/usePredictions';
import { KICKOFF_DEADLINE } from '../constants/teams';

export const PredictionViewPage = () => {
  const { userId } = useParams();
  console.log('PredictionViewPage: userId from params:', userId);
  const {
    teams,
    setTeams,
    viewingUserId,
    viewingUserName,
    viewStatus,
    saveStatus,
    isLoadingPredictions,
    isSaving,
    isCurrentUserViewing,
    savePredictions,
  } = usePredictions(userId);

  const [isEditing, setIsEditing] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [saveToastMessage, setSaveToastMessage] = useState('');
  const [isLocked, setIsLocked] = useState(() => new Date() >= KICKOFF_DEADLINE);

  useEffect(() => {
    const updateLockState = () => setIsLocked(new Date() >= KICKOFF_DEADLINE);
    updateLockState();
    const intervalId = setInterval(updateLockState, 10000);
    return () => clearInterval(intervalId);
  }, []);

  useEffect(() => {
    setIsEditing(false);
  }, [userId]);

  const viewingOwnPredictions = isCurrentUserViewing;
  const canEdit = viewingOwnPredictions && !isLocked && isEditing;

  const handleSavePredictions = async () => {
    const result = await savePredictions();
    if (result?.ok) {
      setSaveToastMessage(result.message || 'Predictions saved successfully.');
      setIsEditing(false);
    }
  };

  const handleEditToggle = useCallback(() => {
    if (isLocked || !viewingOwnPredictions) return;
    setIsEditing((prev) => !prev);
  }, [isLocked, viewingOwnPredictions]);

  useEffect(() => {
    if (!saveToastMessage) return;
    const timerId = setTimeout(() => setSaveToastMessage(''), 2800);
    return () => clearTimeout(timerId);
  }, [saveToastMessage]);

  return (
    <div className="min-h-screen bg-slate-900 text-white select-none">
      <ViewNav
        viewingUserName={viewingUserName}
        viewingOwnPredictions={viewingOwnPredictions}
        onDashboard={() => setIsEditing(false)}
        onHelpClick={() => setShowHelpModal(true)}
      />

      <main className="max-w-2xl mx-auto py-8 px-3 sm:py-12 sm:px-6 space-y-8">
        <section className="bg-slate-950 rounded-3xl border border-slate-800 p-6 shadow-xl">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-slate-400 uppercase tracking-widest">Loaded user</p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-100 mt-2">
                {viewingUserName || viewingUserId || 'Unknown user'}
              </h2>
            </div>
            {viewingOwnPredictions && !isLocked && (
              <button
                type="button"
                onClick={handleEditToggle}
                className="rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-emerald-400 transition"
              >
                {isEditing ? 'Stop Editing' : 'Edit Predictions'}
              </button>
            )}
          </div>
          <p className="mt-4 text-slate-400">
            {viewingOwnPredictions
              ? 'Drag the rows or use the move buttons to reorder your predictions.'
              : 'This view is read-only for another user.'}
          </p>
        </section>

        <PredictionTable
          teams={teams}
          setTeams={setTeams}
          isLoadingPredictions={isLoadingPredictions}
          isLocked={isLocked}
          isEditing={isEditing}
          canEdit={canEdit}
        />

        <PredictionControls
          viewingOwnPredictions={viewingOwnPredictions}
          isEditing={isEditing}
          isLocked={isLocked}
          isSaving={isSaving}
          onSave={handleSavePredictions}
          onCancel={() => setIsEditing(false)}
        />

        {viewStatus && (
          <div className="mt-4 p-4 bg-slate-800 rounded-lg text-slate-200">
            {viewStatus}
          </div>
        )}

        {saveStatus && (
          <div className="mt-4 p-4 bg-slate-800 rounded-lg text-slate-200">
            {saveStatus}
          </div>
        )}
      </main>

      {saveToastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-4 left-1/2 z-50 w-[calc(100%-1.5rem)] max-w-sm -translate-x-1/2 rounded-xl border border-emerald-300/20 bg-emerald-500 px-4 py-3 text-sm font-semibold text-slate-950 shadow-2xl"
        >
          {saveToastMessage}
        </div>
      )}

      <HelpModal open={showHelpModal} onClose={() => setShowHelpModal(false)} />
    </div>
  );
};

