/**
 * @typedef {Object} GamePoints
 * @property {number} won
 * @property {number} total
 */

/**
 * @typedef {Object} Game
 * @property {string} id
 * @property {string} name
 * @property {string[]} genreIds
 * @property {number} tier
 * @property {GamePoints} points
 * @property {boolean} isCompleted
 * @property {(other: Game) => boolean} compare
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

  static compareByPoints(a, b) {
    return b.points.won - a.points.won;
  }
}
