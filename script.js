async function analyze() {
  const username = document.getElementById('username').value.trim();
  if (!username) return;

  const [userRes, reposRes] = await Promise.all([
    fetch(`https://api.github.com/users/${username}`),
    fetch(`https://api.github.com/users/${username}/repos?per_page=100`)
  ]);
  if (!userRes.ok) { alert('User not found'); return; }

  const user = await userRes.json();
  const repos = await reposRes.json();

  const languages = {};
  repos.forEach(r => {
    if (r.language) languages[r.language] = (languages[r.language] || 0) + 1;
  });

  renderProfile(user, repos);
  renderChart(languages);
  document.getElementById('result').classList.remove('hidden');
}

function renderProfile(user, repos) {
  const totalStars = repos.reduce((s, r) => s + r.stargazers_count, 0);
  document.getElementById('profile').innerHTML = `
    <img src="${user.avatar_url}" alt="avatar" />
    <div>
      <h2>${user.name || user.login}</h2>
      <p>${user.bio || ''}</p>
      <p>Repos: ${user.public_repos} · Followers: ${user.followers} · Stars: ${totalStars}</p>
    </div>
  `;
}

let chart;
function renderChart(languages) {
  const ctx = document.getElementById('langChart');
  if (chart) chart.destroy();
  chart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: Object.keys(languages),
      datasets: [{ data: Object.values(languages) }]
    }
  });
}
