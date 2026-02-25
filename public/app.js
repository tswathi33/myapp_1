const map = L.map('map').setView([12.9716, 77.5946], 12);
const signalList = document.getElementById('signal-list');
const updatedAt = document.getElementById('updated-at');
const loginForm = document.getElementById('login-form');
const adminReport = document.getElementById('admin-report');

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '&copy; OpenStreetMap contributors'
}).addTo(map);

const markers = new Map();
let chart;

function getLevelClass(level) {
  return level.toLowerCase();
}

function updateMap(signals) {
  signals.forEach((signal) => {
    const popup = `
      <strong>${signal.name}</strong><br/>
      Density: ${signal.density}%<br/>
      Level: ${signal.level}<br/>
      Waiting Time: ${signal.waitingTime} mins
    `;

    if (!markers.has(signal.id)) {
      const marker = L.marker([signal.lat, signal.lng]).addTo(map).bindPopup(popup);
      markers.set(signal.id, marker);
    } else {
      markers.get(signal.id).setPopupContent(popup);
    }
  });
}

function updateSignalCards(signals) {
  signalList.innerHTML = signals
    .map(
      (signal) => `
      <article class="signal-card">
        <h3>${signal.name}</h3>
        <span class="badge ${getLevelClass(signal.level)}">${signal.level}</span>
        <p><strong>Density:</strong> ${signal.density}%</p>
        <p><strong>Estimated wait:</strong> ${signal.waitingTime} minutes</p>
        <p><strong>Alternate routes:</strong> ${signal.alternativeRoutes.join(' | ')}</p>
      </article>
    `
    )
    .join('');
}

async function refreshChart() {
  const response = await fetch('/api/analytics/history');
  const history = await response.json();
  const labels = history.slice(-20).map((entry) => new Date(entry.timestamp).toLocaleTimeString());
  const values = history.slice(-20).map((entry) => entry.avgDensity);

  if (!chart) {
    const ctx = document.getElementById('trafficChart');
    chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Average Traffic Density (%)',
            data: values,
            borderColor: '#2563eb',
            backgroundColor: 'rgba(37,99,235,0.2)',
            fill: true,
            tension: 0.25
          }
        ]
      },
      options: {
        responsive: true,
        scales: {
          y: {
            beginAtZero: true,
            suggestedMax: 100
          }
        }
      }
    });
    return;
  }

  chart.data.labels = labels;
  chart.data.datasets[0].data = values;
  chart.update();
}

async function loadAdminReport(event) {
  event.preventDefault();

  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;

  const loginResponse = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });

  if (!loginResponse.ok) {
    adminReport.textContent = 'Login failed. Please verify admin credentials.';
    return;
  }

  const { token } = await loginResponse.json();
  const reportResponse = await fetch('/api/admin/report', {
    headers: { Authorization: `Bearer ${token}` }
  });

  const report = await reportResponse.json();
  adminReport.textContent = JSON.stringify(report, null, 2);
}

loginForm.addEventListener('submit', loadAdminReport);

const socket = io();
socket.on('traffic:update', async (snapshot) => {
  updatedAt.textContent = `Last updated: ${new Date(snapshot.timestamp).toLocaleString()}`;
  updateMap(snapshot.signals);
  updateSignalCards(snapshot.signals);
  await refreshChart();
});
