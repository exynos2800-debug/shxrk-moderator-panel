// Initialize Telegram WebApp
const tg = window.Telegram.WebApp;

// App state
let currentTab = 'violations';
let violations = [];
let stats = {};
let history = {};
let autoRefreshInterval = null;

// API endpoint (configure this to your bot's API)
const API_BASE_URL = '/api';

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
  tg.ready();
  tg.expand();

  // Set theme
  document.body.style.backgroundColor = tg.themeParams.bg_color || '#1a1a2e';

  // Initialize navigation
  initNavigation();

  // Load initial data
  loadViolations();
  loadStats();

  // Setup auto-refresh
  setupAutoRefresh();

  // Setup event listeners
  setupEventListeners();
});

function initNavigation() {
  const navBtns = document.querySelectorAll('.nav-btn');
  const tabs = document.querySelectorAll('.tab');

  navBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const tabName = btn.dataset.tab;

      // Update nav buttons
      navBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      // Update tabs
      tabs.forEach(t => t.classList.remove('active'));
      document.getElementById(`${tabName}-tab`).classList.add('active');

      currentTab = tabName;

      // Load data for the tab
      if (tabName === 'violations') loadViolations();
      if (tabName === 'stats') loadStats();
      if (tabName === 'history') loadHistory();
    });
  });
}

function setupEventListeners() {
  // Refresh violations
  document.getElementById('refreshViolations').addEventListener('click', loadViolations);

  // Stats period change
  document.getElementById('statsPeriod').addEventListener('change', (e) => {
    loadStats(parseInt(e.target.value));
  });

  // Player search
  document.getElementById('playerSearch').addEventListener('input', debounce((e) => {
    loadHistory(e.target.value);
  }, 300));

  // Modal close
  document.getElementById('closeModal').addEventListener('click', closeModal);

  // Modal actions
  document.getElementById('punishBtn').addEventListener('click', handlePunish);
  document.getElementById('skipBtn').addEventListener('click', handleSkip);

  // Settings
  document.getElementById('clearCache').addEventListener('click', clearCache);
  document.getElementById('logout').addEventListener('click', handleLogout);

  // Haptic feedback
  document.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', () => {
      if (tg.HapticFeedback) {
        tg.HapticFeedback.impactOccurred('light');
      }
    });
  });
}

function setupAutoRefresh() {
  const autoRefreshEnabled = localStorage.getItem('autoRefresh') !== 'false';

  if (autoRefreshEnabled) {
    autoRefreshInterval = setInterval(() => {
      if (currentTab === 'violations') loadViolations();
    }, 30000);
  }
}

async function loadViolations() {
  const container = document.getElementById('violationsList');
  container.innerHTML = '<div class="loading">Загрузка...</div>';

  try {
    // Simulate API call - replace with actual API
    // const response = await fetch(`${API_BASE_URL}/violations`);
    // violations = await response.json();

    // Mock data for demo
    violations = [
      {
        id: '1',
        player: 'test01',
        rule: '2.1',
        ruleName: 'Оскорбления',
        message: 'Ты дурак',
        confidence: 95,
        timestamp: new Date().toISOString()
      },
      {
        id: '2',
        player: 'player2',
        rule: '2.7',
        ruleName: 'Флуд/спам/капс',
        message: 'АААААААААААА',
        confidence: 88,
        timestamp: new Date(Date.now() - 300000).toISOString()
      }
    ];

    renderViolations();
  } catch (error) {
    container.innerHTML = '<div class="empty">Ошибка загрузки</div>';
    console.error('Error loading violations:', error);
  }
}

function renderViolations() {
  const container = document.getElementById('violationsList');

  if (violations.length === 0) {
    container.innerHTML = '<div class="empty">Нет нарушений</div>';
    return;
  }

  container.innerHTML = violations.map(v => {
    const confidenceClass = v.confidence >= 80 ? 'high' : v.confidence >= 50 ? 'medium' : 'low';
    const cardClass = v.confidence >= 80 ? 'high' : v.confidence >= 50 ? 'medium' : 'low';
    const time = new Date(v.timestamp).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });

    return `
      <div class="violation-card ${cardClass}" data-id="${v.id}">
        <div class="violation-header">
          <span class="violation-player">${v.player}</span>
          <span class="violation-time">${time}</span>
        </div>
        <div class="violation-rule">${v.rule} — ${v.ruleName}</div>
        <div class="violation-message">${v.message}</div>
        <div class="violation-confidence ${confidenceClass}">${v.confidence}%</div>
      </div>
    `;
  }).join('');

  // Add click handlers
  container.querySelectorAll('.violation-card').forEach(card => {
    card.addEventListener('click', () => {
      const id = card.dataset.id;
      const violation = violations.find(v => v.id === id);
      showViolationModal(violation);
    });
  });
}

async function loadStats(days = 30) {
  const container = document.getElementById('statsContent');
  container.innerHTML = '<div class="loading">Загрузка...</div>';

  try {
    // Simulate API call
    // const response = await fetch(`${API_BASE_URL}/stats?days=${days}`);
    // stats = await response.json();

    // Mock data
    stats = {
      totalViolations: 156,
      topViolators: [
        { player: 'test01', count: 23 },
        { player: 'player2', count: 18 },
        { player: 'griefer3', count: 15 }
      ],
      ruleDistribution: {
        '2.1': 45,
        '2.7': 32,
        '2.4': 28,
        '3.30': 25
      },
      timeOfDay: {
        '00-06': 12,
        '06-12': 34,
        '12-18': 67,
        '18-24': 43
      }
    };

    renderStats();
  } catch (error) {
    container.innerHTML = '<div class="empty">Ошибка загрузки</div>';
    console.error('Error loading stats:', error);
  }
}

