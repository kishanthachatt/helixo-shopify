import Timer from '../../models/timer/timer.model.js';

// Get timer configuration for widget display
export const getTimerForWidget = async (req, res) => {
  try {
    const { timerId, productId, collectionId } = req.query;

    if (!timerId) {
      return res.status(400).json({
        success: false,
        error: 'Timer ID is required'
      });
    }

    const timer = await Timer.findById(timerId);

    if (!timer || timer.status !== 'active') {
      return res.status(404).json({
        success: false,
        error: 'Timer not found or not active'
      });
    }

    // Check if timer should be displayed based on targeting
    const shouldDisplay = checkTargeting(timer, productId, collectionId);

    if (!shouldDisplay) {
      return res.status(200).json({
        success: false,
        message: 'Timer not applicable for this context'
      });
    }

    // Return sanitized timer data for widget
    const widgetData = {
      _id: timer._id,
      type: timer.type,
      status: timer.status,
      settings: timer.settings,
      appearance: timer.appearance
    };

    res.json({
      success: true,
      timer: widgetData
    });
  } catch (error) {
    console.error('Widget timer error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to load timer'
    });
  }
};

// Track timer impression
export const trackImpression = async (req, res) => {
  try {
    const { timerId } = req.body;

    if (!timerId) {
      return res.status(400).json({
        success: false,
        error: 'Timer ID is required'
      });
    }

    // Update impression count
    await Timer.findByIdAndUpdate(
      timerId,
      {
        $inc: { 'analytics.impressions': 1 },
        'analytics.lastUpdated': new Date()
      },
      { new: true }
    );

    res.json({
      success: true,
      message: 'Impression tracked'
    });
  } catch (error) {
    console.error('Track impression error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to track impression'
    });
  }
};

// Helper function to check if timer should be displayed
function checkTargeting(timer, productId, collectionId) {
  const { targeting } = timer;

  // If targeting all products, always show
  if (targeting.scope === 'all') {
    return true;
  }

  // Check product-specific targeting
  if (targeting.scope === 'products' && productId) {
    return targeting.resourceIds.includes(productId);
  }

  // Check collection-specific targeting
  if (targeting.scope === 'collections' && collectionId) {
    return targeting.resourceIds.includes(collectionId);
  }

  return false;
}