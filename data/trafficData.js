const SIGNALS = [
  {
    id: 'sig-101',
    name: 'MG Road Junction',
    lat: 12.9754,
    lng: 77.6057,
    routes: ['Brigade Rd', 'Residency Rd']
  },
  {
    id: 'sig-102',
    name: 'Silk Board Circle',
    lat: 12.9176,
    lng: 77.6238,
    routes: ['HSR Layout', 'BTM Layout']
  },
  {
    id: 'sig-103',
    name: 'Hebbal Flyover',
    lat: 13.0358,
    lng: 77.597,
    routes: ['Airport Rd', 'Outer Ring Rd']
  },
  {
    id: 'sig-104',
    name: 'Majestic Circle',
    lat: 12.9762,
    lng: 77.5713,
    routes: ['KR Market', 'Race Course Rd']
  },
  {
    id: 'sig-105',
    name: 'Indiranagar 100ft Rd',
    lat: 12.9719,
    lng: 77.6412,
    routes: ['Old Airport Rd', 'CMH Rd']
  }
];

const HISTORY_LIMIT = 120;
const history = [];

function getLevelFromDensity(density) {
  if (density < 35) {
    return 'Low';
  }
  if (density < 70) {
    return 'Medium';
  }
  return 'High';
}

function getWaitingTimeMinutes(level) {
  if (level === 'Low') return Math.floor(Math.random() * 3) + 1;
  if (level === 'Medium') return Math.floor(Math.random() * 7) + 4;
  return Math.floor(Math.random() * 10) + 12;
}

function getAlternativeRoutes(signal, level) {
  if (level === 'Low') {
    return [`Continue via ${signal.routes[0]} (clear flow)`];
  }

  if (level === 'Medium') {
    return [`Use ${signal.routes[1]} for slightly faster movement`];
  }

  return [
    `Avoid ${signal.name} via ${signal.routes[0]}`,
    `Prefer bypass route through ${signal.routes[1]}`
  ];
}

function generateSnapshot() {
  const timestamp = new Date().toISOString();

  const signals = SIGNALS.map((signal) => {
    const density = Math.floor(Math.random() * 101);
    const level = getLevelFromDensity(density);
    const waitingTime = getWaitingTimeMinutes(level);

    return {
      ...signal,
      density,
      level,
      waitingTime,
      alternativeRoutes: getAlternativeRoutes(signal, level),
      updatedAt: timestamp
    };
  });

  const avgDensity = Math.round(signals.reduce((sum, item) => sum + item.density, 0) / signals.length);
  history.push({ timestamp, avgDensity });

  if (history.length > HISTORY_LIMIT) {
    history.shift();
  }

  return { timestamp, signals, avgDensity };
}

function getHistory() {
  return history;
}

module.exports = {
  generateSnapshot,
  getHistory
};
