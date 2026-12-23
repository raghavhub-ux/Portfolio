const profile = 'raghavhub-ux';
const api = `https://api.github.com/users/${profile}`;
const featured = new Map([
  ['-reviewpilot-ai', 'ReviewPilot AI'],
  ['Diary', 'MindSpace'],
  ['SubjectManager_01', 'Semester'],
  ['Todo_task', 'Daymark'],
  ['Portfolio', 'Portfolio'],
]);
const status = document.querySelector('#github-status');
const content = document.querySelector('#github-content');
const dateLabel = date => new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(date));

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function render(data, cached = false) {
  const repos = data.repos.filter(repo => !repo.fork && !repo.archived && repo.size > 0);
  const counts = new Map();
  for (const repo of repos) {
    if (repo.language) counts.set(repo.language, (counts.get(repo.language) ?? 0) + 1);
  }
  const metrics = [
    [data.publicRepos, 'Public repositories'],
    [data.events.filter(event => event.type === 'PushEvent').length, 'Recent public push events'],
    [data.events.filter(event => event.type === 'PullRequestEvent').length, 'Recent public pull request events'],
  ];
  const metricNodes = metrics.map(([value, label]) => {
    const metric = element('div', undefined, 'metric');
    metric.append(element('strong', value), element('span', label));
    return metric;
  });
  document.querySelector('#github-metrics').replaceChildren(...metricNodes);
  const repoNodes = repos.filter(repo => featured.has(repo.name)).sort((a, b) => Date.parse(b.updated) - Date.parse(a.updated)).map(repo => {
    const row = element('li');
    const link = element('a', featured.get(repo.name));
    link.href = `https://github.com/${profile}/${encodeURIComponent(repo.name)}`;
    row.append(link, element('span', `Updated ${dateLabel(repo.updated)}`));
    return row;
  });
  document.querySelector('#github-repos').replaceChildren(...repoNodes);
  const languageNodes = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([language, count]) => {
    const row = element('li', language);
    row.append(element('span', `${count} ${count === 1 ? 'repo' : 'repos'}`));
    return row;
  });
  document.querySelector('#github-languages').replaceChildren(...languageNodes);
  status.textContent = `${cached ? 'Live data unavailable. Snapshot from' : 'Retrieved'} ${dateLabel(data.captured)}. Event counts cover the latest ${data.events.length} public events returned by GitHub; languages are primary languages of non-empty, original public repositories.`;
}

async function json(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(7000) });
  if (!response.ok) throw new Error(`Request failed (${response.status})`);
  return response.json();
}

async function loadActivity() {
  try {
    const [user, repos, events] = await Promise.all([
      json(api), json(`${api}/repos?per_page=100&sort=pushed`), json(`${api}/events/public?per_page=100`),
    ]);
    render({
      captured: new Date().toISOString(), publicRepos: user.public_repos,
      repos: repos.map(repo => ({ ...repo, updated: repo.pushed_at })),
      events,
    });
  } catch {
    try {
      render(await json('github-snapshot.json'), true);
    } catch {
      status.textContent = 'GitHub activity is temporarily unavailable. Visit the GitHub profile for the latest public activity.';
      document.querySelector('.github-columns').hidden = true;
    }
  } finally {
    content.setAttribute('aria-busy', 'false');
  }
}

const face = document.querySelector('.face');
const header = document.querySelector('header');
const prefersMotion = matchMedia('(prefers-reduced-motion: no-preference) and (pointer: fine)');
header.addEventListener('pointermove', event => {
  if (!prefersMotion.matches) return;
  const bounds = header.getBoundingClientRect();
  face.style.setProperty('--x', `${((event.clientX - bounds.left) / bounds.width - 0.5) * 17}deg`);
  face.style.setProperty('--y', `${((event.clientY - bounds.top) / bounds.height - 0.5) * -12}deg`);
});
header.addEventListener('pointerleave', () => {
  face.style.removeProperty('--x');
  face.style.removeProperty('--y');
});
loadActivity();
