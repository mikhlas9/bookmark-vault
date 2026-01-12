let bookmarks = JSON.parse(localStorage.getItem('bookmarks')) || [];
let currentTags = [];
let sortOrder = 'newest';
let isGrid = false;

document.addEventListener('DOMContentLoaded', () => {
  renderBookmarks();
  populateTagFilter();
  setupTagInput();
  updateViewButton();
  updateStats();
});

/* TAG SYSTEM */
function setupTagInput() {
  const tagInput = document.getElementById('tagInput');
  tagInput.addEventListener('keydown', e => {
    if (e.key === 'Enter' && tagInput.value.trim()) {
      e.preventDefault();
      addTag(tagInput.value.trim());
      tagInput.value = '';
    }
  });
}

function addTag(tag) {
  tag = tag.toLowerCase();
  if (!currentTags.includes(tag)) {
    currentTags.push(tag);
    renderCurrentTags();
  }
}

function removeTag(tag) {
  currentTags = currentTags.filter(t => t !== tag);
  renderCurrentTags();
}

function renderCurrentTags() {
  const container = document.getElementById('tagsContainer');
  container.querySelectorAll('.tag-chip').forEach(e => e.remove());

  currentTags.forEach(tag => {
    const chip = document.createElement('div');
    chip.className = 'tag-chip';
    chip.innerHTML = `${tag} <span onclick="removeTag('${tag}')">×</span>`;
    container.insertBefore(chip, container.querySelector('input'));
  });
}

/* ADD BOOKMARK */
function getHostname(url) {
  try {
    return new URL(url).hostname.replace('www.', '');
  } catch {
    return 'link';
  }
}

function addBookmark() {
  const url = urlInput.value.trim();
  const title = titleInput.value.trim() || getHostname(url);
  const description = descriptionInput.value.trim();

  if (!url.startsWith('http')) return alert('Invalid URL');

  bookmarks.unshift({
    id: Date.now(),
    url,
    title,
    description,
    tags: [...currentTags],
    date: new Date().toISOString()
  });

  localStorage.setItem('bookmarks', JSON.stringify(bookmarks));

  urlInput.value = titleInput.value = descriptionInput.value = '';
  currentTags = [];
  renderCurrentTags();

  renderBookmarks();
  populateTagFilter();
  updateStats();
}

/* RENDER */
function renderBookmarks() {
  const search = searchInput.value.toLowerCase();
  const tag = tagFilter.value;

  let filtered = bookmarks.filter(b =>
    (!search ||
      b.title.toLowerCase().includes(search) ||
      b.url.toLowerCase().includes(search) ||
      b.tags.some(t => t.includes(search))) &&
    (!tag || b.tags.includes(tag))
  );

  if (sortOrder === 'title')
    filtered.sort((a, b) => a.title.localeCompare(b.title));
  if (sortOrder === 'oldest') filtered.reverse();

  bookmarkList.className = isGrid ? 'grid-view' : 'list-view';

  bookmarkList.innerHTML = filtered.length
    ? filtered.map(b => `
      <div class="bookmark-item">
        <div class="favicon">
          <img src="https://www.google.com/s2/favicons?domain=${b.url}&sz=64">
        </div>
        <div class="bookmark-content">
          <h3><a href="${b.url}" target="_blank">${b.title}</a></h3>
          <p>${b.description || ''}</p>
          <div class="bookmark-tags">
            ${b.tags.map(t => `<span class="tag-chip">${t}</span>`).join('')}
          </div>
        </div>
        <div class="actions">
          <button class="action-btn delete-btn" onclick="deleteBookmark(${b.id})" title="Delete bookmark">🗑️</button>
        </div>
      </div>
    `).join('')
    : `<div class="empty">No bookmarks found</div>`;
}

/* UTILITIES */
function deleteBookmark(id) {
  bookmarks = bookmarks.filter(b => b.id !== id);
  localStorage.setItem('bookmarks', JSON.stringify(bookmarks));
  renderBookmarks();
  updateStats();
}

function populateTagFilter() {
  const tags = [...new Set(bookmarks.flatMap(b => b.tags))];
  tagFilter.innerHTML = `<option value="">All Tags</option>` +
    tags.map(t => `<option>${t}</option>`).join('');
}

function setSortOrder(order) {
  sortOrder = order;
  renderBookmarks();
}

/* DARK MODE */
function toggleDarkMode() {
  document.body.classList.toggle('dark');
}

/* GRID / LIST */
function toggleView() {
  isGrid = !isGrid;
  updateViewButton();
  renderBookmarks();
}

function updateViewButton() {
  const btn = document.getElementById('viewBtn');
  if (btn) {
    if (isGrid) {
      btn.textContent = '📋 List View';
      btn.title = 'Switch to list view';
    } else {
      btn.textContent = '🗂️ Grid View';
      btn.title = 'Switch to grid view';
    }
  }
}

function toggleDarkMode() {
  document.body.classList.toggle('dark');

  const btn = document.getElementById('themeBtn');

  if (document.body.classList.contains('dark')) {
    btn.textContent = "☀️ Light Mode";
  } else {
    btn.textContent = "🌙 Dark Mode";
  }
}


/* EXPORT */
function exportBookmarks() {
  const blob = new Blob([JSON.stringify(bookmarks, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'bookmarks.json';
  a.click();
}

/* IMPORT */
function importBookmarks(e) {
  const file = e.target.files[0];
  const reader = new FileReader();
  reader.onload = () => {
    bookmarks = JSON.parse(reader.result);
    localStorage.setItem('bookmarks', JSON.stringify(bookmarks));
    renderBookmarks();
    populateTagFilter();
    updateStats();
  };
  reader.readAsText(file);
}

/* STATS */
function updateStats() {
  const totalEl = document.getElementById('totalBookmarks');
  if (totalEl) {
    const count = bookmarks.length;
    totalEl.textContent = `📚 ${count} ${count === 1 ? 'Bookmark' : 'Bookmarks'}`;
  }
}

/* DOM SHORTCUTS */
const urlInput = document.getElementById('url');
const titleInput = document.getElementById('title');
const descriptionInput = document.getElementById('description');
const searchInput = document.getElementById('search');
const tagFilter = document.getElementById('tagFilter');
const bookmarkList = document.getElementById('bookmarkList');
