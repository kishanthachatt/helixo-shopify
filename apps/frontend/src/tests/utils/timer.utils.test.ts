import { formatTimeRemaining, calculateEndTime, getTimerStatus } from '@utils/timer/timerUtils';

describe('Timer Utils', () => {
  describe('formatTimeRemaining', () => {
    it('formats time with all units', () => {
      const endDate = new Date(Date.now() + 2 * 86400000 + 3 * 3600000 + 30 * 60000 + 45000);
      const result = formatTimeRemaining(endDate);

      expect(result).toContain('2 days');
      expect(result).toContain('3 hours');
      expect(result).toContain('30 minutes');
    });

    it('formats time with hours and minutes only', () => {
      const endDate = new Date(Date.now() + 5 * 3600000 + 15 * 60000);
      const result = formatTimeRemaining(endDate);

      expect(result).toContain('5 hours');
      expect(result).toContain('15 minutes');
      expect(result).not.toContain('days');
    });

    it('returns expired message for past dates', () => {
      const pastDate = new Date(Date.now() - 1000);
      const result = formatTimeRemaining(pastDate);

      expect(result).toBe('Expired');
    });

    it('shows seconds when less than a minute remaining', () => {
      const endDate = new Date(Date.now() + 30000); // 30 seconds
      const result = formatTimeRemaining(endDate);

      expect(result).toContain('30 seconds');
    });
  });

  describe('calculateEndTime', () => {
    it('calculates end time for fixed timer', () => {
      const timer = {
        type: 'fixed',
        settings: {
          endDate: new Date('2024-12-31T23:59:59Z'),
        },
      };

      const result = calculateEndTime(timer);
      expect(result).toEqual(new Date('2024-12-31T23:59:59Z'));
    });

    it('calculates end time for evergreen timer', () => {
      const startDate = new Date();
      const duration = 3600; // 1 hour in seconds

      const timer = {
        type: 'evergreen',
        settings: {
          startDate,
          duration,
        },
      };

      const result = calculateEndTime(timer);
      const expected = new Date(startDate.getTime() + duration * 1000);

      expect(result.getTime()).toBe(expected.getTime());
    });

    it('uses current time if evergreen timer has no start date', () => {
      const duration = 7200; // 2 hours

      const timer = {
        type: 'evergreen',
        settings: {
          duration,
        },
      };

      const before = Date.now();
      const result = calculateEndTime(timer);
      const after = Date.now();

      // Should be approximately current time + duration
      expect(result.getTime()).toBeGreaterThanOrEqual(before + duration * 1000);
      expect(result.getTime()).toBeLessThanOrEqual(after + duration * 1000);
    });
  });

  describe('getTimerStatus', () => {
    it('returns active for future end date', () => {
      const timer = {
        status: 'active',
        type: 'fixed',
        settings: {
          endDate: new Date(Date.now() + 86400000), // tomorrow
        },
      };

      expect(getTimerStatus(timer)).toBe('active');
    });

    it('returns expired for past end date', () => {
      const timer = {
        status: 'active',
        type: 'fixed',
        settings: {
          endDate: new Date(Date.now() - 1000), // past
        },
      };

      expect(getTimerStatus(timer)).toBe('expired');
    });

    it('returns scheduled for future start date', () => {
      const timer = {
        status: 'active',
        type: 'fixed',
        settings: {
          startDate: new Date(Date.now() + 86400000), // tomorrow
          endDate: new Date(Date.now() + 2 * 86400000), // day after
        },
      };

      expect(getTimerStatus(timer)).toBe('scheduled');
    });

    it('returns paused status as-is', () => {
      const timer = {
        status: 'paused',
        type: 'fixed',
        settings: {
          endDate: new Date(Date.now() + 86400000),
        },
      };

      expect(getTimerStatus(timer)).toBe('paused');
    });
  });
});