// Theme extension JavaScript for timer block
document.addEventListener('DOMContentLoaded', function() {
  // Initialize any timer containers that might have been added dynamically
  const initializeTimers = () => {
    const containers = document.querySelectorAll('[data-helixo-timer]:not([data-initialized])');

    containers.forEach(container => {
      container.setAttribute('data-initialized', 'true');

      // If HelixoTimer is already loaded, initialize this container
      if (window.HelixoTimer && window.HelixoTimer.init) {
        window.HelixoTimer.init();
      }
    });
  };

  // Initial load
  initializeTimers();

  // Watch for dynamic content changes (e.g., quick view, AJAX cart)
  const observer = new MutationObserver(initializeTimers);
  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
});