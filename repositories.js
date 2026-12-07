// Keep the rendered directory available while refreshing GitHub's public list.
async function refreshRepositories() {
  const repositories = [];
  let page = 1;
  while (true) {
    const url = new URL('https://api.github.com/users/rokysingha/repos');
    url.search = new URLSearchParams({type: 'owner', per_page: '100', page: String(page)});
    const response = await fetch(url, {credentials: 'omit'});
    if (!response.ok) return;
    const batch = await response.json();
    repositories.push(...batch);
    if (batch.length < 100) break;
    page++;
  }

  const entries = new Map(repositories.map(repo => [repo.id, repo]));
  const sorted = [...entries.values()].sort((a, b) =>
    Number(a.fork) - Number(b.fork) || a.name.localeCompare(b.name, 'en')
  );
  const cards = sorted.map(repo => {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = 'https://github.com/rokysingha/' + encodeURIComponent(repo.name);
    link.textContent = repo.name;
    const details = document.createElement('small');
    details.textContent = [repo.language, repo.fork ? 'Fork' : 'Repository'].filter(Boolean).join(' · ');
    item.append(link, details);
    return item;
  });
  document.getElementById('repo-list').replaceChildren(...cards);
  document.getElementById('repo-count').textContent =
    sorted.length + (sorted.length === 1 ? ' public repository' : ' public repositories');
}

refreshRepositories().catch(() => {
  // Offline visitors can still browse the links included in the HTML.
});
