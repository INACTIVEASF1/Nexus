const bookmarkGrid = document.getElementById('bookmarkGrid');
const bookmarkStatus = document.getElementById('bookmarkStatus');
const bookmarkDialog = document.getElementById('bookmarkDialog');
const bookmarkForm = document.getElementById('bookmarkForm');
const bookmarkName = document.getElementById('bookmarkName');
const bookmarkUrl = document.getElementById('bookmarkUrl');
const bookmarkOriginalUrl = document.getElementById('bookmarkOriginalUrl');
let bookmarks = [];

function showBookmarkDialog(bookmark = null) {
  bookmarkForm.reset();
  bookmarkOriginalUrl.value = bookmark ? bookmark.url : '';
  bookmarkName.value = bookmark ? bookmark.name : '';
  bookmarkUrl.value = bookmark ? bookmark.url : '';
  document.getElementById('bookmarkDialogTitle').textContent = bookmark ? 'edit bookmark' : 'add a bookmark';
  bookmarkDialog.showModal();
  bookmarkName.focus();
}

function makeBookmarkCard(bookmark) {
  const card = document.createElement('article');
  card.className = 'panel bookmark-card';
  const heading = document.createElement('div');
  heading.className = 'bookmark-heading';
  const mark = document.createElement('span');
  mark.className = 'bookmark-mark';
  mark.setAttribute('aria-hidden', 'true');
  mark.textContent = bookmark.name.trim().charAt(0).toUpperCase() || 'N';
  const title = document.createElement('h2');
  title.textContent = bookmark.name;
  heading.append(mark, title);

  const address = document.createElement('p');
  address.className = 'bookmark-address';
  address.textContent = new URL(bookmark.url).hostname;

  const actions = document.createElement('div');
  actions.className = 'bookmark-actions';
  const openButton = document.createElement('button');
  openButton.type = 'button';
  openButton.textContent = 'open';
  openButton.addEventListener('click', () => openBookmark(bookmark.url));
  const editButton = document.createElement('button');
  editButton.type = 'button';
  editButton.className = 'ghost';
  editButton.textContent = 'edit';
  editButton.addEventListener('click', () => showBookmarkDialog(bookmark));
  const removeButton = document.createElement('button');
  removeButton.type = 'button';
  removeButton.className = 'ghost bookmark-remove';
  removeButton.textContent = 'remove';
  removeButton.addEventListener('click', () => {
    try {
      NexusBookmarks.remove(bookmark.url);
      loadBookmarks('bookmark removed');
    } catch (error) {
      bookmarkStatus.textContent = error.message;
    }
  });
  actions.append(openButton, editButton, removeButton);
  card.append(heading, address, actions);
  return card;
}

function renderBookmarks() {
  const filter = document.getElementById('bookmarkFilter').value.trim().toLowerCase();
  const matches = bookmarks.filter((bookmark) =>
    `${bookmark.name} ${bookmark.url}`.toLowerCase().includes(filter)
  );
  bookmarkGrid.replaceChildren();
  if (!matches.length) {
    const empty = document.createElement('div');
    empty.className = 'library-empty';
    const message = document.createElement('p');
    message.textContent = bookmarks.length ? 'No bookmarks match that search.' : 'No bookmarks yet. Save a page from the proxy bar or add one here.';
    empty.append(message);
    bookmarkGrid.append(empty);
    return;
  }
  matches.forEach((bookmark) => bookmarkGrid.append(makeBookmarkCard(bookmark)));
}

function loadBookmarks(message = '') {
  try {
    bookmarks = NexusBookmarks.list().sort((a, b) => b.addedAt - a.addedAt);
    bookmarkStatus.textContent = message || `${bookmarks.length} saved bookmark${bookmarks.length === 1 ? '' : 's'}`;
    renderBookmarks();
  } catch (error) {
    bookmarkStatus.textContent = error.message;
    bookmarkGrid.replaceChildren();
  }
}

async function openBookmark(url) {
  try {
    await NexusProxy.ensureWorker();
    window.name = JSON.stringify({
      title: Nexus.get('tabTitle', ''),
      icon: Nexus.get('icon', 'nexus'),
      theme: Nexus.get('theme', 'ember')
    });
    location.href = __uv$config.prefix + __uv$config.encodeUrl(url);
  } catch (error) {
    bookmarkStatus.textContent = error.message;
  }
}

document.getElementById('addBookmark').addEventListener('click', () => showBookmarkDialog());
document.getElementById('closeBookmark').addEventListener('click', () => bookmarkDialog.close());
document.getElementById('cancelBookmark').addEventListener('click', () => bookmarkDialog.close());
document.getElementById('bookmarkFilter').addEventListener('input', renderBookmarks);
bookmarkForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const name = bookmarkName.value.trim();
  const url = bookmarkUrl.value.trim();
  if (!name) {
    bookmarkStatus.textContent = 'Enter a name for the bookmark.';
    bookmarkName.focus();
    return;
  }
  try {
    if (bookmarkOriginalUrl.value) {
      NexusBookmarks.update(bookmarkOriginalUrl.value, url, name);
    } else {
      NexusBookmarks.add(url, name);
    }
    bookmarkDialog.close();
    loadBookmarks('bookmark saved');
  } catch (error) {
    bookmarkStatus.textContent = error.message;
  }
});
loadBookmarks();
