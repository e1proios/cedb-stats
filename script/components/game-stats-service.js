import Game from '../models/Game.js';
import Leaderboard from '../models/Leaderboard.js';

import { BASE_API_URI, DEFAULT_USER_ID } from '../environmental-constants.js';
import { $, formatGenres } from '../utils.js';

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
        fetch(`${getBaseRequestUri(userId)}`, { method: 'GET'}),
        fetch(`${getBaseRequestUri(userId)}/games`, { method: 'GET'}),
        fetch(`${getBaseRequestUri(userId)}/leaderboards`, { method: 'GET'})
      ]);

      if (responses.some(r => !r.ok)) {
        const errors = responses
          .filter(r => !r.ok)
          .map(r => r.status)
          .join('\n');

        throw new Error(`Responses status: ${errors}`);
      }

      const userResult = await responses[0].json();
      const gamesResult = await responses[1].json();
      const leaderboardsResult = await responses[2].json();

      return {
        games: Array.isArray(gamesResult) ? remapAndSortFetchedArray(gamesResult) : [],
        leaderboards: leaderboardsResult.map(rs => (new Leaderboard(rs))),
        user: {
          name: userResult.displayName,
          avatar: userResult.avatar
        }
      };
    } catch (error) {
      console.error(error.message);
    }
  }

  function remapAndSortFetchedArray(rawGameStats) {
    return rawGameStats
      .map(e => new Game(e))
      .filter(game => game.points.won > 0)
      // both won and total points, as well as main category can change over time
      // game's name is the only immutable property
      .sort((gm1, gm2) => gm1.compare(gm2));
  }

  function statsDumpToConsole(gameStats) {
    const txtDump =
      'NAME (GENRE), TIER: POINTS\n' +
      '---------------------------------\n' +
      gameStats
        .map(g => `${g.name} [T${g.tier}] ${formatGenres(g.genreIds)}: ${g.points.won} / ${g.points.total}`)
        .join('\n');
      
    console.log(txtDump);
  }

  return {
    fetchStats: fetchStats,
    statsToConsole: statsDumpToConsole
  };
};
