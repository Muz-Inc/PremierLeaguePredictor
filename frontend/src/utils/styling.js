export const getRowContainerStyles = (index, draggedIndex, isLocked) => {
  let base = "border-slate-800";
  if (isLocked) base += " opacity-90";
  if (draggedIndex === index) base += " opacity-50 scale-[0.98] ring-2 ring-emerald-400";
  return base;
};

export const getRowZoneStyles = (index) => {
  if (index === 0) return "border-l-4 border-amber-400 bg-amber-400/15"; // Winner gold highlight
  if (index < 4) return "border-l-4 border-blue-500 bg-blue-500/15"; // CL BLOCK
  if (index === 4) return "border-l-4 border-orange-500 bg-orange-500/15"; // Europa League
  if (index >= 17) return "border-l-4 border-red-500 bg-red-500/15"; // Relegation
  return "border-l-4 border-transparent hover:bg-slate-750/30"; // Mid-table
};

export const getStandingsRowStyles = (index) => {
  if (index === 0) return "border-l-4 border-amber-400 bg-amber-400/15"; // Winner gold highlight
  if (index < 4) return "border-l-4 border-blue-500 bg-blue-500/15"; // CL BLOCK
  if (index === 4) return "border-l-4 border-orange-500"; // Europa League Thin border
  if (index >= 17) return "border-l-4 border-red-500"; // Relegation Thin border
  return "border-l-4 border-transparent hover:bg-slate-750/30"; // Mid-table
};
