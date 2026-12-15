(() => {
  const key = 'nexus.bookmarks';
  const getStorage = () => {
    try {
      const storage = window.__uv?.client?.storage;
      if (storage) {
        if (!storage.localStorage || !storage.getItem || !storage.setItem || !storage.removeItem) {
          throw new Error('Shared bookmark storage is unavailable in this proxy page.');
        }
        return {
          getItem: (name) => storage.getItem.call(storage.localStorage, name),
          setItem: (name, value) => storage.setItem.call(storage.localStorage, name, value),
          removeItem: (name) => storage.removeItem.call(storage.localStorage, name)
        };
      }
      return localStorage;
    } catch (error) {
      throw new Error(`Bookmarks are unavailable: ${error.message}`);
    }
  };
  const normalizeUrl = (value) => {
    let url;
    try {
      url = new URL(value);
    } catch {
      throw new Error('Enter a valid website address.');
    }
    if (!['http:', 'https:'].includes(url.protocol)) {
      throw new Error('Bookmarks only support http and https addresses.');
    }
    return url.href;
  };
  const normalizeItem = (item) => {
    if (!item || typeof item !== 'object') return null;
    try {
      const url = normalizeUrl(item.url);
      const name = typeof item.name === 'string' ? item.name.trim().slice(0, 80) : '';
      return {
        url,
        name: name || new URL(url).hostname,
        addedAt: Number.isFinite(item.addedAt) ? item.addedAt : Date.now()
      };
    } catch {
      return null;
    }
  };
  const list = () => {
    let raw;
    try {
      raw = getStorage().getItem(key);
    } catch (error) {
      throw new Error(`Could not read bookmarks: ${error.message}`);
    }
    if (!raw) return [];
    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch {
      throw new Error('Bookmarks could not be read because the saved data is invalid.');
    }
    if (!Array.isArray(parsed)) {
      throw new Error('Bookmarks could not be read because the saved data is invalid.');
    }
    return parsed.map(normalizeItem).filter(Boolean);
  };
  const save = (items) => {
    const normalized = items.map(normalizeItem).filter(Boolean);
    try {
      getStorage().setItem(key, JSON.stringify(normalized));
    } catch (error) {
      throw new Error(`Could not save bookmarks: ${error.message}`);
    }
    return normalized;
  };
  const add = (value, name) => {
    const url = normalizeUrl(value);
    const items = list();
    const existing = items.find((item) => item.url === url);
    const item = {
      url,
      name: typeof name === 'string' && name.trim() ? name.trim().slice(0, 80) : new URL(url).hostname,
      addedAt: existing ? existing.addedAt : Date.now()
    };
    return save(existing ? items.map((saved) => saved.url === url ? item : saved) : [item, ...items]);
  };
  const update = (originalValue, value, name) => {
    const originalUrl = normalizeUrl(originalValue);
    const url = normalizeUrl(value);
    const items = list();
    const original = items.find((item) => item.url === originalUrl);
    if (!original) throw new Error('That bookmark no longer exists.');
    const matching = items.find((item) => item.url === url);
    const updated = {
      url,
      name: typeof name === 'string' && name.trim() ? name.trim().slice(0, 80) : new URL(url).hostname,
      addedAt: matching ? matching.addedAt : original.addedAt
    };
    return save([updated, ...items.filter((item) => item.url !== originalUrl && item.url !== url)]);
  };
  const remove = (value) => {
    const url = normalizeUrl(value);
    return save(list().filter((item) => item.url !== url));
  };

  window.NexusBookmarks = Object.freeze({ list, add, update, remove });
})();
