const movieGrid = document.getElementById('moviesGrid');
const modalOverlay = document.getElementById('modalOverlay');
const modalTitle = document.getElementById('modalTitle');
const movieForm = document.getElementById('movieForm');
const formMessage = document.getElementById('formMessage');
const addMovieBtn = document.getElementById('addMovieBtn');
const closeModalBtn = document.getElementById('closeModalBtn');
const cancelBtn = document.getElementById('cancelBtn');
const toastContainer = document.getElementById('toastContainer');

const statElements = {
  totalMovies: document.getElementById('totalMoviesStat'),
  completed: document.getElementById('completedStat'),
  watching: document.getElementById('watchingStat'),
  plan: document.getElementById('planStat'),
  favorites: document.getElementById('favoritesStat'),
  averageRating: document.getElementById('averageRatingStat')
};

export function renderSkeletons() {
  movieGrid.innerHTML = '';
  const skeletonCount = 6;
  for (let index = 0; index < skeletonCount; index += 1) {
    const skeleton = document.createElement('div');
    skeleton.className = 'rounded-3xl border border-[#502176]/20 bg-white/70 p-3 shadow-xl shadow-[#502176]/15';
    skeleton.innerHTML = `
      <div class="skeleton h-56 rounded-2xl"></div>
      <div class="mt-4 space-y-3">
        <div class="skeleton h-5 w-3/4 rounded"></div>
        <div class="skeleton h-4 w-1/2 rounded"></div>
        <div class="skeleton h-4 w-full rounded"></div>
      </div>
    `;
    movieGrid.appendChild(skeleton);
  }
}

export function renderMovies(movies) {
  movieGrid.innerHTML = '';

  if (!movies.length) {
    const emptyState = document.createElement('div');
    emptyState.className = 'col-span-full rounded-3xl border border-[#502176]/20 bg-white/80 p-10 text-center shadow-xl shadow-[#502176]/15';
    emptyState.innerHTML = `
      <h3 class="text-2xl font-semibold text-[#111111]">No movies yet</h3>
      <p class="mt-2 text-[#4b3b5f]">Start by adding your first movie to build your library.</p>
      <button data-action="open-modal" class="mt-5 rounded-full bg-[#502176] px-4 py-2 font-medium text-white transition hover:bg-[#3f175e]">Add your first movie</button>
    `;
    movieGrid.appendChild(emptyState);
    return;
  }

  const fragment = document.createDocumentFragment();
  movies.forEach((movie) => {
    const card = document.createElement('article');
    card.className = 'animate-fade-in card-hover overflow-hidden rounded-3xl border border-[#502176]/20 bg-white/80 shadow-xl shadow-[#502176]/15';
    card.innerHTML = `
      <div class="relative">
        <img src="${movie.posterUrl || 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=800&q=80'}" alt="${movie.title}" class="h-56 w-full object-cover" />
        <button data-action="toggle-favorite" data-id="${movie.id}" class="absolute right-3 top-3 rounded-full bg-white/90 p-2 text-xl ${movie.favorite ? 'text-[#502176]' : 'text-[#4b3b5f]'} transition hover:scale-110">
          ${movie.favorite ? '♥' : '♡'}
        </button>
      </div>
      <div class="space-y-3 p-5">
        <div class="flex items-start justify-between gap-3">
          <div>
            <h3 class="text-xl font-semibold text-[#111111]">${movie.title}</h3>
            <p class="text-sm text-[#4b3b5f]">${movie.releaseYear} • ${movie.genre}</p>
          </div>
          <div class="rounded-full border border-[#502176]/20 bg-[#F2E6FF] px-3 py-1 text-sm font-semibold text-[#502176]">★ ${Number(movie.rating).toFixed(1)}</div>
        </div>
        <div class="flex flex-wrap gap-2 text-sm text-[#4b3b5f]">
          <span class="rounded-full border border-[#502176]/20 bg-[#F2E6FF] px-3 py-1">${movie.watchStatus}</span>
          <span class="rounded-full border border-[#502176]/20 bg-[#F2E6FF] px-3 py-1">${movie.duration}</span>
        </div>
        <p class="text-sm text-[#4b3b5f]">${movie.description || 'A memorable addition to your watchlist.'}</p>
        <div class="flex items-center justify-between pt-2 text-sm">
          <span class="text-[#4b3b5f]">Director: ${movie.director}</span>
          <div class="flex gap-2">
            <button data-action="edit" data-id="${movie.id}" class="rounded-full border border-[#502176]/20 px-3 py-1 text-[#4b3b5f] transition hover:border-[#502176] hover:text-[#111111]">Edit</button>
            <button data-action="delete" data-id="${movie.id}" class="rounded-full border border-[#502176]/20 px-3 py-1 text-[#502176] transition hover:bg-[#F2E6FF]">Delete</button>
          </div>
        </div>
      </div>
    `;
    fragment.appendChild(card);
  });

  movieGrid.appendChild(fragment);
}

