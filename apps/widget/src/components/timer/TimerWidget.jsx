import { h } from 'preact';
import { useState, useEffect } from 'preact/hooks';
import CountdownDisplay from './CountdownDisplay';
import { calculateTimeLeft, formatTimeUnit } from '../../utils/timeUtils';
import '../../styles/timer.css';

export default function TimerWidget({ timerId, productId, collectionId, apiUrl, shopDomain }) {
  const [timer, setTimer] = useState(null);
  const [timeLeft, setTimeLeft] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchTimerConfig();
  }, [timerId]);

  useEffect(() => {
    if (!timer || timer.status !== 'active') return;

    const updateCountdown = () => {
      const remaining = calculateTimeLeft(timer);
      setTimeLeft(remaining);

      if (remaining && remaining.total <= 0) {
        handleTimerExpiry();
      }
    };

    updateCountdown(); 
    const interval = setInterval(updateCountdown, 1000);

    return () => clearInterval(interval);
  }, [timer]);

  const fetchTimerConfig = async () => {
    try {
      setLoading(true);

      const params = new URLSearchParams({
        productId: productId || '',
        collectionId: collectionId || ''
      });

      const response = await fetch(`${apiUrl}/widget/timer-config/${shopDomain}?${params}`);

      if (!response.ok) {
        
        if (response.status === 404) {
          setError('No timer configured');
          return;
        }
        throw new Error('Failed to load timer');
      }

      const data = await response.json();

      if (data) {
        setTimer(data);
        
        if (data.id) {
          trackImpression(data.id);
        }
      } else {
        setError('Timer not found');
      }
    } catch (err) {
      console.error('Timer widget error:', err);
      setError('Failed to load timer');
    } finally {
      setLoading(false);
    }
  };

  const trackImpression = async (timerId) => {
    try {
      await fetch(`${apiUrl}/widget/impression`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ timerId })
      });
    } catch (err) {
      console.error('Failed to track impression:', err);
    }
  };

  const handleTimerExpiry = () => {
    if (timer.type === 'evergreen' && timer.settings.resetOnExpiry) {
      
      fetchTimerConfig();
    } else {
      
      setTimeLeft({ expired: true });
    }
  };

  if (loading) return null;
  if (error || !timer) return null;
  if (timer.status !== 'active') return null;

  return (
    <div
      className={`helixo-timer helixo-timer--${timer.appearance.position}`}
      style={{
        '--timer-bg': timer.appearance.backgroundColor,
        '--timer-text': timer.appearance.textColor,
        '--timer-urgency': timer.appearance.urgencyColor
      }}
    >
      <CountdownDisplay
        timeLeft={timeLeft}
        appearance={timer.appearance}
      />
    </div>
  );
}
