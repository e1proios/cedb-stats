import { baseApiUri, defaultUserId } from '../environmental-constants.js';

// TODO: show tiers
// TODO: export JSON
// TODO: fetch / data status indicator
// TODO: show / calculate total CR and CR for all categories
// TODO: talk to lauriys about the CORS situation
// TODO: filter games by tags (probably not reasonably achievable right now)

export function getGameStatsService() {
  let gameStats = [];
  let errorTimeout;

  // testIds
  // tanky: 81227d6a-c059-41c5-b4a7-c9c134170a2c
  // eclipse: ea4a0ee1-071c-4b5c-abca-55d2f6f44903
  // kanra: 10730cd6-fd4b-485d-ba32-6f8feb80fd40
  function getRequestUri(userId) {
    return `${ baseApiUri}${userId ? userId : defaultUserId }/games`;
  }
  
  // data manipulation
  async function fetchGameStats(userId) {
    try {
      const response = await fetch(
        getRequestUri(userId),
        {
          method: 'GET'
        }
      );
      
      if (!response.ok) {
        throw new Error(`Response status: ${response.status}`);
      }

      const result = await response.json();
      return Array.isArray(result) ? remapAndSortFetchedArray(result) : [];
    } catch (error) {
      console.error(error.message);
    }
  }

  function remapAndSortFetchedArray(rawGameStats) {
    return rawGameStats
      .map(e => ({
        name: e.game?.name,
        genre: e.game?.genre?.name,
        points: {
          won: e.points,
          total: e.game?.points
        }
      }))
      .filter(entry => entry.points.won > 0)
      // both won and total points, as well as main category can change over time
      // game's name is the only immutable property
      .sort((a, b) => b.name.toUpperCase() < a.name.toUpperCase());
  }

  function textDumpToConsole(gameStats) {
    const txtDump =
      'NAME (GENRE): POINTS\n' +
      '---------------------------------\n' +
      gameStats
        .map(e => `${e.name} (${e.genre.toLowerCase()}): ${e.points.won} / ${e.points.total}`)
        .join('\n');
      
    console.log(txtDump);
  }
  
  // CR
  /*
  const POINT_WEIGHT_REDUCER = 0.9;

  function catCr(points: PointSet, name: keyof PointSet): number {
    const catCr = points[name]
      .sort((a, b) => b - a)
      .reduce((acc, curr, index) => acc + curr * Math.pow(POINT_WEIGHT_REDUCER, index) , 0);
  
    console.log(`${name} CR: ${catCr}`);
    return catCr;
  }

  function cr(points: PointSet): number {
    const totalCr = Object.keys(points).reduce((acc, curr) => acc + catCr(points, curr as keyof PointSet), 0);
    console.log(`total CR: ${totalCr}`);
    return totalCr;
  }*/

  return {
    fetchStats: fetchGameStats,
    txtToConsole: textDumpToConsole
  };
};
