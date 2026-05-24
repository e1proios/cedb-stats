import { formatGenres } from '../utils.js';

/**
 * @typedef {Object} GamePoints
 * @property {number} won
 * @property {number} total
 */

/**
 * @typedef {Object} Game
 * @property {string} id
 * @property {string} name
 * @property {number} tier
 * @property {boolean} isCompleted
 * @property {string[]} genreIds
 * @property {GamePoints} points
 * @property {(other: Game) => boolean} compare
 * @property {() => Object} dto
 */
export default class Game {
  constructor(data) {
    const g = data.game;

    this.id = g.id;
    this.name = g.name;
    this.genreIds = g.gameCategories.map(ctg => ctg.genreId)
    this.tier = g.tier;

    this.points = {
      won: data.points,
      total: g.points
    };
  }

  get isCompleted() {
    return this.points.won >= this.points.total;
  }

  compare(other) {
    return other.name.toUpperCase() < this.name.toUpperCase()
  }

  dto() {
    return {
      name: this.name,
      tier: this.tier,
      genres: formatGenres(this.genreIds),
      points: { ...this.points }
    };
  }

  static compareByPoints(a, b) {
    return b.points.won - a.points.won;
  }
}
