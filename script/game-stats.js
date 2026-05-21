import { baseApiUri, defaultUserId } from './environmental-constants.js';
import { $ } from './utils.js';

function initGameStatsApi() {
  // game shape
  /*
  {
    'userId": "8108231f-44bb-49ac-bb5e-f91016ed2c3d",
    "gameId": "c2b6cff7-c82d-42b2-8b22-8636ba431137",
    "points": 15,
    "primaryObjectives": 1,
    "secondaryObjectives": 0,
    "communityObjectives": 0,
    "invalid": false,
    "createdAt": "2024-06-06T13:46:40.000Z",
    "updatedAt": "2026-04-09T00:36:02.000Z",
    "game": {
      "id": "c2b6cff7-c82d-42b2-8b22-8636ba431137",
      "name": "Ato",
      "platform": "steam",
      "platformId": "1096180",
      "background": "https://cdn.akamai.steamstatic.com/steam/apps/1096180/ss_63cf399d4aff61405c6a97c21446a3cbf0000365.1920x1080.jpg?t=1693946117",
      "header": "https://cdn.akamai.steamstatic.com/steam/apps/1096180/header.jpg?t=1693946117",
      "icon": "https://cdn.akamai.steamstatic.com/steamcommunity/public/images/apps/1096180/ac8c2fdfd2475b885112b0d990c584f9f7f0eea2.jpg",
      "medianPlaytime": 0,
      "tier": 2,
      "points": 30,
      "primaryObjectives": 2,
      "secondaryObjectives": 0,
      "information": "",
      "isFinished": true,
      "isUserAddable": false,
      "lastUpdated": null,
      "createdAt": "2023-11-10T05:17:46.000Z",
      "updatedAt": "2026-04-01T18:32:33.000Z",
      "genreId": "4d43349a-43a8-4755-9d52-41ece63ec5b1",
      "genre": {
        "id": "4d43349a-43a8-4755-9d52-41ece63ec5b1",
        "name": "Action",
        "createdAt": "2020-02-01T06:31:10.000Z",
        "updatedAt": "2026-05-19T14:39:58.000Z"
      },
      "gameCategories": [
        {
          "gameId": "c2b6cff7-c82d-42b2-8b22-8636ba431137",
          "genreId": "4d43349a-43a8-4755-9d52-41ece63ec5b1",
          "order": 0,
          "createdAt": "2026-04-01T18:32:33.000Z",
          "updatedAt": "2026-04-01T18:32:33.000Z"
        }
      ]
    }
  }
  */
  
  let gameStats = [];
  let errorTimeout;

  // testIds
  // tanky: 81227d6a-c059-41c5-b4a7-c9c134170a2c
  // eclipse: ea4a0ee1-071c-4b5c-abca-55d2f6f44903
  // kanra: 10730cd6-fd4b-485d-ba32-6f8feb80fd40
  function getRequestUri() {
    const userId = $('user-id').value;
  
    return `${baseApiUri}${userId ? userId : defaultUserId }/games`;
  }
  
  // data manipulation
  async function fetchGameStats() {
    toggleFetchButton(false);
    $('fetch-data-btn').classList.remove('success');
    
    try {
      const response = await fetch(
        getRequestUri(),
        {
          method: 'GET'
        }
      );
      
      if (!response.ok) {
        throw new Error(`Response status: ${response.status}`);
      }

      $('fetch-data-btn').classList.add('success');
      const result = await response.json();
      gameStats = Array.isArray(result) ? remapAndSortFetchedArray(result) : [];
    } catch (error) {
      console.error(error.message);
    } finally {
      toggleFetchButton(true);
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

  // text output methods
  function showTextOutputError(msg, seconds) {
    if (errorTimeout) {
      clearTimeout(errorTimeout);
    }

    const errorEl = $('error-info');
    errorEl.innerHTML = msg;

    errorTimeout = setTimeout(() => {
      errorEl.innerHTML = '';
      clearTimeout(errorTimeout);
    }, seconds * 1000);
  }

  function textDisplayOnPage() {
    if (!gameStats.length) {
      showTextOutputError('err: no data to display!', 5);
      return;
    }
    
    const txtOutEl = $('txt-output');
    const getTableRow = (e, idx) => `
      <tr class="game-list-entry">
        <td class="game-nr">${idx + 1}</td>
        <td class="game-name">${e.name}</td>
        <td class="game-genre">${e.genre.toLowerCase()}</td>
        <td class="game-points">${e.points.won} / ${e.points.total}</td>
      </tr>`;
           
    txtOutEl.innerHTML = `
      <table class="game-list-table">
        <thead>
          <tr class="game-list-header">
            <th>#</th>
            <th>name</th>
            <th>genre</th>
            <th class="header-points">points</th>
          </tr>
        </thead>

        <tbody>
          ${gameStats.map(getTableRow).join('')}
        </tbody>
      </table>
    `;    
  }
  
  function textDumpToConsole() {
    if (!gameStats.length) {
      showTextOutputError('err: no data to dump to console!', 5);
      return;
    }
    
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
  
  // buttons
  function toggleFetchButton(active) {
    $('fetch-data-btn').disabled = !active;
  }

  $('fetch-data-btn').addEventListener('click', fetchGameStats);   
  $('txt-dump-btn').addEventListener('click', textDumpToConsole);
  $('txt-render-btn').addEventListener('click', textDisplayOnPage); 
  
  return {
    test: () => 'API loaded successfully'
  };  
};

const CEDB = initGameStatsApi();

// TODO: export JSON
// TODO: talk to lauriys about the CORS thing
// TODO: show / calculate total CR and CR for all categories
// TODO: filter games by tags (probably not reasonably achievable right now)
