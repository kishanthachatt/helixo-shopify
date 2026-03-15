export function calculateTimeLeft(timer) {
  if (!timer) return null;

  let targetTime;

  if (timer.type === 'fixed') {
    // Fixed timer: use end date
    targetTime = new Date(timer.settings.endDate).getTime();
  } else {
    // Evergreen timer: calculate based on duration
    const startTime = timer.settings.startDate
      ? new Date(timer.settings.startDate).getTime()
      : Date.now();

    const durationMs = (timer.settings.duration || 0) * 1000;
    targetTime = startTime + durationMs;
  }

  const now = Date.now();
  const difference = targetTime - now;

  if (difference <= 0) {
    return { expired: true, total: 0 };
  }

  const days = Math.floor(difference / (1000 * 60 * 60 * 24));
  const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((difference % (1000 * 60)) / 1000);

  return {
    total: difference,
    days,
    hours,
    minutes,
    seconds,
    expired: false
  };
}

export function formatTimeUnit(value, unit) {
  const plural = value !== 1 ? 's' : '';
  return `${value} ${unit}${plural}`;
}