function renderStats() {
  const container = document.getElementById('statsContent');

  const maxCount = Math.max(...Object.values(stats.ruleDistribution));

  container.innerHTML = `
    <div class="stat-card">
      <h3>Всего нарушений</h3>
      <div class="stat-value">${stats.totalViolations}</div>
    </div>

    <div class="stat-card">
      <h3>Распределение по правилам</h3>
      <div class="stat-chart">
        ${Object.entries(stats.ruleDistribution).map(([rule, count]) => {
          const percentage = (count / maxCount) * 100;
          return `
            <div class="chart-bar">
              <span class="chart-label">${rule}</span>
              <div class="chart-bar-fill">
                <div class="chart-bar-value" style="width: ${percentage}%"></div>
              </div>
              <span class="chart-count">${count}</span>
            </div>
          `;
        }).join('')}
      </div>
    </div>

    <div class="stat-card">
      <h3>Топ нарушителей</h3>
      ${stats.topViolators.map((v, i) => `
        <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid var(--tg-theme-hint-color, #2a2a4a);">
          <span>${i + 1}. ${v.player}</span>
          <span>${v.count}</span>
        </div>
      `).join('')}
    </div>
  `;
}

async function loadHistory(player = '') {
  const container = document.getElementById('historyContent');
  container.innerHTML = '<div class="loading">Загрузка...</div>';

  try {
    // Simulate API call
    // const response = await fetch(`${API_BASE_URL}/history?player=${player}`);
    // history = await response.json();

    // Mock data
    history = {
      'test01': [
        { rule: '2.1', time: new Date(Date.now() - 3600000).toISOString() },
        { rule: '2.7', time: new Date(Date.now() - 86400000).toISOString() }
      ],
      'player2': [
        { rule: '2.4', time: new Date(Date.now() - 7200000).toISOString() }
      ]
    };

    renderHistory(player);
  } catch (error) {
    container.innerHTML = '<div class="empty">Ошибка загрузки</div>';
    console.error('Error loading history:', error);
  }
}

function renderHistory(searchQuery) {
  const container = document.getElementById('historyContent');

  const filteredPlayers = Object.keys(history).filter(player =>
    player.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (filteredPlayers.length === 0) {
    container.innerHTML = '<div class="empty">Нет данных</div>';
    return;
  }

  container.innerHTML = filteredPlayers.map(player => {
    const violations = history[player];
    return `
      <div class="history-item">
        <div class="history-player">${player}</div>
        <div class="history-violations">
          ${violations.map(v => {
            const time = new Date(v.time).toLocaleString('ru-RU');
            return `
              <div class="history-violation">
                <span class="history-violation-rule">${v.rule}</span>
                <span class="history-violation-time">${time}</span>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }).join('');
}

function showViolationModal(violation) {
  const modal = document.getElementById('violationModal');
  const body = document.getElementById('modalBody');

  const time = new Date(violation.timestamp).toLocaleString('ru-RU');

  body.innerHTML = `
    <div style="margin-bottom: 16px;">
      <strong>Игрок:</strong> ${violation.player}
    </div>
    <div style="margin-bottom: 16px;">
      <strong>Правило:</strong> ${violation.rule} — ${violation.ruleName}
    </div>
    <div style="margin-bottom: 16px;">
      <strong>Сообщение:</strong>
      <div style="background: var(--tg-theme-bg-color, #1a1a2e); padding: 12px; border-radius: 8px; margin-top: 8px;">
        ${violation.message}
      </div>
    </div>
    <div style="margin-bottom: 16px;">
      <strong>Уверенность:</strong> ${violation.confidence}%
    </div>
    <div>
      <strong>Время:</strong> ${time}
    </div>
  `;

  modal.classList.add('active');

  // Store current violation for actions
  modal.dataset.violationId = violation.id;
}

function closeModal() {
  const modal = document.getElementById('violationModal');
  modal.classList.remove('active');
  delete modal.dataset.violationId;
}

async function handlePunish() {
  const modal = document.getElementById('violationModal');
  const violationId = modal.dataset.violationId;

  if (!violationId) return;

  try {
    // Simulate API call
    // await fetch(`${API_BASE_URL}/punish/${violationId}`, { method: 'POST' });

    // Show feedback
    if (tg.HapticFeedback) {
      tg.HapticFeedback.notificationOccurred('success');
    }

    tg.showAlert('Наказание применено');

    closeModal();
    loadViolations();
  } catch (error) {
    console.error('Error punishing:', error);
    tg.showAlert('Ошибка применения наказания');
  }
}

async function handleSkip() {
  const modal = document.getElementById('violationModal');
  const violationId = modal.dataset.violationId;

  if (!violationId) return;

  try {
    // Simulate API call
    // await fetch(`${API_BASE_URL}/skip/${violationId}`, { method: 'POST' });

    closeModal();
    loadViolations();
  } catch (error) {
    console.error('Error skipping:', error);
    tg.showAlert('Ошибка');
  }
}

function clearCache() {
  localStorage.clear();
  tg.showAlert('Кэш очищен');
}

function handleLogout() {
  if (confirm('Вы уверены, что хотите выйти?')) {
    tg.close();
  }
}

// Utility functions
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

// Handle theme changes
tg.onEvent('themeChanged', () => {
  document.body.style.backgroundColor = tg.themeParams.bg_color || '#1a1a2e';
});
