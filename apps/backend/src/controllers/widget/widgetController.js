import Timer from '../../models/timer/timer.model.js';

export const getTimerForWidget = async (req, res) => {
  try {
    const { timerId, productId } = req.query;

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

    const shouldDisplay = checkTargeting(timer, productId);

    if (!shouldDisplay) {
      return res.status(200).json({
        success: false,
        message: 'Timer not applicable for this product'
      });
    }

    const widgetData = {
      _id: timer._id,
      name: timer.name,
      promotionDescription: timer.promotionDescription,
      status: timer.status,
      settings: timer.settings,
      appearance: timer.appearance,
      urgencyNotification: timer.urgencyNotification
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

export const trackImpression = async (req, res) => {
  try {
    const { timerId } = req.body;

    if (!timerId) {
      return res.status(400).json({
        success: false,
        error: 'Timer ID is required'
      });
    }

    await Timer.findByIdAndUpdate(
      timerId,
      {
        $inc: { impressions: 1 },
        updatedAt: new Date()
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

function checkTargeting(timer, productId) {
  const { targeting } = timer;

  if (!targeting || targeting.scope === 'all') {
    return true;
  }

  if (targeting.scope === 'products' && productId) {
    return targeting.productIds && targeting.productIds.includes(productId);
  }

  return false;
}
