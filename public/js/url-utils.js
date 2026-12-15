(() => {
  const searchEngines = {
    duckduckgo: 'https://duckduckgo.com/?q=%s',
    google: 'https://www.google.com/search?q=%s',
    bing: 'https://www.bing.com/search?q=%s'
  };

  function parseWebUrl(input) {
    const value = String(input ?? '').trim();
    if (!value) return null;

    try {
      const url = new URL(value);
      if (url.protocol === 'http:' || url.protocol === 'https:') return url.href;
    } catch {}

    try {
      const url = new URL('https://' + value);
      if (url.hostname.includes('.') || url.hostname === 'localhost') return url.href;
    } catch {}

    return null;
  }

  function toUrl(input, engine = 'duckduckgo') {
    const value = String(input ?? '').trim();
    if (!value) return null;
    return parseWebUrl(value) ||
      (searchEngines[engine] || searchEngines.duckduckgo).replace('%s', encodeURIComponent(value));
  }

  globalThis.NexusUrl = { parseWebUrl, toUrl };
})();
