export function timeSince(timestamp) {
  if (!timestamp) return null;
  const uptimeSec = (Date.now() - timestamp) / 1000;
  const seconds = Math.floor(uptimeSec % 60);
  const minutes = Math.floor(uptimeSec / 60 % 60);
  const hours = Math.floor(uptimeSec / 3600);
  return `${hours}h ${minutes}m ${seconds}s`;
}
