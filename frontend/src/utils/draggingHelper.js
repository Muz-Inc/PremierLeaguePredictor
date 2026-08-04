export const reorderArray = (items, fromIndex, toIndex) => {
  if (!Array.isArray(items) || fromIndex === toIndex) return items;
  if (toIndex < 0 || toIndex >= items.length) return items;

  const updated = [...items];
  const [movedItem] = updated.splice(fromIndex, 1);
  updated.splice(toIndex, 0, movedItem);
  return updated;
};

export const moveUp = (items, index) => reorderArray(items, index, index - 1);
export const moveDown = (items, index) => reorderArray(items, index, index + 1);
