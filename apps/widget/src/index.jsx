import { render } from 'preact';
import TimerWidget from './components/timer/TimerWidget';

// Wait for DOM to load
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initWidget);
} else {
  initWidget();
}

function initWidget() {
  // Find all timer containers on the page
  const containers = document.querySelectorAll('[data-helixo-timer]');

  containers.forEach(container => {
    const config = {
      timerId: container.dataset.timerId,
      productId: container.dataset.productId,
      collectionId: container.dataset.collectionId,
      apiUrl: window.Shopify?.shop
        ? `https://${window.Shopify.shop}/apps/helixo/api`
        : '/apps/helixo/api'
    };

    // Only render if we have a timer ID
    if (config.timerId) {
      render(
        <TimerWidget {...config} />,
        container
      );
    }
  });
}

// Export for manual initialization
window.HelixoTimer = {
  init: initWidget,
  render: (container, config) => {
    render(<TimerWidget {...config} />, container);
  }
};