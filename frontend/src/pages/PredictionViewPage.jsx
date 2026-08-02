import { useState, useRef, useCallback } from 'react';
import { ViewNav } from '../components/Navigation/ViewNav';
import { PredictionTable } from '../components/Prediction/PredictionTable';
import { PredictionControls } from '../components/Prediction/PredictionControls';
import { HelpModal } from '../components/Shared/HelpModal';
import { INITIAL_TEAMS } from '../constants/teams';

export const PredictionViewPage = ({
  teams,
  setTeams,
  viewingUserId,
  viewingUserName,
  currentUserId,
  isLocked,
  isEditing,
  setIsEditing,
  isLoadingPredictions,
  onDashboard,
  saveStatus,
  viewStatus,
  saveToastMessage,
  onSave
}) => {
  const [draggedIndex, setDraggedIndex] = useState(null);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const dragItemNode = useRef(null);

  const viewingOwnPredictions = viewingUserId === currentUserId;
  const canEdit = viewingUserId === currentUserId && !isLocked && isEditing;

  const reorderTeams = useCallback((fromIndex, toIndex) => {
    if (fromIndex === toIndex || toIndex < 0 || toIndex >= teams.length || !canEdit) return;
    const updated = [...teams];
    const [movedTeam] = updated.splice(fromIndex, 1);
    updated.splice(toIndex, 0, movedTeam);
    setTeams(updated);
  }, [teams, canEdit, setTeams]);

  const handleDragStart = (e, index) => {
    if (!canEdit) {
      e.preventDefault();
      return;
    }
    setDraggedIndex(index);
    dragItemNode.current = e.target;
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', index);
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index || !canEdit) return;
    reorderTeams(draggedIndex, index);
    setDraggedIndex(index);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    dragItemNode.current = null;
  };

  const handleTouchStart = (index) => {
    if (!canEdit) return;
    setDraggedIndex(index);
  };

  const handleTouchMove = (e) => {
    if (draggedIndex === null || !canEdit) return;
    const touch = e.touches[0];
    const targetElement = document.elementFromPoint(touch.clientX, touch.clientY);
    if (!targetElement) return;

    const liElement = targetElement.closest('[data-team-index]');
    if (liElement) {
      const targetIndex = parseInt(liElement.getAttribute('data-team-index'), 10);
      if (!isNaN(targetIndex) && targetIndex !== draggedIndex) {
        reorderTeams(draggedIndex, targetIndex);
        setDraggedIndex(targetIndex);
      }
    }
  };

  const handleTouchEnd = () => {
    setDraggedIndex(null);
  };

  const moveUp = (index) => reorderTeams(index, index - 1);
  const moveDown = (index) => reorderTeams(index, index + 1);

  const handleEditToggle = useCallback(() => {
    if (isLocked || !viewingOwnPredictions) return;
    setIsEditing((prev) => !prev);
  }, [isLocked, setIsEditing, viewingOwnPredictions]);

  return (
    <div className="min-h-screen bg-slate-900 text-white select-none">
      <ViewNav
        viewingUserName={viewingUserName}
        viewingOwnPredictions={viewingOwnPredictions}
        onDashboard={onDashboard}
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
          isLoadingPredictions={isLoadingPredictions}
          isLocked={isLocked}
          isEditing={isEditing}
          canEdit={canEdit}
          draggedIndex={draggedIndex}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragOver={handleDragOver}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onMoveUp={moveUp}
          onMoveDown={moveDown}
        />

        <PredictionControls
          viewingOwnPredictions={viewingOwnPredictions}
          isEditing={isEditing}
          isLocked={isLocked}
          onEdit={() => setIsEditing(true)}
          onSave={onSave}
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
