import Game from '../models/Game.js';
import Leaderboard from '../models/Leaderboard.js';
import User from '../models/User.js';
import Stats from '../models/Stats.js';

import { BASE_API_URI, DEFAULT_USER_ID } from '../environmental-constants.js';
import { formatGenre, formatGenres } from '../utils.js';

export function getGameStatsService() {
  let gameStats = [];
  let errorTimeout;

  function getBaseRequestUri(userId) {
    return `${ BASE_API_URI}${userId ? userId : DEFAULT_USER_ID }`;
  }

  // data manipulation
  async function fetchStats(userId) {
    try {
      const responses = await Promise.all([
        fetch(`${getBaseRequestUri(userId)}/games`, { method: 'GET'}),
        fetch(`${getBaseRequestUri(userId)}/leaderboards`, { method: 'GET'}),
        fetch(`${getBaseRequestUri(userId)}`, { method: 'GET'})
      ]);

      if (responses.some(r => !r.ok)) {
        const errors = responses
          .filter(r => !r.ok)
          .map(r => r.status)
          .join('\n');

        throw new Error(`Responses status: ${errors}`);
      }

      const parsedJsons = await Promise.all(responses.map(r => r.json()));
      const allLdbs = parsedJsons[1].map(ldb => (new Leaderboard(ldb)));

      return new Stats(
        remapAndSortFetchedGames(parsedJsons[0]),
        allLdbs.slice(1),
        new User(parsedJsons[2], allLdbs[0])
      );
    } catch (error) {
      console.error(error.message);
    }
  }

  function remapAndSortFetchedGames(rawGameStats) {
    return rawGameStats
      .map(e => new Game(e))
      .filter(game => game.points.won > 0)
      // both won and total points, as well as main category can change over time
      // game's name is the only immutable property
      .sort((gm1, gm2) => gm1.compare(gm2));
  }

  function statsDumpToConsole(stats) {
    const formatGame = g =>
      `${g.name} [T${g.tier}] - ${formatGenres(g.genreIds)}: ${g.points.won} / ${g.points.total}`;
    const formatLeaderboard = ldb =>
      `${formatGenre(ldb.genreId)} - ${ldb.points} - ${ldb.cr}`;

    console.log(
      `user: ${stats.user.name}\n` +
      `points: ${stats.user.points}\n` +
      `cr: ${stats.user.cr}\n` +
      '\n' +
      'CATEGORY - POINTS - CR\n' +
      '---------------------------------\n' +
      stats.leaderboards.map(ldb => formatLeaderboard(ldb)).join('\n') +
      '\n\n' +
      'GAME [TIER] - GENRES: POINTS\n' +
      '---------------------------------\n' +
      stats.games.map(g => formatGame(g)).join('\n')
    );
  }

  return {
    fetchStats: fetchStats,
    statsToConsole: statsDumpToConsole
  };
};
