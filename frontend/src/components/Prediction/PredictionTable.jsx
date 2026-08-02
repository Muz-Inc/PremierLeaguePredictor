import { getRowZoneStyles } from '../../utils/styling';
import { DraggableRowWrapper } from './DraggableRowWrapper';
import { PredictionRow } from './PredictionRow';

export const PredictionTable = ({
  teams,
  isLoadingPredictions,
  isLocked,
  isEditing,
  canEdit,
  draggedIndex,
  onDragStart,
  onDragEnd,
  onDragOver,
  onTouchStart,
  onTouchMove,
  onTouchEnd,
  onMoveUp,
  onMoveDown
}) => (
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
              onMoveUp={onMoveUp}
              onMoveDown={onMoveDown}
              touchHandlers={providedHandlers}
            />
          );

          return (
            <DraggableRowWrapper
              key={team}
              index={index}
              isLocked={isLocked || !isEditing}
              onDesktopStart={onDragStart}
              onDesktopEnd={onDragEnd}
              onTouchStart={onTouchStart}
              onTouchMove={onTouchMove}
              onTouchEnd={onTouchEnd}
              customClassName={`${index < 4 ? 'first-of-type:rounded-t-lg last-of-type:rounded-b-lg' : 'rounded-lg'} ${getRowZoneStyles(index)}`}
              render={rowContent}
            />
          );
        })
      )}
    </ul>
  </div>
);