export function renderStats(movies) {
  const total = movies.length;
  const completed = movies.filter((movie) => movie.watchStatus === 'Completed').length;
  const watching = movies.filter((movie) => movie.watchStatus === 'Watching').length;
  const plan = movies.filter((movie) => movie.watchStatus === 'Plan to Watch').length;
  const favorites = movies.filter((movie) => movie.favorite).length;
  const average = total ? (movies.reduce((sum, movie) => sum + Number(movie.rating || 0), 0) / total).toFixed(1) : '0.0';

  statElements.totalMovies.textContent = total;
  statElements.completed.textContent = completed;
  statElements.watching.textContent = watching;
  statElements.plan.textContent = plan;
  statElements.favorites.textContent = favorites;
  statElements.averageRating.textContent = average;
}

export function populateGenreOptions(movies) {
  const genreFilter = document.getElementById('genreFilter');
  const genres = [...new Set(movies.map((movie) => movie.genre).filter(Boolean))].sort();
  const currentValue = genreFilter.value;
  genreFilter.innerHTML = '<option value="All">All genres</option>';
  genres.forEach((genre) => {
    const option = document.createElement('option');
    option.value = genre;
    option.textContent = genre;
    genreFilter.appendChild(option);
  });
  if (genres.includes(currentValue)) {
    genreFilter.value = currentValue;
  }
}

export function showModal(mode = 'add') {
  modalTitle.textContent = mode === 'edit' ? 'Edit movie' : 'Add movie';
  modalOverlay.classList.remove('hidden');
  modalOverlay.classList.add('flex');
}

export function hideModal() {
  modalOverlay.classList.add('hidden');
  modalOverlay.classList.remove('flex');
  clearForm();
  clearFormMessage();
}

export function bindModalEvents(onSubmit, onClose) {
  addMovieBtn.addEventListener('click', () => showModal('add'));
  closeModalBtn.addEventListener('click', onClose);
  cancelBtn.addEventListener('click', onClose);
  modalOverlay.addEventListener('click', (event) => {
    if (event.target === modalOverlay) {
      onClose();
    }
  });
  movieForm.addEventListener('submit', onSubmit);
}

export function setFormValues(movie) {
  document.getElementById('movieId').value = movie.id;
  document.getElementById('posterUrl').value = movie.posterUrl || '';
  document.getElementById('title').value = movie.title || '';
  document.getElementById('releaseYear').value = movie.releaseYear || '';
  document.getElementById('genre').value = movie.genre || '';
  document.getElementById('director').value = movie.director || '';
  document.getElementById('duration').value = movie.duration || '';
  document.getElementById('rating').value = movie.rating || '';
  document.getElementById('description').value = movie.description || '';
  document.getElementById('watchStatus').value = movie.watchStatus || 'Watching';
  document.getElementById('favorite').checked = Boolean(movie.favorite);
}

export function clearForm() {
  movieForm.reset();
  document.getElementById('movieId').value = '';
}

export function clearFormMessage() {
  formMessage.textContent = '';
  formMessage.classList.add('hidden');
}

export function showFormMessage(message) {
  formMessage.textContent = message;
  formMessage.classList.remove('hidden');
}

export function showToast(message, type = 'info') {
  const toast = document.createElement('div');
  const accent = type === 'success' ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300' : type === 'error' ? 'border-red-500/40 bg-red-500/10 text-red-300' : 'border-white/10 bg-black/70 text-gray-200';
  toast.className = `rounded-2xl border px-4 py-3 text-sm shadow-xl shadow-black/40 ${accent}`;
  toast.textContent = message;
  toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 2600);
}

export function bindMovieActions(onAction) {
  movieGrid.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;

    const action = button.dataset.action;
    const id = button.dataset.id;
    if (!action || !id) return;

    onAction(action, id);
  });
}

export function bindFilters(onFilterChange) {
  const searchInput = document.getElementById('searchInput');
  const genreFilter = document.getElementById('genreFilter');
  const ratingFilter = document.getElementById('ratingFilter');
  const statusFilter = document.getElementById('statusFilter');
  const favoriteFilter = document.getElementById('favoriteFilter');
  const sortFilter = document.getElementById('sortFilter');

  [searchInput, genreFilter, ratingFilter, statusFilter, favoriteFilter, sortFilter].forEach((element) => {
    element.addEventListener('input', onFilterChange);
    element.addEventListener('change', onFilterChange);
  });
}
