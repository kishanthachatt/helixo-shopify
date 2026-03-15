const { describe, it, expect, beforeEach, jest } = require('@jest/globals');
const timerController = require('../../src/controllers/timer/timerController');
const Timer = require('../../src/models/timer/timer.model');

// Mock the Timer model
jest.mock('../../src/models/timer/timer.model');

describe('Timer Controller', () => {
  let req, res;

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();

    // Setup request and response objects
    req = {
      body: {},
      params: {},
      query: {}
    };

    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
  });

  describe('getAllTimers', () => {
    it('should return all timers successfully', async () => {
      const mockTimers = [
        { _id: '1', name: 'Timer 1', shopDomain: 'shop1.com' },
        { _id: '2', name: 'Timer 2', shopDomain: 'shop1.com' }
      ];

      Timer.find = jest.fn().mockResolvedValue(mockTimers);

      await timerController.getAllTimers(req, res);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        timers: mockTimers
      });
    });

    it('should handle errors when fetching timers', async () => {
      Timer.find = jest.fn().mockRejectedValue(new Error('Database error'));

      await timerController.getAllTimers(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: 'Failed to fetch timers'
      });
    });
  });

  describe('createTimer', () => {
    it('should create a new timer successfully', async () => {
      const timerData = {
        name: 'New Timer',
        type: 'fixed',
        targeting: { scope: 'all', resourceIds: [] }
      };

      req.body = timerData;

      const savedTimer = { ...timerData, _id: '123', shopDomain: 'shop.com' };
      Timer.prototype.save = jest.fn().mockResolvedValue(savedTimer);
      Timer.mockImplementation(() => savedTimer);

      await timerController.createTimer(req, res);

      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        timer: savedTimer
      });
    });

    it('should handle validation errors', async () => {
      req.body = { name: '' }; // Invalid data

      const error = new Error('Validation failed');
      Timer.prototype.save = jest.fn().mockRejectedValue(error);
      Timer.mockImplementation(() => ({}));

      await timerController.createTimer(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: 'Failed to create timer'
      });
    });
  });

  describe('updateTimer', () => {
    it('should update timer successfully', async () => {
      req.params.id = '123';
      req.body = { name: 'Updated Timer' };

      const updatedTimer = {
        _id: '123',
        name: 'Updated Timer',
        shopDomain: 'shop.com'
      };

      Timer.findByIdAndUpdate = jest.fn().mockResolvedValue(updatedTimer);

      await timerController.updateTimer(req, res);

      expect(Timer.findByIdAndUpdate).toHaveBeenCalledWith(
        '123',
        req.body,
        { new: true, runValidators: true }
      );
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        timer: updatedTimer
      });
    });

    it('should handle timer not found', async () => {
      req.params.id = 'nonexistent';
      req.body = { name: 'Updated' };

      Timer.findByIdAndUpdate = jest.fn().mockResolvedValue(null);

      await timerController.updateTimer(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: 'Timer not found'
      });
    });
  });

  describe('deleteTimer', () => {
    it('should delete timer successfully', async () => {
      req.params.id = '123';

      Timer.findByIdAndDelete = jest.fn().mockResolvedValue({ _id: '123' });

      await timerController.deleteTimer(req, res);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'Timer deleted successfully'
      });
    });

    it('should handle delete error', async () => {
      req.params.id = '123';

      Timer.findByIdAndDelete = jest.fn().mockRejectedValue(new Error('Delete failed'));

      await timerController.deleteTimer(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: 'Failed to delete timer'
      });
    });
  });
});