export const DraggableRowWrapper = ({
  render, index, isLocked, customClassName,
  onDesktopStart, onDesktopEnd,
  onTouchStart, onTouchMove, onTouchEnd
}) => {
  const providedTouchHandlers = isLocked ? {} : {
    onTouchStart: () => onTouchStart(index),
    onTouchMove: (e) => onTouchMove(e),
    onTouchEnd: () => onTouchEnd()
  };

  return (
    <div
      draggable={!isLocked}
      onDragStart={isLocked ? undefined : (e) => onDesktopStart(e, index)}
      onDragEnd={isLocked ? undefined : onDesktopEnd}
      className={`${customClassName}`}
    >
      {render(providedTouchHandlers)}
    </div>
  );
};
