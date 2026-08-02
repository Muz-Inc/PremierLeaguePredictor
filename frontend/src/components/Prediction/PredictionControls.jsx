export const PredictionControls = ({ viewingOwnPredictions, isEditing, isLocked, onEdit, onSave, onCancel }) => (
  viewingOwnPredictions && isEditing && !isLocked && (
    <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <button
        type="button"
        onClick={onSave}
        className="w-full sm:w-auto py-4 rounded-xl text-lg font-bold uppercase tracking-wider text-slate-950 bg-emerald-500 hover:bg-emerald-400 transition-colors shadow-[0_4px_15px_rgba(16,185,129,0.3)]"
      >
        Update Predictions
      </button>
      <button
        type="button"
        onClick={onCancel}
        className="w-full sm:w-auto py-4 rounded-xl text-lg font-bold uppercase tracking-wider text-slate-100 bg-slate-700 hover:bg-slate-600 transition-colors border border-slate-600"
      >
        Cancel
      </button>
    </div>
  )
);
