(() => {
  const gameGrid = document.getElementById('gameGrid');
  const gamesStatus = document.getElementById('gamesStatus');
  const gameCatalog = document.getElementById('gameCatalog');
  const gamePlayer = document.getElementById('gamePlayer');
  const gameFrame = document.getElementById('gameFrame');
  const activeGameTitle = document.getElementById('activeGameTitle');
  const fullscreenButton = document.getElementById('fullscreenGame');
  const playerStatus = document.getElementById('playerStatus');
  let games = [];
  let activeGame = null;
  let previousFocus = null;

  const isSafePath = (value) => {
    if (typeof value !== 'string' || !value || value.startsWith('/') || value.includes('\\') || /[?#:\u0000-\u001f]/.test(value)) {
      return false;
    }
    return value.split('/').every((part) => part && part !== '.' && part !== '..');
  };
  const gameUrl = (file) => `/games/${file.split('/').map(encodeURIComponent).join('/')}`;
  const iconUrl = (icon) => `/games/${icon.split('/').map(encodeURIComponent).join('/')}`;
  const validateGame = (game, index) => {
    if (!game || typeof game !== 'object' || Array.isArray(game)) {
      throw new Error(`Game entry ${index + 1} must be an object.`);
    }
    const name = typeof game.name === 'string' ? game.name.trim() : '';
    const file = game.file;
    const icon = game.icon === undefined || game.icon === '' ? '' : game.icon;
    if (!name || name.length > 80) {
      throw new Error(`Game entry ${index + 1} needs a name from 1 to 80 characters.`);
    }
    if (!isSafePath(file) || !/\.html$/i.test(file)) {
      throw new Error(`Game "${name}" needs an HTML file path inside public/games.`);
    }
    if (icon && (!isSafePath(icon) || !/\.(png|jpe?g|webp|gif)$/i.test(icon))) {
      throw new Error(`Game "${name}" has an invalid icon path.`);
    }
    return { name, file, icon };
  };

  function showEmpty(message) {
    gameGrid.replaceChildren();
    const empty = document.createElement('div');
    empty.className = 'library-empty';
    empty.textContent = message;
    gameGrid.append(empty);
  }

  function renderGames() {
    const query = document.getElementById('gameSearch').value.trim().toLowerCase();
    const filtered = games.filter((game) => game.name.toLowerCase().includes(query));
    gameGrid.replaceChildren();
    if (!filtered.length) {
      gamesStatus.textContent = games.length ? '0 matching games' : '';
      showEmpty(games.length ? 'No games match your search.' : 'No games added yet. Add entries to public/games/games.json.');
      return;
    }
    gamesStatus.textContent = `${filtered.length} game${filtered.length === 1 ? '' : 's'}`;
    filtered.forEach((game) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'game-tile';
      button.setAttribute('aria-label', `Play ${game.name}`);

      const thumbnail = document.createElement('span');
      thumbnail.className = 'game-tile-thumbnail';
      thumbnail.setAttribute('aria-hidden', 'true');
      thumbnail.textContent = game.name.charAt(0).toUpperCase();
      if (game.icon) {
        const image = document.createElement('img');
        image.src = iconUrl(game.icon);
        image.alt = '';
        image.loading = 'lazy';
        image.addEventListener('error', () => image.remove(), { once: true });
        thumbnail.append(image);
      }

      const name = document.createElement('span');
      name.className = 'game-tile-name';
      name.textContent = game.name;
      button.append(thumbnail, name);
      button.addEventListener('click', () => openGame(game, button));
      gameGrid.append(button);
    });
  }

  function openGame(game, button) {
    activeGame = game;
    previousFocus = button;
    activeGameTitle.textContent = game.name;
    gameFrame.title = game.name;
    gameFrame.src = gameUrl(game.file);
    gamesStatus.textContent = '';
    playerStatus.textContent = '';
    gameCatalog.hidden = true;
    gamePlayer.hidden = false;
    document.getElementById('leaveGame').focus();
  }

  async function leaveGame() {
    if (document.fullscreenElement) {
      try {
        await document.exitFullscreen();
      } catch (error) {
        gamesStatus.textContent = `Could not exit fullscreen: ${error.message}`;
      }
    }
    gameFrame.removeAttribute('src');
    gamePlayer.hidden = true;
    gameCatalog.hidden = false;
    activeGame = null;
    if (previousFocus && previousFocus.isConnected) previousFocus.focus();
  }

  document.getElementById('gameSearch').addEventListener('input', renderGames);
  document.getElementById('leaveGame').addEventListener('click', leaveGame);
  document.getElementById('reloadGame').addEventListener('click', () => {
    if (activeGame) gameFrame.src = gameUrl(activeGame.file);
  });
  fullscreenButton.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await gamePlayer.requestFullscreen();
      }
    } catch (error) {
      playerStatus.textContent = `Fullscreen is unavailable: ${error.message}`;
    }
  });
  document.addEventListener('fullscreenchange', () => {
    const fullscreen = document.fullscreenElement === gamePlayer;
    fullscreenButton.textContent = fullscreen ? 'exit fullscreen' : 'fullscreen';
    fullscreenButton.setAttribute('aria-label', fullscreen ? 'Exit fullscreen' : 'Enter fullscreen');
  });

  async function loadGames() {
    try {
      const response = await fetch('/games/games.json', { cache: 'no-store' });
      if (!response.ok) throw new Error(`Could not load the game list (${response.status}).`);
      const manifest = await response.json();
      if (!Array.isArray(manifest)) throw new Error('The game list must be a JSON array.');
      games = manifest.map(validateGame);
      renderGames();
    } catch (error) {
      gamesStatus.textContent = error.message;
      showEmpty('The game list could not be loaded. Check public/games/games.json.');
    }
  }

  loadGames();
})();
