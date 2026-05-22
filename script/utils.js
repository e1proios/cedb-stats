import { GENRES } from './environmental-constants.js';

export const $ = id => document.getElementById(id);

export function formatGenre(genreId) {
  return GENRES[genreId];
}

export function formatGenres(genreIds) {
  return genreIds
    .map(g => formatGenre(g))
    .sort()
    .join(', ');
}
