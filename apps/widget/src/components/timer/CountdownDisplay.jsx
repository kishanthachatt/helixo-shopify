import { h } from 'preact';

export default function CountdownDisplay({ timeLeft, appearance }) {
  if (!timeLeft) return null;

  if (timeLeft.expired) {
    return (
      <div className="helixo-timer__expired">
        <span className="helixo-timer__message">
          {appearance.text.expiredMessage || 'Timer expired'}
        </span>
      </div>
    );
  }

  const isUrgent = timeLeft.total <= (appearance.urgencyThreshold * 3600 * 1000);

  return (
    <div className={`helixo-timer__countdown ${isUrgent ? 'helixo-timer--urgent' : ''}`}>
      {appearance.text.prefix && (
        <span className="helixo-timer__prefix">{appearance.text.prefix}</span>
      )}

      <div className="helixo-timer__units">
        {appearance.showDays && timeLeft.days > 0 && (
          <TimeUnit value={timeLeft.days} label="days" />
        )}
        {appearance.showHours && (
          <TimeUnit value={timeLeft.hours} label="hrs" />
        )}
        {appearance.showMinutes && (
          <TimeUnit value={timeLeft.minutes} label="mins" />
        )}
        {appearance.showSeconds && (
          <TimeUnit value={timeLeft.seconds} label="secs" />
        )}
      </div>

      {appearance.text.suffix && (
        <span className="helixo-timer__suffix">{appearance.text.suffix}</span>
      )}
    </div>
  );
}

function TimeUnit({ value, label }) {
  return (
    <div className="helixo-timer__unit">
      <span className="helixo-timer__value">{String(value).padStart(2, '0')}</span>
      <span className="helixo-timer__label">{label}</span>
    </div>
  );
}
