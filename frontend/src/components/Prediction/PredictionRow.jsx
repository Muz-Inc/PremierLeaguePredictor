import { getRowContainerStyles } from '../../utils/styling';

export const PredictionRow = ({
  team,
  index,
  draggedIndex,
  isLocked,
  isEditing,
  canEdit,
  onMoveUp,
  onMoveDown,
  touchHandlers
}) => (
  <li
    data-team-index={index}
    className={`flex items-center p-2 rounded-lg bg-slate-800 border ${getRowContainerStyles(index, draggedIndex, isLocked)} transition-all`}
  >
    <div
      {...touchHandlers}
      className={`p-1.5 sm:p-2.5 ${isLocked || !isEditing ? 'text-slate-700' : 'text-slate-500 hover:text-white'} ${isLocked || !isEditing ? '' : 'cursor-grab active:cursor-grabbing'} touch-none mr-1 sm:mr-2`}
      title={isLocked || !isEditing ? "Drag disabled" : "Drag handle to reorder"}
    >
      <svg className="w-5 h-5 fill-current" viewBox="0 0 20 20">
        <path d="M7 4a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0zM7 16a2 2 0 11-4 0 2 2 0 014 0zM17 4a2 2 0 11-4 0 2 2 0 014 0zM17 10a2 2 0 11-4 0 2 2 0 014 0zM17 16a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
    </div>

    <div className="w-8 sm:w-12 font-bold text-slate-400 text-sm sm:text-base">
      {index + 1}
    </div>
    <div className="flex-1 font-semibold text-slate-100 text-sm sm:text-base truncate">
      {team}
    </div>
    <div className="w-20 sm:w-24 flex justify-end gap-1">
      <button
        onClick={() => onMoveUp(index)}
        disabled={index === 0 || isLocked || !isEditing}
        className="p-1.5 text-slate-400 hover:text-white active:bg-slate-600 rounded disabled:opacity-10 disabled:cursor-not-allowed text-xs sm:text-sm"
        title="Move Up"
      >
        ▲
      </button>
      <button
        onClick={() => onMoveDown(index)}
        disabled={index === 19 || isLocked || !isEditing}
        className="p-1.5 text-slate-400 hover:text-white active:bg-slate-600 rounded disabled:opacity-10 disabled:cursor-not-allowed text-xs sm:text-sm"
        title="Move Down"
      >
        ▼
      </button>
    </div>
  </li>
);
