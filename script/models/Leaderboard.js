import { formatGenre } from '../utils.js';

/**
 * @typedef {Object} Leaderboard
 * @property {string} genreId
 * @property {number} cr
 * @property {number} points
 * @property {() => Object} dto
 */
export default class Leaderboard {
  constructor(data) {
    this.genreId = data.genreId;
    this.cr = data.skill;
    this.points = data.points;
  }

  dto() {
    return {
      genre: formatGenre(this.genreId),
      cr: this.cr,
      points: this.points
    };
  }
}
