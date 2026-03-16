document.addEventListener('DOMContentLoaded', function() {
  
  const initializeTimers = () => {
    const containers = document.querySelectorAll('[data-helixo-timer]:not([data-initialized])');

    containers.forEach(container => {
      container.setAttribute('data-initialized', 'true');

      if (window.HelixoTimer && window.HelixoTimer.init) {
        window.HelixoTimer.init();
      }
    });
  };

  initializeTimers();

  const observer = new MutationObserver(initializeTimers);
  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
});
