import { render } from 'preact';
import TimerWidget from './components/timer/TimerWidget';

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initWidget);
} else {
  initWidget();
}

function initWidget() {
  
  const containers = document.querySelectorAll('[data-helixo-timer]');

  containers.forEach(container => {
    const shopDomain = window.Shopify?.shop || 'helixo-timer-2.myshopify.com';

    const config = {
      timerId: container.dataset.timerId,
      productId: container.dataset.productId,
      collectionId: container.dataset.collectionId,
      shopDomain: shopDomain,
      
      apiUrl: 'https://passed-approx-usa-schools.trycloudflare.com/api'
    };

    render(
      <TimerWidget {...config} />,
      container
    );
  });
}

window.HelixoTimer = {
  init: initWidget,
  render: (container, config) => {
    render(<TimerWidget {...config} />, container);
  }
};
