import {
  addMovie,
  deleteMovie,
  loadMovies,
  saveMovies,
  toggleFavorite,
  updateMovie
} from './storage.js';

import {
  bindFilters,
  bindModalEvents,
  bindMovieActions,
  clearForm,
  clearFormMessage,
  hideModal,
  populateGenreOptions,
  renderMovies,
  renderSkeletons,
  renderStats,
  setFormValues,
  showFormMessage,
  showModal,
  showToast
} from './ui.js';

let movies = [];
let currentFilters = {
  search: '',
  genre: 'All',
  rating: '0',
  status: 'All',
  favoritesOnly: false,
  sort: 'recentlyAdded'
};
let editingId = null;

function getFilteredMovies() {
  const filtered = movies.filter((movie) => {
    const matchesSearch = movie.title.toLowerCase().includes(currentFilters.search.toLowerCase());
    const matchesGenre = currentFilters.genre === 'All' || movie.genre === currentFilters.genre;
    const matchesRating = Number(movie.rating || 0) >= Number(currentFilters.rating);
    const matchesStatus = currentFilters.status === 'All' || movie.watchStatus === currentFilters.status;
    const matchesFavorites = !currentFilters.favoritesOnly || movie.favorite;
    return matchesSearch && matchesGenre && matchesRating && matchesStatus && matchesFavorites;
  });

  return filtered.sort((left, right) => {
    switch (currentFilters.sort) {
      case 'titleAsc':
        return left.title.localeCompare(right.title);
      case 'titleDesc':
        return right.title.localeCompare(left.title);
      case 'ratingDesc':
        return Number(right.rating || 0) - Number(left.rating || 0);
      case 'yearDesc':
        return Number(right.releaseYear || 0) - Number(left.releaseYear || 0);
      case 'recentlyAdded':
      default:
        return Number(right.createdAt || 0) - Number(left.createdAt || 0);
    }
  });
}

function renderApp() {
  renderStats(movies);
  populateGenreOptions(movies);
  renderMovies(getFilteredMovies());
}

function openAddModal() {
  editingId = null;
  clearForm();
  clearFormMessage();
  showModal('add');
}

function openEditModal(id) {
  const movie = movies.find((entry) => entry.id === id);
  if (!movie) return;
  editingId = id;
  clearFormMessage();
  setFormValues(movie);
  showModal('edit');
}

function createMovieFromForm() {
  const formData = {
    id: crypto.randomUUID(),
    title: document.getElementById('title').value.trim(),
    posterUrl: document.getElementById('posterUrl').value.trim(),
    releaseYear: Number(document.getElementById('releaseYear').value),
    genre: document.getElementById('genre').value.trim(),
    director: document.getElementById('director').value.trim(),
    duration: document.getElementById('duration').value.trim(),
    rating: Number(document.getElementById('rating').value),
    description: document.getElementById('description').value.trim(),
    watchStatus: document.getElementById('watchStatus').value,
    favorite: document.getElementById('favorite').checked,
    createdAt: Date.now()
  };

  return formData;
}

function validateMovie(movie) {
  const requiredFields = [movie.title, movie.genre, movie.director, movie.duration, movie.description, movie.posterUrl];
  if (requiredFields.some((value) => !String(value).trim())) {
    return 'Please fill in all required fields.';
  }
  if (!movie.releaseYear || Number.isNaN(movie.releaseYear)) {
    return 'Please enter a valid release year.';
  }
  if (movie.rating < 0 || movie.rating > 10) {
    return 'Rating must be between 0 and 10.';
  }
  return null;
}

function handleSubmit(event) {
  event.preventDefault();
  clearFormMessage();

  const movie = createMovieFromForm();
  const error = validateMovie(movie);
  if (error) {
    showFormMessage(error);
    return;
  }

  if (editingId) {
    const updatedMovie = { ...movie, id: editingId, createdAt: movies.find((entry) => entry.id === editingId)?.createdAt || Date.now() };
    updateMovie(updatedMovie);
    movies = loadMovies();
    renderApp();
    hideModal();
    showToast('Movie updated successfully.', 'success');
  } else {
    addMovie(movie);
    movies = loadMovies();
    renderApp();
    hideModal();
    showToast('Movie added to your library.', 'success');
  }
}

function handleMovieAction(action, id) {
  if (action === 'toggle-favorite') {
    toggleFavorite(id);
    movies = loadMovies();
    renderApp();
    showToast('Favorite status updated.', 'success');
    return;
  }

  if (action === 'open-modal') {
    openAddModal();
    return;
  }

  if (action === 'edit') {
    openEditModal(id);
    return;
  }

  if (action === 'delete') {
    const movie = movies.find((entry) => entry.id === id);
    if (!movie) return;
    const shouldDelete = window.confirm(`Delete ${movie.title}?`);
    if (!shouldDelete) return;
    deleteMovie(id);
    movies = loadMovies();
    renderApp();
    showToast('Movie deleted.', 'success');
  }
}

function handleFilterChange() {
  const searchInput = document.getElementById('searchInput');
  const genreFilter = document.getElementById('genreFilter');
  const ratingFilter = document.getElementById('ratingFilter');
  const statusFilter = document.getElementById('statusFilter');
  const favoriteFilter = document.getElementById('favoriteFilter');
  const sortFilter = document.getElementById('sortFilter');

  currentFilters = {
    search: searchInput.value,
    genre: genreFilter.value,
    rating: ratingFilter.value,
    status: statusFilter.value,
    favoritesOnly: favoriteFilter.checked,
    sort: sortFilter.value
  };

  renderMovies(getFilteredMovies());
}

function attachKeyboardShortcuts() {
  window.addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'n') {
      event.preventDefault();
      openAddModal();
    }
    if (event.key === 'Escape') {
      hideModal();
    }
    if (event.key === '/' && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
      event.preventDefault();
      document.getElementById('searchInput').focus();
    }
  });
}

export function initApp() {
  movies = loadMovies();
  renderSkeletons();
  renderApp();
  bindModalEvents(handleSubmit, () => {
    hideModal();
  });
  bindMovieActions(handleMovieAction);
  bindFilters(handleFilterChange);
  attachKeyboardShortcuts();

  setTimeout(() => {
    if (!movies.length) {
      renderMovies([]);
      renderStats([]);
      return;
    }
    renderApp();
  }, 650);
}
