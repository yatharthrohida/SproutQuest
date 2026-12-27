export function getCompletionStatusMessage(completedCount, totalCount) {
  if (totalCount === 0) return 'Your first seed is waiting to be planted.';
  if (completedCount === 0) return 'Choose one small habit to begin today.';
  if (completedCount === totalCount) return 'All of today’s habits are tended. Let the garden rest.';
  if (completedCount === 1) return 'Your first plant has been watered today.';
  if (completedCount === 2) return 'The grove is beginning to wake.';
  if (completedCount === 3) return 'Your consistency is taking root.';
  return 'You are close to tending every plant today.';
}
