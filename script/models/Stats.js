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
 * @property {() => Object} dto
 */
export default class Stats {
  constructor(gamesData, ldbsData, userData) {
    this.games = gamesData;
    this.leaderboards = ldbsData;
    this.user = userData;
  }

  dto() {
    return {
      games: this.games.map(g => g.dto()),
      leaderboards: this.leaderboards.map(ldb => ldb.dto()),
      user: this.user.dto()
    };
  }
}
