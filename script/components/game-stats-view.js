import { $, formatGenre, formatGenres } from '../utils.js';
import { getGameStatsService } from './game-stats-service.js'

(function initGameStatsView() {
  const ELEM_LIB = {
    BTN: {
      FETCH: $('fetch-data-btn'),
      FETCH_ID: $('user-id'),
      DUMP: $('txt-dump-btn'),
      DISPLAY: $('txt-render-btn'),
      JSON: $('json-export-btn'),
    },
    OUT: {
      ERR_OUT: $('error-info'),
      TXT_OUT: $('txt-output')
    },
    USER: {
      IMG: $('user-avatar'),
      NAME: $('user-name'),
      CTGS: $('categories'),
      POINTS: $('points-total'),
      CR: $('cr-total')
    }
  };
  let svc = getGameStatsService();
  let stats = {};
  let errorTimeout;

  async function getStats() {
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

    const errorEl = ELEM_LIB['OUT']['ERR_OUT'];
    errorEl.style.transform = 'translateY(0)';
    errorEl.innerHTML = `<p>err: ${msg}</p>`;

    errorTimeout = setTimeout(() => {
      errorEl.style.transform = 'translateY(-40px)';
      errorEl.innerHTML = '';
      clearTimeout(errorTimeout);
    }, seconds * 1000);
  }

  function renderUserStats() {
    if (!stats.user) {
      showError('no user data!', 3);
      return;
    }
    const totalLdb = stats.leaderboards[0];

    ELEM_LIB['USER']['NAME'].innerHTML = `${stats.user.name}`;
    ELEM_LIB['USER']['IMG'].src = stats.user.avatar;
    ELEM_LIB['USER']['IMG'].style.visibility = 'visible';
    ELEM_LIB['USER']['POINTS'].innerHTML = totalLdb.points;
    ELEM_LIB['USER']['CR'].innerHTML = totalLdb.cr;
  }

  function renderCategoryStats() {
    if (!stats.user) {
      showError('no user data!', 3);
      return;
    }

    ELEM_LIB['USER']['CTGS'].innerHTML = stats.leaderboards
      .slice(1)
      .map(ldb => {
        return `
          <div class="category-stats">
            <p><strong>${formatGenre(ldb.genreId)}</strong></p>
            <p>points: <strong>${ldb.points}</strong></p>
            <p>CR: <strong>${ldb.cr}</strong></p>
          </div>
        `;
      })
      .join('\n');
  }

  function renderGameStats() {
    if (!stats.games) {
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

  function statsDumpToConsole() {
    if (!stats.games || !stats.games.length) {
      showError('no data to dump to console!', 5);
      return;
    }
    svc.statsToConsole([...stats.games]);
  }

  // buttons
  function toggleButtons(enabled) {
    Object.entries(ELEM_LIB['BTN']).forEach(([key, val]) => {
      ELEM_LIB['BTN'][key].disabled = !enabled;
    })
  }

  ELEM_LIB['BTN']['FETCH'].addEventListener('click', getStats);
  ELEM_LIB['BTN']['DUMP'].addEventListener('click', statsDumpToConsole);
  ELEM_LIB['BTN']['DISPLAY'].addEventListener('click', () => {
    renderCategoryStats();
    renderGameStats();
  });
  ELEM_LIB['BTN']['JSON'].addEventListener('click', () => showError('method not implemented', 5));

  Window.CEDB = {
    test: () => 'API loaded successfully'
  };
})();
