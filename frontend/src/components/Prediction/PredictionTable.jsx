import { useCallback, useState } from 'react';
import { getRowZoneStyles } from '../../utils/styling';
import { DraggableRowWrapper } from './DraggableRowWrapper';
import { PredictionRow } from './PredictionRow';
import { reorderArray } from '../../utils/draggingHelper';

export const PredictionTable = ({
  teams,
  setTeams,
  isLoadingPredictions,
  isLocked,
  isEditing,
  canEdit,
}) => {
  const [draggedIndex, setDraggedIndex] = useState(null);

  const moveTeam = useCallback(
    (fromIndex, toIndex) => {
      if (fromIndex === toIndex || isLocked || !isEditing) return;
      setTeams((currentTeams) => reorderArray(currentTeams, fromIndex, toIndex));
    },
    [isEditing, isLocked, setTeams],
  );

  const handleDragStart = useCallback(
    (e, index) => {
      if (isLocked || !isEditing) {
        e.preventDefault();
        return;
      }
      setDraggedIndex(index);
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', index.toString());
    },
    [isEditing, isLocked],
  );

  const handleDragOver = useCallback(
    (e, index) => {
      e.preventDefault();
      if (draggedIndex === null || draggedIndex === index || isLocked || !isEditing) return;
      moveTeam(draggedIndex, index);
      setDraggedIndex(index);
    },
    [draggedIndex, isEditing, isLocked, moveTeam],
  );

  const handleDragEnd = useCallback(() => {
    setDraggedIndex(null);
  }, []);

  const handleTouchStart = useCallback(
    (index) => {
      if (isLocked || !isEditing) return;
      setDraggedIndex(index);
    },
    [isEditing, isLocked],
  );

  const handleTouchMove = useCallback(
    (e) => {
      if (draggedIndex === null || isLocked || !isEditing) return;
      const touch = e.touches[0];
      const targetElement = document.elementFromPoint(touch.clientX, touch.clientY);
      if (!targetElement) return;

      const liElement = targetElement.closest('[data-team-index]');
      if (!liElement) return;

      const targetIndex = parseInt(liElement.getAttribute('data-team-index'), 10);
      if (Number.isNaN(targetIndex) || targetIndex === draggedIndex) return;

      moveTeam(draggedIndex, targetIndex);
      setDraggedIndex(targetIndex);
    },
    [draggedIndex, isEditing, isLocked, moveTeam],
  );

  const handleTouchEnd = useCallback(() => {
    setDraggedIndex(null);
  }, []);

  return (
    <div className="bg-slate-950 rounded-2xl shadow-xl border border-slate-800 overflow-hidden">
      <div className="flex text-[10px] sm:text-xs font-bold text-slate-600 uppercase tracking-widest mb-2 p-3 pb-1">
        <div className="w-10 sm:w-14">Pos</div>
        <div className="flex-1">Club</div>
        <div className="w-20 sm:w-24 text-right">Move</div>
      </div>

      <ul className="space-y-1.5 sm:space-y-2 p-3 pt-1">
        {isLoadingPredictions ? (
          Array.from({ length: 20 }).map((_, index) => (
            <li
              key={index}
              className="flex items-center p-4 rounded-lg bg-slate-800 border border-slate-800 animate-pulse"
            >
              <div className="w-10 sm:w-14 h-5 rounded-lg bg-slate-700 mr-3" />
              <div className="flex-1 h-5 rounded-lg bg-slate-700" />
            </li>
          ))
        ) : (
          teams.map((team, index) => {
            const rowContent = (providedHandlers = {}) => (
              <PredictionRow
                team={team}
                index={index}
                draggedIndex={draggedIndex}
                isLocked={isLocked}
                isEditing={isEditing}
                canEdit={canEdit}
                onMoveUp={() => moveTeam(index, index - 1)}
                onMoveDown={() => moveTeam(index, index + 1)}
                touchHandlers={providedHandlers}
              />
            );

            return (
              <DraggableRowWrapper
                key={team}
                index={index}
                isLocked={isLocked || !isEditing}
                onDesktopStart={handleDragStart}
                onDesktopOver={handleDragOver}
                onDesktopEnd={handleDragEnd}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
                customClassName={`${index < 4 ? 'first-of-type:rounded-t-lg last-of-type:rounded-b-lg' : 'rounded-lg'} ${getRowZoneStyles(index)}`}
                render={rowContent}
              />
            );
          })
        )}
      </ul>
    </div>
  );
};

