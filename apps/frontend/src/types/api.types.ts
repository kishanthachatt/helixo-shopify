export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface AnalyticsOverview {
  totalTimers: number;
  activeTimers: number;
  totalImpressions: number;
  timersByType: {
    fixed: number;
    evergreen: number;
  };
  timersByStatus: {
    active: number;
    scheduled: number;
    expired: number;
    paused: number;
  };
}

export interface TimerAnalyticsData {
  impressions: number;
  lastUpdated: Date | string;
  runtime: number;
  averageImpressionsPerDay: number;
}
