// Live GitHub Activity Bar (contributions heatmap + stats + recent push ticker)
const CACHE_KEY = 'gh_activity_cache_v1';
const CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes

export async function initGitHubActivity(containerId, username = 'SikandarHussain6858') {
  const root = document.getElementById(containerId);
  if (!root) return;

  try {
    const data = await loadGitHubData(username);
    renderActivityBar(root, username, data);
  } catch (err) {
    console.warn('GitHub activity unavailable:', err);
    renderFallback(root, username);
  }
}

async function loadGitHubData(username) {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed.username === username && Date.now() - parsed.ts < CACHE_TTL_MS) {
        return parsed.data;
      }
    }
  } catch (_) {
    // Ignore storage access errors
  }

  const [contribRes, eventsRes, userRes] = await Promise.all([
    fetch(`https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=last`),
    fetch(`https://api.github.com/users/${encodeURIComponent(username)}/events/public?per_page=15`),
    fetch(`https://api.github.com/users/${encodeURIComponent(username)}`)
  ]);

  if (!contribRes.ok) {
    throw new Error(`Contributions API returned ${contribRes.status}`);
  }

  const contribJson = await contribRes.json();
  const eventsJson = eventsRes.ok ? await eventsRes.json() : [];
  const userJson = userRes.ok ? await userRes.json() : {};

  const data = {
    totalLastYear: contribJson?.total?.lastYear ?? 0,
    contributions: Array.isArray(contribJson?.contributions) ? contribJson.contributions : [],
    publicRepos: userJson?.public_repos ?? null,
    latestEvent: extractLatestEvent(Array.isArray(eventsJson) ? eventsJson : [])
  };

  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ username, ts: Date.now(), data }));
  } catch (_) {
    // Ignore storage quota errors
  }

  return data;
}

function extractLatestEvent(events) {
  const priorityTypes = ['PushEvent', 'PullRequestEvent', 'CreateEvent', 'IssuesEvent'];
  const match = events.find(e => priorityTypes.includes(e.type)) || events[0];
  if (!match) return null;

  const repoFull = match.repo?.name || '';
  const repoShort = repoFull.includes('/') ? repoFull.split('/')[1] : repoFull;
  const repoUrl = repoFull ? `https://github.com/${repoFull}` : '';

  let action = 'Updated';
  if (match.type === 'PushEvent') {
    const commits = match.payload?.commits?.length;
    action = commits ? `Pushed ${commits} commit${commits > 1 ? 's' : ''} to` : 'Pushed to';
  } else if (match.type === 'CreateEvent') {
    action = `Created ${match.payload?.ref_type || 'branch'} in`;
  } else if (match.type === 'PullRequestEvent') {
    action = `${capitalize(match.payload?.action || 'updated')} PR in`;
  }

  return {
    action,
    repoShort,
    repoUrl,
    when: formatRelativeTime(match.created_at)
  };
}

function renderActivityBar(root, username, data) {
  const { totalLastYear, contributions, publicRepos, latestEvent } = data;

  const last30Sum = contributions
    .slice(-30)
    .reduce((sum, d) => sum + (d.count || 0), 0);

  const activeDays = contributions.filter(d => (d.count || 0) > 0).length;

  // Align start of grid to Sunday so columns represent true Mon-Sun calendar weeks
  let padded = [...contributions];
  if (padded.length > 0) {
    const firstDay = new Date(padded[0].date + 'T00:00:00Z').getUTCDay();
    for (let i = 0; i < firstDay; i++) {
      padded.unshift({ date: '', count: 0, level: 0, empty: true });
    }
  }

  const cellsHtml = padded.map(d => {
    if (d.empty) {
      return '<span class="gh-cell gh-cell-empty" aria-hidden="true"></span>';
    }
    const label = `${d.count} contribution${d.count === 1 ? '' : 's'} on ${d.date}`;
    return `<span class="gh-cell" data-level="${d.level ?? 0}" title="${escapeHtml(label)}" aria-label="${escapeHtml(label)}"></span>`;
  }).join('');

  const reposPill = publicRepos !== null
    ? `<span class="gh-stat-pill"><strong>${publicRepos}</strong> public repos</span>`
    : '';

  const tickerHtml = latestEvent
    ? `<div class="gh-ticker">
         <span class="pulse-dot"></span>
         <span>Latest: ${escapeHtml(latestEvent.action)}
           <a href="${escapeHtml(latestEvent.repoUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(latestEvent.repoShort)}</a>
           · ${escapeHtml(latestEvent.when)}
         </span>
       </div>`
    : `<div class="gh-ticker">
         <span class="pulse-dot"></span>
         <span>Active across ${activeDays} days in the last 12 months</span>
       </div>`;

  root.innerHTML = `
    <div class="gh-top">
      <div class="gh-title-group">
        <a href="https://github.com/${encodeURIComponent(username)}" target="_blank" rel="noopener noreferrer" class="gh-handle">
          <i class="fab fa-github"></i>
          <span>@${escapeHtml(username)}</span>
        </a>
        <span class="gh-subtitle">Live GitHub Activity</span>
      </div>
      <div class="gh-stats">
        <span class="gh-stat-pill"><strong>${totalLastYear}</strong> contributions / yr</span>
        <span class="gh-stat-pill"><strong>${last30Sum}</strong> last 30d</span>
        ${reposPill}
      </div>
    </div>

    <div class="gh-heatmap-scroll" role="region" aria-label="52-week GitHub contribution heatmap">
      <div class="gh-heatmap-grid">
        ${cellsHtml}
      </div>
    </div>

    <div class="gh-bottom">
      ${tickerHtml}
      <div class="gh-legend" aria-hidden="true">
        <span>Less</span>
        <span class="gh-cell" data-level="0"></span>
        <span class="gh-cell" data-level="1"></span>
        <span class="gh-cell" data-level="2"></span>
        <span class="gh-cell" data-level="3"></span>
        <span class="gh-cell" data-level="4"></span>
        <span>More</span>
      </div>
    </div>
  `;
}

function renderFallback(root, username) {
  root.innerHTML = `
    <div class="gh-top">
      <div class="gh-title-group">
        <a href="https://github.com/${encodeURIComponent(username)}" target="_blank" rel="noopener noreferrer" class="gh-handle">
          <i class="fab fa-github"></i>
          <span>@${escapeHtml(username)}</span>
        </a>
        <span class="gh-subtitle">GitHub Activity</span>
      </div>
      <a href="https://github.com/${encodeURIComponent(username)}" target="_blank" rel="noopener noreferrer" class="proj-action-btn">
        <i class="fab fa-github"></i> View Profile &amp; Contributions
      </a>
    </div>
  `;
}

function formatRelativeTime(iso) {
  if (!iso) return 'recently';
  const diffSec = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  const days = Math.floor(diffSec / 86400);
  if (days < 30) return `${days}d ago`;
  return `${Math.floor(days / 30)}mo ago`;
}

function capitalize(s) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : '';
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
