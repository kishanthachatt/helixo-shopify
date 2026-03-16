export type TimerType = "fixed" | "evergreen";
export type TimerStatus = "active" | "scheduled" | "expired" | "paused";
export type TargetingScope = "all" | "products" | "collections";
export type FontSize = "small" | "medium" | "large";
export type Position = "top" | "bottom" | "inline";

export interface TimerSettings {
  startDate?: Date;
  endDate?: Date;
  duration?: number;
  resetOnExpiry?: boolean;
}

export interface TimerTargeting {
  scope: TargetingScope;
  resourceIds: string[];
}

export interface TimerAppearance {
  position: Position;
  backgroundColor: string;
  textColor: string;
  fontSize: FontSize;
  text: {
    prefix: string;
    suffix: string;
    expiredMessage: string;
  };
  urgencyThreshold: number;
  urgencyColor: string;
  showDays: boolean;
  showHours: boolean;
  showMinutes: boolean;
  showSeconds: boolean;
}

export interface TimerAnalytics {
  impressions: number;
  lastUpdated: Date;
}

export interface Timer {
  _id: string;
  name: string;
  shopDomain: string;
  type: TimerType;
  status: TimerStatus;
  targeting: TimerTargeting;
  settings: TimerSettings;
  appearance: TimerAppearance;
  analytics?: TimerAnalytics;
  createdAt: Date;
  updatedAt: Date;
}

export interface TimerFormData {
  name: string;
  type: TimerType;
  targeting: TimerTargeting;
  settings: TimerSettings;
  appearance: TimerAppearance;
}
