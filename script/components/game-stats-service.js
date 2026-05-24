import Game from '../models/Game.js';
import Leaderboard from '../models/Leaderboard.js';
import User from '../models/User.js';
import Stats from '../models/Stats.js';

import { BASE_API_URI, DEFAULT_USER_ID } from '../environmental-constants.js';

export function getGameStatsService() {
  let gameStats = [];
  let errorTimeout;

  function getBaseRequestUri(userId) {
    return `${BASE_API_URI}${userId ? userId : DEFAULT_USER_ID }`;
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

  function statsDumpToConsole(statsDto) {
    const formatGame = g =>
      `${g.name} [T${g.tier}] - ${g.genres}: ${g.points.won} / ${g.points.total}`;
    const formatLeaderboard = ldb =>
      `${ldb.genre} - ${ldb.points} - ${ldb.cr}`;

    console.log(
      `user: ${statsDto.user.name}\n` +
      `points: ${statsDto.user.points}\n` +
      `cr: ${statsDto.user.cr}\n` +
      '\n' +
      'CATEGORY - POINTS - CR\n' +
      '---------------------------------\n' +
      statsDto.leaderboards.map(ldb => formatLeaderboard(ldb)).join('\n') +
      '\n\n' +
      'GAME [TIER] - GENRES: POINTS\n' +
      '---------------------------------\n' +
      statsDto.games.map(g => formatGame(g)).join('\n')
    );
  }

  function statsExportToJson(statsDto) {
    const now = new Date();

    const yyyy = String(now.getFullYear());
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');

    const fileName = `${yyyy}-${mm}-${dd}-cedb-dump.json`;
    const blob = new Blob(
      [JSON.stringify(statsDto, null, 2)],
      { type: 'application/json' }
    );
    const url = URL.createObjectURL(blob);

    return {
      url: url,
      fileName: fileName
    };
  }

  return {
    fetchStats: fetchStats,
    statsToConsole: statsDumpToConsole,
    statsToJson: statsExportToJson
  };
};
