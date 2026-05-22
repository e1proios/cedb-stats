/**
 * @typedef {Object} Leaderboard
 * @property {string} genreId
 * @property {number} cr
 * @property {number} points
 */
export default class Leaderboard {
  constructor(data) {
    this.genreId = data.genreId;
    this.cr = data.skill;
    this.points = data.points;
  }
}
