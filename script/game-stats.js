import { $ } from './utils.js';

function initGameStatsApi() {
  // game shape
  /*
  {
    "userId": "8108231f-44bb-49ac-bb5e-f91016ed2c3d",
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
  
  const baseApiUriParts = [
    'https://cedb.me/api/user/',
    '/games'
  ];
  const defaultUserId = '8108231f-44bb-49ac-bb5e-f91016ed2c3d';
  
  let gameStats = [];
  
  function getRequestUri() {
    return `${baseApiUriParts[0]}${defaultUserId}${baseApiUriParts[1]}`;
  }
  
  async function fetchGameStats() {
    toggleFetchButton(false);
    $("fetch-data-btn").classList.remove('success');
    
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

      $("fetch-data-btn").classList.add('success');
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
      .sort((a, b) => b.name < a.name);
  }
  
  function textDumpToConsole() {
    if (!gameStats.length) {
      console.log("nothing to dump");
      return;
    }
    
    const txtDump =
      "NAME (GENRE): POINTS/TOTAL POINTS\n" + 
      "------------------------------------\n" +
      gameStats
        .map(e => `${e.name} (${e.genre}): ${e.points.won}/${e.points.total}`)
        .join("\n");
      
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
    $("fetch-data-btn").disabled = !active;
  }

  $("fetch-data-btn").addEventListener("click", fetchGameStats);   
  $("txt-dump-btn").addEventListener("click", textDumpToConsole); 
  
  return {
    test: () => 'API loaded successfully'
  };  
};

const CEDB = initGameStatsApi();

// TODO: user ID input
// TODO: view in page + paging?
// TODO: export JSON
// TODO: calculate CR 
// TODO: visuals - button grid, some layout...it looks like crap now
// TODO: talk to lauriys about the CORS thing
// TODO: show / calculate CR for all categories
