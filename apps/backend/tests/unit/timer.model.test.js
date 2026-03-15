const { describe, it, expect, beforeEach } = require('@jest/globals');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const Timer = require('../../src/models/timer/timer.model');

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const mongoUri = mongoServer.getUri();
  await mongoose.connect(mongoUri);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe('Timer Model', () => {
  beforeEach(async () => {
    await Timer.deleteMany({});
  });

  it('should create a fixed timer with valid data', async () => {
    const timerData = {
      name: 'Flash Sale Timer',
      shopDomain: 'test-shop.myshopify.com',
      type: 'fixed',
      targeting: {
        scope: 'all',
        resourceIds: []
      },
      settings: {
        startDate: new Date(),
        endDate: new Date(Date.now() + 86400000) // tomorrow
      },
      appearance: {
        position: 'top',
        backgroundColor: '#FF0000',
        textColor: '#FFFFFF',
        fontSize: 'medium',
        text: {
          prefix: 'Sale ends in',
          suffix: '!',
          expiredMessage: 'Sale ended'
        },
        urgencyThreshold: 24,
        urgencyColor: '#FFA500',
        showDays: true,
        showHours: true,
        showMinutes: true,
        showSeconds: true
      }
    };

    const timer = await Timer.create(timerData);

    expect(timer.name).toBe('Flash Sale Timer');
    expect(timer.type).toBe('fixed');
    expect(timer.status).toBe('active');
    expect(timer.analytics.impressions).toBe(0);
  });

  it('should create an evergreen timer with duration', async () => {
    const timerData = {
      name: 'Limited Offer',
      shopDomain: 'test-shop.myshopify.com',
      type: 'evergreen',
      targeting: {
        scope: 'products',
        resourceIds: ['prod_123', 'prod_456']
      },
      settings: {
        duration: 3600, // 1 hour in seconds
        resetOnExpiry: true
      },
      appearance: {
        position: 'inline',
        backgroundColor: '#000000',
        textColor: '#FFFFFF',
        fontSize: 'large',
        text: {
          prefix: 'Offer expires in',
          suffix: '',
          expiredMessage: 'Offer expired'
        },
        urgencyThreshold: 1,
        urgencyColor: '#FF0000',
        showDays: false,
        showHours: true,
        showMinutes: true,
        showSeconds: true
      }
    };

    const timer = await Timer.create(timerData);

    expect(timer.type).toBe('evergreen');
    expect(timer.settings.duration).toBe(3600);
    expect(timer.settings.resetOnExpiry).toBe(true);
    expect(timer.targeting.scope).toBe('products');
    expect(timer.targeting.resourceIds).toHaveLength(2);
  });

  it('should validate required fields', async () => {
    const invalidTimer = {
      shopDomain: 'test-shop.myshopify.com'
    };

    await expect(Timer.create(invalidTimer)).rejects.toThrow();
  });

  it('should validate timer type enum', async () => {
    const invalidTimer = {
      name: 'Invalid Timer',
      shopDomain: 'test-shop.myshopify.com',
      type: 'invalid_type',
      targeting: {
        scope: 'all',
        resourceIds: []
      }
    };

    await expect(Timer.create(invalidTimer)).rejects.toThrow();
  });

  it('should update timer status', async () => {
    const timer = await Timer.create({
      name: 'Test Timer',
      shopDomain: 'test-shop.myshopify.com',
      type: 'fixed',
      targeting: {
        scope: 'all',
        resourceIds: []
      },
      settings: {
        endDate: new Date(Date.now() + 86400000)
      },
      appearance: {
        position: 'top',
        backgroundColor: '#000',
        textColor: '#FFF',
        fontSize: 'medium',
        text: {
          prefix: '',
          suffix: '',
          expiredMessage: ''
        },
        urgencyThreshold: 24,
        urgencyColor: '#F00',
        showDays: true,
        showHours: true,
        showMinutes: true,
        showSeconds: true
      }
    });

    timer.status = 'paused';
    await timer.save();

    const updatedTimer = await Timer.findById(timer._id);
    expect(updatedTimer.status).toBe('paused');
  });
});