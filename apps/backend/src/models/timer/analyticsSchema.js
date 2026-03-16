import mongoose from "mongoose";

const timerAnalyticsSchema = new mongoose.Schema({
  timerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Timer',
    required: true,
    index: true
  },
  shopDomain: {
    type: String,
    required: true,
    index: true
  },

  metrics: {
    totalImpressions: { type: Number, default: 0 },
    uniqueVisitors: { type: Number, default: 0 },
    clickThroughs: { type: Number, default: 0 },
    conversions: { type: Number, default: 0 },
    revenue: { type: Number, default: 0 },
    cartAdditions: { type: Number, default: 0 }
  },

  calculated: {
    conversionRate: { type: Number, default: 0 }, 
    avgOrderValue: { type: Number, default: 0 },  
    clickThroughRate: { type: Number, default: 0 } 
  },

  hourlyPerformance: [{
    hour: Number, 
    impressions: Number,
    conversions: Number
  }],

  dailySnapshots: [{
    date: Date,
    impressions: Number,
    conversions: Number,
    revenue: Number
  }],

  recentSessions: [{
    sessionId: String,
    visitorId: String,
    startTime: Date,
    endTime: Date,
    pageViews: Number,
    converted: Boolean,
    orderValue: Number
  }],

  lastUpdated: {
    type: Date,
    default: Date.now
  }
});

timerAnalyticsSchema.methods.updateCalculatedMetrics = function() {
  
  if (this.metrics.totalImpressions > 0) {
    this.calculated.conversionRate =
      (this.metrics.conversions / this.metrics.totalImpressions) * 100;

    this.calculated.clickThroughRate =
      (this.metrics.clickThroughs / this.metrics.totalImpressions) * 100;
  }

  if (this.metrics.conversions > 0) {
    this.calculated.avgOrderValue =
      this.metrics.revenue / this.metrics.conversions;
  }
};

timerAnalyticsSchema.methods.trackImpression = async function(sessionId, visitorId) {
  this.metrics.totalImpressions++;

  const existingSession = this.recentSessions.find(s => s.visitorId === visitorId);
  if (!existingSession) {
    this.metrics.uniqueVisitors++;
  }

  const hour = new Date().getHours();
  const hourlyData = this.hourlyPerformance.find(h => h.hour === hour);
  if (hourlyData) {
    hourlyData.impressions++;
  } else {
    this.hourlyPerformance.push({ hour, impressions: 1, conversions: 0 });
  }

  this.updateCalculatedMetrics();
  this.lastUpdated = new Date();

  return this.save();
};

timerAnalyticsSchema.methods.trackConversion = async function(sessionId, orderValue) {
  this.metrics.conversions++;
  this.metrics.revenue += orderValue;

  const session = this.recentSessions.find(s => s.sessionId === sessionId);
  if (session) {
    session.converted = true;
    session.orderValue = orderValue;
  }

  const hour = new Date().getHours();
  const hourlyData = this.hourlyPerformance.find(h => h.hour === hour);
  if (hourlyData) {
    hourlyData.conversions++;
  }

  const today = new Date().setHours(0, 0, 0, 0);
  let dailySnapshot = this.dailySnapshots.find(
    d => d.date.getTime() === today
  );

  if (dailySnapshot) {
    dailySnapshot.conversions++;
    dailySnapshot.revenue += orderValue;
  } else {
    this.dailySnapshots.push({
      date: new Date(today),
      impressions: this.metrics.totalImpressions,
      conversions: 1,
      revenue: orderValue
    });
  }

  if (this.dailySnapshots.length > 30) {
    this.dailySnapshots = this.dailySnapshots.slice(-30);
  }

  this.updateCalculatedMetrics();
  this.lastUpdated = new Date();

  return this.save();
};

const TimerAnalytics = mongoose.model("TimerAnalytics", timerAnalyticsSchema);

export default TimerAnalytics;
