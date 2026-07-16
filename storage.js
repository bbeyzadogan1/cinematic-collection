const STORAGE_KEY = 'my-movies-library-v1';

const DEFAULT_MOVIES = [
  {
    id: 'movie-legally-blonde',
    title: 'Legally Blonde',
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/b/be/Legally_Blonde_film_poster.png',
    releaseYear: 2001,
    genre: 'Comedy',
    director: 'Robert Luketic',
    duration: '1h 52m',
    rating: 7.1,
    description: 'A witty and charming comedy about Elle Woods finding her place in law school.',
    watchStatus: 'Completed',
    favorite: true,
    createdAt: Date.now()
  },
  {
    id: 'movie-fight-club',
    title: 'Fight Club',
    posterUrl: 'https://s3.amazonaws.com/nightjarprod/content/uploads/sites/344/2024/08/21164326/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK-scaled.jpg',
    releaseYear: 1999,
    genre: 'Drama',
    director: 'David Fincher',
    duration: '2h 19m',
    rating: 8.8,
    description: 'A bold psychological drama that explores identity and rebellion.',
    watchStatus: 'Watching',
    favorite: false,
    createdAt: Date.now() + 1
  },
  {
    id: 'movie-inside-out',
    title: 'Inside Out',
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/0/0a/Inside_Out_%282015_film%29_poster.jpg',
    releaseYear: 2015,
    genre: 'Animation',
    director: 'Pete Docter',
    duration: '1h 35m',
    rating: 8.2,
    description: 'A heartfelt animated film that explores emotions through a young girl’s perspective.',
    watchStatus: 'Completed',
    favorite: true,
    createdAt: Date.now() + 2
  },
  {
    id: 'movie-me-before-you',
    title: 'Me Before You',
    posterUrl: 'https://m.media-amazon.com/images/I/61IavB+Y3XL._SL1200_.jpg',
    releaseYear: 2016,
    genre: 'Romance',
    director: 'Thea Sharrock',
    duration: '1h 50m',
    rating: 7.8,
    description: 'A heartfelt romance about love, life, and making meaningful choices.',
    watchStatus: 'Plan to Watch',
    favorite: true,
    createdAt: Date.now() + 3
  }
];

export function loadMovies() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      saveMovies(DEFAULT_MOVIES);
      return DEFAULT_MOVIES;
    }
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error('Unable to load movies from storage', error);
    return [];
  }
}

export function saveMovies(movies) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(movies));
}

export function addMovie(movie) {
  const movies = loadMovies();
  movies.unshift(movie);
  saveMovies(movies);
  return movies;
}

export function updateMovie(updatedMovie) {
  const movies = loadMovies();
  const index = movies.findIndex((movie) => movie.id === updatedMovie.id);
  if (index >= 0) {
    movies[index] = updatedMovie;
    saveMovies(movies);
  }
  return movies;
}

export function deleteMovie(id) {
  const movies = loadMovies().filter((movie) => movie.id !== id);
  saveMovies(movies);
  return movies;
}

export function toggleFavorite(id) {
  const movies = loadMovies();
  const index = movies.findIndex((movie) => movie.id === id);
  if (index >= 0) {
    movies[index].favorite = !movies[index].favorite;
    saveMovies(movies);
  }
  return movies;
}
