import { $, formatGenre, formatGenres } from '../utils.js';
import { getGameStatsService } from './game-stats-service.js'

(function initGameStatsView() {
  const ELEM_LIB = {
    BTN: {
      FETCH: $('fetch-data-btn'),
      FETCH_ID: $('user-id'),
      DUMP: $('txt-dump-btn'),
      DISPLAY: $('txt-render-btn'),
      JSON: $('json-export-btn')
    },
    ERR: {
      OUT: $('error-info')
    },
    OUT: {
      CTGS: $('categories'),
      TXT_OUT: $('txt-output')
    },
    USER: {
      IMG: $('user-avatar'),
      NAME: $('user-name'),
      POINTS: $('points-total'),
      CR: $('cr-total')
    }
  };

  let svc = getGameStatsService();
  let stats = {};
  let errorTimeout;

  async function getStats() {
    resetCategoryStats();
    resetGameStats();
    toggleButtons(false);
    stats = await svc.fetchStats(ELEM_LIB['BTN']['FETCH_ID'].value);
    toggleButtons(true);
    renderUserStats();
  }

  // output methods
  function showError(msg, seconds) {
    if (errorTimeout) {
      clearTimeout(errorTimeout);
    }

    const errorEl = ELEM_LIB['ERR']['OUT'];
    errorEl.style.transform = 'translateY(0)';
    errorEl.innerHTML = `<p>err: ${msg}</p>`;

    errorTimeout = setTimeout(() => {
      errorEl.style.transform = 'translateY(-40px)';
      errorEl.innerHTML = '';
      clearTimeout(errorTimeout);
    }, seconds * 1000);
  }

  function renderUserStats() {
    if (!stats?.user) {
      showError('no user data!', 3);
      return;
    }
    const u = stats.user;

    ELEM_LIB['USER']['NAME'].innerHTML = `${u.name}`;
    ELEM_LIB['USER']['IMG'].src = u.avatar;
    ELEM_LIB['USER']['IMG'].style.visibility = 'visible';
    ELEM_LIB['USER']['POINTS'].innerHTML = u.points;
    ELEM_LIB['USER']['CR'].innerHTML = u.cr.toFixed(1);
  }

  function resetCategoryStats() {
    ELEM_LIB['OUT']['CTGS'].innerHTML = '';
  }
  function renderCategoryStats() {
    if (!stats?.user) {
      showError('no user data!', 3);
      return;
    }

    ELEM_LIB['OUT']['CTGS'].innerHTML = stats.leaderboards
      .map(ldb => {
        return `
          <div class="category-stats">
            <p><strong>${formatGenre(ldb.genreId)}</strong></p>
            <p>pts: <strong>${ldb.points}</strong></p>
            <p>CR: <strong>${ldb.cr.toFixed(1)}</strong></p>
          </div>
        `;
      })
      .join('\n');
  }

  function resetGameStats() {
    ELEM_LIB['OUT']['TXT_OUT'].innerHTML = '';
  }
  function renderGameStats() {
    if (!stats?.games) {
      showError('no data to display!', 3);
      return;
    }

    const getTableRow = (g, idx) => `
      <tr class="game-list-entry">
        <td class="game-nr">
          ${idx + 1}
        </td>
        <td class="game-name">
          ${g.name}
        </td>
        <td class="game-tier">
          <span class="${'tier-' + g.tier}">T${g.tier}</span>
        </td>
        <td class="game-genre">
          ${formatGenres(g.genreIds)}
        </td>
        <td class="game-points" ${!g.isCompleted ? 'style="color: red;"' : ''}>
          ${g.points.won} / ${g.points.total}
        </td>
      </tr>`;

    ELEM_LIB['OUT']['TXT_OUT'].innerHTML = `
      <table class="game-list-table">
        <thead>
          <tr class="game-list-header">
            <th>#</th>
            <th>name</th>
            <th class="header-tier">tier</th>
            <th>genre</th>
            <th class="header-points">points</th>
          </tr>
        </thead>

        <tbody>
          ${stats.games.map(getTableRow).join('')}
        </tbody>
      </table>
    `;    
  }

  function statsToConsole() {
    if (!stats?.games?.length || !stats?.user) {
      showError('no data to dump to console!', 3);
      return;
    }
    svc.statsToConsole(stats.dto());
  }

  function statsToJson() {
    if (!stats?.games?.length || !stats?.user) {
      showError('no data to export!', 3);
      return;
    }
    const json = svc.statsToJson(stats.dto());
    const a = document.createElement('a');

    a.href = json.url;
    a.download = json.fileName;
    a.click();

    URL.revokeObjectURL(json.url);
  }

  // buttons
  function toggleButtons(enabled) {
    Object.entries(ELEM_LIB['BTN']).forEach(([key, val]) => {
      ELEM_LIB['BTN'][key].disabled = !enabled;
    })
  }

  ELEM_LIB['BTN']['FETCH'].addEventListener('click', getStats);
  ELEM_LIB['BTN']['DUMP'].addEventListener('click', statsToConsole);
  ELEM_LIB['BTN']['DISPLAY'].addEventListener('click', () => {
    renderCategoryStats();
    renderGameStats();
  });
  ELEM_LIB['BTN']['JSON'].addEventListener('click', statsToJson);

  Window.CEDB = {
    test: () => 'API loaded successfully'
  };
})();
