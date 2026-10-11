export const nowIST = (): number => {
  const d = new Date();
  return (
    (d.getUTCHours() * 3600 +
      d.getUTCMinutes() * 60 +
      d.getUTCSeconds() +
      d.getUTCMilliseconds() / 1000 +
      19800) %
    86400
  );
};

export const formatHHMM = (t: number): string => {
  t = ((t % 86400) + 86400) % 86400;
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
};

export const formatHHMMSS = (t: number): string => {
  t = ((t % 86400) + 86400) % 86400;
  const s = Math.floor(t % 60);
  return formatHHMM(t) + ':' + String(s).padStart(2, '0');
};

export const getTimeOfDayFactor = (hours: number): number => {
  if (hours < 5) return 0;
  if (hours < 7) return 0.45;
  if (hours < 8) return 0.95;
  if (hours < 10.5) return 1.85; // Morning peak
  if (hours < 16.5) return 1.0;  // Afternoon steady
  if (hours < 20) return 1.75;   // Evening rush peak
  if (hours < 22) return 0.8;
  if (hours < 23) return 0.4;
  return 0;                      // Closed
};

export const getHeadwayMinutes = (hours: number): number => {
  if (hours < 8) return 10;
  if (hours < 11) return 6;
  if (hours < 17) return 8;
  if (hours < 20) return 6;
  if (hours < 22) return 9;
  return 14;
};
