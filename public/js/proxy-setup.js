(() => {
  async function ensureWorker() {
    if (!navigator.serviceWorker) throw new Error('This browser does not support service workers.');
    if (location.protocol !== 'https:' && !['localhost', '127.0.0.1'].includes(location.hostname)) {
      throw new Error('The proxy requires HTTPS or localhost.');
    }
    if (!window.__uv$config) throw new Error('The proxy is not configured on this server.');

    const registration = await navigator.serviceWorker.register('/uv-sw.js', { scope: window.__uv$config.prefix });
    const worker = registration.active || registration.waiting || registration.installing;
    if (!worker) throw new Error('The proxy service worker did not install.');
    if (worker.state !== 'activated') {
      await new Promise((resolve, reject) => {
        const checkState = () => {
          if (worker.state === 'activated') {
            worker.removeEventListener('statechange', checkState);
            resolve();
          } else if (worker.state === 'redundant') {
            worker.removeEventListener('statechange', checkState);
            reject(new Error('The proxy service worker failed to activate.'));
          }
        };
        worker.addEventListener('statechange', checkState);
        checkState();
      });
    }
  }

  window.NexusProxy = { ensureWorker };
})();
