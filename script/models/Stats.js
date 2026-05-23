/**
 * @typedef {import('./Game.js').Game} Game
 * @typedef {import('./Leaderboard.js').Leaderboard} Leaderboard
 * @typedef {import('./User.js').User} User
 */

/**
 * @typedef {Object} Stats
 * @property {Game[]} games
 * @property {Leaderboard[]} leaderboards
 * @property {User} user
 */
export default class Stats {
  constructor(gamesData, ldbsData, userData) {
    this.games = [...gamesData];
    this.leaderboards = [...ldbsData];
    this.user = {...userData};
  }
}
