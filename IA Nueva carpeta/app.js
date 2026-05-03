/* ============================================
   LED FINANCIAL TICKER — Application Logic
   Per-row configuration: symbols, speed, refresh
   ============================================ */

// --- Default row configs ---
const DEFAULT_ROWS = [
  {
    symbols: ['AAPL', 'MSFT', 'GOOGL', 'AMZN', 'TSLA'],
    speed: 60,
    refresh: 15,
    visible: true
  },
  {
    symbols: ['SPY', 'QQQ', 'DIA', 'VXX'],
    speed: 50,
    refresh: 15,
    visible: true
  },
  {
    symbols: ['BINANCE:BTCUSDT', 'BINANCE:ETHUSDT', 'BINANCE:SOLUSDT'],
    speed: 70,
    refresh: 15,
    visible: true
  },
  {
    isNews: true,
    category: 'general',
    speed: 80,
    refresh: 120,
    visible: true
  }
];

let langPref = localStorage.getItem('ticker_lang');
if (!langPref) {
  langPref = navigator.language.startsWith('es') ? 'es' : 'en';
}

const I18N = {
  en: {
    setup_title: "LED Financial Ticker",
    setup_desc: "Enter your free <a href='https://finnhub.io/register' target='_blank' rel='noopener'>Finnhub.io</a> API key to get started",
    setup_btn: "Launch Ticker",
    setup_hint: "Free tier: 60 requests/min — more than enough!",
    header_title: "LIVE MARKET DATA",
    settings_title: "Settings",
    settings_lang: "Language / Idioma",
    settings_apikey: "API Key",
    btn_save: "Save",
    settings_rows: "Number of Rows",
    tab_row: "Row",
    add_symbol_to: "Add Symbol to",
    btn_add: "Add",
    stocks_hint: "Stocks: AAPL, MSFT",
    crypto_hint: "Crypto: BINANCE:BTCUSDT",
    etf_hint: "ETFs: SPY, QQQ",
    tickers_in: "Tickers in",
    scroll_speed: "Scroll Speed —",
    refresh_interval: "Refresh Interval —",
    status_fetching: "FETCHING...",
    status_live: "LIVE",
    status_live_cached: "LIVE (cached)",
    status_updated: "Updated",
    loading_data: "LOADING ...",
    no_data: "NO DATA — Add symbols in Settings",
    api_updated: "API KEY UPDATED",
    news_row_info: "This row displays live market news headlines.",
    news_category: "News Category",
    cat_general: "General",
    cat_crypto: "Crypto",
    cat_forex: "Forex",
    cat_merger: "Mergers",
    settings_theme: "Theme",
    theme_light: "Light",
    theme_pastel: "Ochre",
    theme_blue: "Blue",
    theme_wallstreet: "Wall Street",
    settings_visible_rows: "Visible Rows",
    row_news_btn: "4 (News)",
    settings_alarms: "Price Alarms",
    alarm_above: "≥ (Above)",
    alarm_below: "≤ (Below)",
    alarm_triggered: "ALARM TRIGGERED",
    alarm_dismiss: "DISMISS",
    days: ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']
  },
  es: {
    setup_title: "LED Financial Ticker",
    setup_desc: "Ingresa tu API key gratuita de <a href='https://finnhub.io/register' target='_blank' rel='noopener'>Finnhub.io</a> para comenzar",
    setup_btn: "Iniciar Ticker",
    setup_hint: "Plan gratuito: 60 peticiones/min — ¡más que suficiente!",
    header_title: "DATOS DE MERCADO EN VIVO",
    settings_title: "Configuración",
    settings_lang: "Language / Idioma",
    settings_apikey: "API Key",
    btn_save: "Guardar",
    settings_rows: "Número de Filas",
    tab_row: "Fila",
    add_symbol_to: "Agregar Símbolo a",
    btn_add: "Agregar",
    stocks_hint: "Acciones: AAPL, MSFT",
    crypto_hint: "Cripto: BINANCE:BTCUSDT",
    etf_hint: "ETFs: SPY, QQQ",
    tickers_in: "Tickers en",
    scroll_speed: "Velocidad de Scroll —",
    refresh_interval: "Intervalo de Actualización —",
    status_fetching: "ACTUALIZANDO...",
    status_live: "EN VIVO",
    status_live_cached: "EN VIVO (caché)",
    status_updated: "Actualizado",
    loading_data: "CARGANDO ...",
    no_data: "SIN DATOS — Agrega símbolos en Configuración",
    api_updated: "API KEY ACTUALIZADA",
    news_row_info: "Esta fila muestra titulares de noticias del mercado en vivo.",
    news_category: "Categoría de Noticias",
    cat_general: "General",
    cat_crypto: "Cripto",
    cat_forex: "Divisas",
    cat_merger: "Fusiones",
    settings_theme: "Tema",
    theme_light: "Claro",
    theme_pastel: "Ocre",
    theme_blue: "Azul",
    theme_wallstreet: "Wall St.",
    settings_visible_rows: "Filas Visibles",
    row_news_btn: "4 (Noticias)",
    settings_alarms: "Alarmas de Precio",
    alarm_above: "≥ (Mayor a)",
    alarm_below: "≤ (Menor a)",
    alarm_triggered: "ALARMA ACTIVADA",
    alarm_dismiss: "CERRAR",
    days: ['Dom.', 'Lun.', 'Mar.', 'Mié.', 'Jue.', 'Vie.', 'Sáb.']
  }
};

// --- State ---
let savedTheme = localStorage.getItem('ticker_theme');
if (!savedTheme || savedTheme === 'dark') savedTheme = 'wallstreet';

let state = {
  apiKey: localStorage.getItem('finnhub_key') || '',
  language: langPref,
  theme: savedTheme,
  rows: loadRows(),
  quotes: loadCached('ticker_quotes'),
  profiles: loadCached('ticker_profiles'),
  news: loadCached('ticker_news', []),
  alarms: loadCached('ticker_alarms', []),
  refreshTimers: [],
  activeTab: 0
};

function loadRows() {
  const saved = localStorage.getItem('ticker_rows');
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      // Ensure 4 rows always exist
      while (parsed.length < 4) {
        if (parsed.length === 3) {
          parsed.push({ isNews: true, category: 'general', speed: 80, refresh: 120, visible: true });
        } else {
          parsed.push({ symbols: [], speed: 60, refresh: 15, visible: true });
        }
      }
      parsed.forEach(r => { if (r.visible === undefined) r.visible = true; });
      return parsed;
    } catch { /* fall through */ }
  }
  return JSON.parse(JSON.stringify(DEFAULT_ROWS));
}

function saveRows() {
  localStorage.setItem('ticker_rows', JSON.stringify(state.rows));
}

function loadCached(key, defaultVal = {}) {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : defaultVal;
  } catch { return defaultVal; }
}

function saveQuotes() {
  try { localStorage.setItem('ticker_quotes', JSON.stringify(state.quotes)); } catch {}
}

function saveProfiles() {
  try { localStorage.setItem('ticker_profiles', JSON.stringify(state.profiles)); } catch {}
}

// --- Initialization ---
document.addEventListener('DOMContentLoaded', init);

function init() {
  applyLayout();
  setTheme(state.theme);
  applyTranslations();
  updateLangButtons();

  if (!state.apiKey) {
    showSetup();
  } else {
    showApp();
  }
  startClock();
  fetchWeather();
  setInterval(fetchWeather, 30 * 60 * 1000); // refresh weather every 30 mins
}

// --- Language ---
function setLanguage(lang) {
  const oldLang = state.language;
  state.language = lang;
  localStorage.setItem('ticker_lang', lang);
  applyTranslations();
  updateLangButtons();

  if (oldLang !== lang) {
    // Re-fetch news to apply translation
    fetchNewsData().then(() => {
      for (let i = 0; i < state.rows.length; i++) {
        if (state.rows[i].isNews) renderRow(i);
      }
    });
  }

  if (Object.keys(state.quotes).length > 0) {
    updateLastRefresh();
    setStatus(I18N[state.language].status_live);
  }
}

function applyTranslations() {
  const t = I18N[state.language];
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (t[key]) {
      if (key === 'setup_desc') {
        el.innerHTML = t[key];
      } else {
        el.textContent = t[key];
      }
    }
  });
  
  // Re-render labels for active tabs/rows
  const currentTabEl = document.getElementById(`tab-${state.activeTab}`);
  if (currentTabEl) selectRowTab(state.activeTab);
  
  // Re-render empty tracks to translate NO DATA
  for (let i = 0; i < state.rows.length; i++) {
    const track = document.getElementById(`track-${i}`);
    if (track && (track.innerHTML.includes('NO DATA') || track.innerHTML.includes('SIN DATOS'))) {
      track.innerHTML = `<div class="ticker-loading">${t.no_data}</div>`;
    }
  }
  
  // Translate current status if connecting
  const statusEl = document.getElementById('status-text');
  if (statusEl && (statusEl.textContent.includes('FETCHING') || statusEl.textContent.includes('ACTUALIZANDO'))) {
    setStatus(t.status_fetching);
  }
}

function updateLangButtons() {
  document.querySelectorAll('.lang-btn').forEach(btn => btn.classList.remove('active'));
  const activeBtn = document.getElementById(`lang-${state.language}`);
  if (activeBtn) activeBtn.classList.add('active');
}

// --- Theme ---
function setTheme(theme) {
  state.theme = theme;
  localStorage.setItem('ticker_theme', theme);
  document.documentElement.className = `theme-${theme}`;
  updateThemeButtons();
}

function updateThemeButtons() {
  document.querySelectorAll('.theme-btn').forEach(btn => btn.classList.remove('active'));
  const activeBtn = document.getElementById(`theme-${state.theme}`);
  if (activeBtn) activeBtn.classList.add('active');
}

function showSetup() {
  document.getElementById('setup-screen').classList.remove('hidden');
  document.getElementById('ticker-app').classList.add('hidden');
}

function showApp() {
  document.getElementById('setup-screen').classList.add('hidden');
  document.getElementById('ticker-app').classList.remove('hidden');
  buildRowsDOM();

  // Show cached data immediately if available
  const hasCachedData = Object.keys(state.quotes).length > 0;
  if (hasCachedData) {
    for (let i = 0; i < state.rows.length; i++) {
      renderRow(i);
    }
    setStatus(I18N[state.language].status_live_cached);
  }

  // Then fetch fresh data in background
  fetchAllRows();
  startAllRefreshTimers();
}

// --- Build dynamic rows in DOM ---
function buildRowsDOM() {
  const container = document.getElementById('rows-container');
  container.innerHTML = '';
  const t = I18N[state.language];

  for (let i = 0; i < state.rows.length; i++) {
    const rowContainer = document.createElement('div');
    rowContainer.className = 'ticker-row-container';
    rowContainer.id = `ticker-${i}`;
    rowContainer.innerHTML = `
      <div class="ticker-row" id="ticker-row-${i}">
        <div class="ticker-track" id="track-${i}">
          <div class="ticker-loading">${t.loading_data}</div>
        </div>
      </div>
    `;
    container.appendChild(rowContainer);
  }
  applyLayout();
}

// --- API Key Management ---
function saveApiKey() {
  const key = document.getElementById('api-key-input').value.trim();
  if (!key) return;
  state.apiKey = key;
  localStorage.setItem('finnhub_key', key);
  showApp();
}

function updateApiKey() {
  const key = document.getElementById('settings-api-key').value.trim();
  if (!key) return;
  state.apiKey = key;
  localStorage.setItem('finnhub_key', key);
  setStatus(I18N[state.language].api_updated);
  fetchAllRows();
}

// --- Data Fetching ---
async function fetchQuote(symbol) {
  try {
    const url = `https://finnhub.io/api/v1/quote?symbol=${encodeURIComponent(symbol)}&token=${state.apiKey}`;
    const resp = await fetch(url);
    if (resp.status === 429) throw new Error('rate_limit');
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const data = await resp.json();
    if (data.c === 0 && data.d === null) return null;
    return data;
  } catch (e) {
    console.warn(`Quote error for ${symbol}:`, e.message);
    return null;
  }
}

async function fetchProfile(symbol) {
  if (state.profiles[symbol]) return state.profiles[symbol];
  try {
    let url;
    if (symbol.includes(':')) {
      url = `https://finnhub.io/api/v1/crypto/profile?symbol=${encodeURIComponent(symbol)}&token=${state.apiKey}`;
    } else {
      url = `https://finnhub.io/api/v1/stock/profile2?symbol=${encodeURIComponent(symbol)}&token=${state.apiKey}`;
    }
    const resp = await fetch(url);
    if (!resp.ok) return null;
    const data = await resp.json();
    state.profiles[symbol] = data;
    saveProfiles();
    return data;
  } catch {
    return null;
  }
}

// Fetch data for all active rows
async function fetchAllRows() {
  setStatus(I18N[state.language].status_fetching);

  // Collect all unique symbols from active rows
  const allSymbols = new Set();
  let hasNews = false;
  for (let i = 0; i < state.rows.length; i++) {
    if (state.rows[i].isNews) hasNews = true;
    else (state.rows[i].symbols || []).forEach(s => allSymbols.add(s));
  }

  if (hasNews) {
    await fetchNewsData();
  }

  // Fetch quotes in batches
  const symbols = [...allSymbols];
  const batchSize = 8;
  for (let i = 0; i < symbols.length; i += batchSize) {
    const batch = symbols.slice(i, i + batchSize);
    const results = await Promise.all(batch.map(s => fetchQuote(s)));
    batch.forEach((sym, idx) => {
      if (results[idx]) state.quotes[sym] = results[idx];
    });
    if (i + batchSize < symbols.length) await sleep(300);
  }

  // Render all rows
  for (let i = 0; i < state.rows.length; i++) {
    renderRow(i);
  }

  checkAlarms();
  
  updateLastRefresh();
  setStatus(I18N[state.language].status_live);
  saveQuotes();

  // Fetch profiles in background
  fetchProfilesBg(symbols);
}

// Fetch data for a single row
async function fetchRowData(rowIndex) {
  const rowConfig = state.rows[rowIndex];
  if (rowConfig.isNews) {
    return fetchRowNews(rowIndex);
  }

  const rowSymbols = rowConfig.symbols || [];
  const batchSize = 8;
  for (let i = 0; i < rowSymbols.length; i += batchSize) {
    const batch = rowSymbols.slice(i, i + batchSize);
    const results = await Promise.all(batch.map(s => fetchQuote(s)));
    batch.forEach((sym, idx) => {
      if (results[idx]) state.quotes[sym] = results[idx];
    });
    if (i + batchSize < rowSymbols.length) await sleep(300);
  }
  renderRow(rowIndex);
  checkAlarms();
  updateLastRefresh();
  saveQuotes();
}

async function fetchProfilesBg(symbols) {
  for (const sym of symbols) {
    if (!state.profiles[sym]) {
      await fetchProfile(sym);
      await sleep(200);
    }
  }
  // Re-render all rows once logos are loaded
  for (let i = 0; i < state.rows.length; i++) {
    renderRow(i);
  }
}

async function translateHeadlinesToSpanish(headlines) {
  try {
    const textToTranslate = headlines.join(' ||| ');
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=es&dt=t&q=${encodeURIComponent(textToTranslate)}`;
    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      let translatedText = '';
      for (const segment of data[0]) {
        if (segment[0]) translatedText += segment[0];
      }
      return translatedText.split(/\s*\|\|\|\s*/);
    }
  } catch (e) {
    console.warn("Translation failed", e);
  }
  return headlines;
}

async function fetchNewsData() {
  try {
    const newsRow = state.rows.find(r => r.isNews);
    const category = newsRow && newsRow.category ? newsRow.category : 'general';
    const url = `https://finnhub.io/api/v1/news?category=${category}&token=${state.apiKey}`;
    const resp = await fetch(url);
    if (!resp.ok) return;
    const data = await resp.json();
    if (Array.isArray(data)) {
      let newsItems = data.slice(0, 15); // Top 15 news

      if (state.language === 'es') {
        const headlines = newsItems.map(item => item.headline);
        const translated = await translateHeadlinesToSpanish(headlines);
        newsItems.forEach((item, i) => {
          if (translated[i]) item.headline = translated[i];
        });
      }

      state.news = newsItems;
      try { localStorage.setItem('ticker_news', JSON.stringify(state.news)); } catch {}
    }
  } catch (e) {
    console.warn("News fetch error:", e);
  }
}

async function fetchRowNews(rowIndex) {
  await fetchNewsData();
  renderRow(rowIndex);
  updateLastRefresh();
}

// --- Rendering ---
function renderRow(rowIndex) {
  const track = document.getElementById(`track-${rowIndex}`);
  if (!track) return;
  const t = I18N[state.language];

  const rowConfig = state.rows[rowIndex];

  if (rowConfig.isNews) {
    if (!state.news || state.news.length === 0) {
      track.innerHTML = `<div class="ticker-loading">${t.no_data}</div>`;
      track.style.animationDuration = '60s';
      return;
    }
    const itemsHTML = state.news.map(article => buildNewsItem(article)).join('');
    track.innerHTML = itemsHTML + itemsHTML;
    track.style.animationDuration = rowConfig.speed + 's';
    track.style.animationName = 'none';
    track.offsetHeight;
    track.style.animationName = 'scroll-left';
    return;
  }

  const syms = (rowConfig.symbols || []).filter(s => state.quotes[s]);

  if (syms.length === 0) {
    track.innerHTML = `<div class="ticker-loading">${t.no_data}</div>`;
    track.style.animationDuration = '60s';
    return;
  }

  const itemsHTML = syms.map(sym => buildTickerItem(sym)).join('');
  // Duplicate for seamless infinite scroll
  track.innerHTML = itemsHTML + itemsHTML;

  // Apply per-row scroll speed
  track.style.animationDuration = rowConfig.speed + 's';

  // Restart animation
  track.style.animationName = 'none';
  track.offsetHeight; // Force reflow
  track.style.animationName = 'scroll-left';
}

function buildTickerItem(symbol) {
  const q = state.quotes[symbol];
  const profile = state.profiles[symbol];
  if (!q) return '';

  const price = formatPrice(q.c);
  const change = q.d || 0;
  const changePct = q.dp || 0;
  const isUp = change >= 0;
  const arrow = isUp ? '▲' : '▼';
  const dirClass = isUp ? 'up' : 'down';
  const displaySymbol = getDisplaySymbol(symbol);
  
  const absChange = Math.abs(change);
  const changeStr = (isUp ? '+$' : '-$') + formatPrice(absChange);
  const changePctStr = (isUp ? '+' : '') + changePct.toFixed(2) + '%';
  
  const highStr = q.h ? formatPrice(q.h) : price;
  const lowStr = q.l ? formatPrice(q.l) : price;
  let gaugePercent = 50;
  if (q.h && q.l && q.h !== q.l) {
    gaugePercent = ((q.c - q.l) / (q.h - q.l)) * 100;
    gaugePercent = Math.max(0, Math.min(100, gaugePercent));
  }
  
  let colorVar = isUp ? '--green' : '--red';
  let glowVar = isUp ? 'var(--glow-green)' : 'var(--glow-red)';

  let logoHTML;
  if (profile && profile.logo) {
    logoHTML = `<img class="ticker-logo" src="${profile.logo}" alt="${displaySymbol}" onerror="this.outerHTML='<div class=\\'ticker-logo-placeholder\\'>${displaySymbol.charAt(0)}</div>'">`;
  } else {
    logoHTML = `<div class="ticker-logo-placeholder">${displaySymbol.charAt(0)}</div>`;
  }

  return `
    <div class="ticker-item">
      ${logoHTML}
      <span class="ticker-symbol">${displaySymbol}</span>
      <span class="ticker-price">$${price}</span>
      <span class="ticker-change ${dirClass}">
        <span class="ticker-arrow">${arrow}</span>
        ${changeStr} (${changePctStr})
      </span>
      <span class="ticker-hl">
        <span class="hl-label">L:</span>$${lowStr}
        <span class="led-gauge">
          <span class="led-gauge-fill" style="width: ${gaugePercent}%; background-color: var(${colorVar}); box-shadow: ${glowVar};"></span>
        </span>
        <span class="hl-label">H:</span>$${highStr}
      </span>
    </div>
    <span class="ticker-separator">│</span>
  `;
}

function buildNewsItem(article) {
  const rawSource = article.source || 'News';
  const sourceName = rawSource.toUpperCase();
  const headline = article.headline || '';
  
  let domain = null;
  if (article.url) {
    try {
      domain = new URL(article.url).hostname.replace(/^www\./, '');
    } catch(e) {}
  }
  
  let logoHTML;
  if (domain) {
    logoHTML = `<img class="ticker-logo" src="https://logo.clearbit.com/${domain}?size=60" alt="${sourceName}" onerror="this.outerHTML='<div class=\\'ticker-logo-placeholder\\'>${sourceName.charAt(0)}</div>'">`;
  } else {
    logoHTML = `<div class="ticker-logo-placeholder">${sourceName.charAt(0)}</div>`;
  }

  return `
    <div class="ticker-item">
      ${logoHTML}
      <span class="ticker-price" style="color: var(--green); text-shadow: var(--glow-green);">
        ${headline} <span style="color: var(--text); text-shadow: none; opacity: 0.8; margin-left: 16px;">(${sourceName})</span>
      </span>
    </div>
    <span class="ticker-separator">│</span>
  `;
}

function getDisplaySymbol(symbol) {
  if (symbol.includes(':')) {
    const parts = symbol.split(':');
    const pair = parts[1] || parts[0];
    return pair.replace('USDT', '').replace('USD', '');
  }
  return symbol;
}

function formatPrice(price) {
  if (price == null) return '—';
  if (price >= 1000) return price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  if (price >= 1) return price.toFixed(2);
  return price.toFixed(4);
}

// --- Per-Row Refresh Timers ---
function startAllRefreshTimers() {
  // Clear existing timers
  state.refreshTimers.forEach(t => clearInterval(t));
  state.refreshTimers = [];

  for (let i = 0; i < state.rows.length; i++) {
    const interval = state.rows[i].refresh * 1000;
    const timer = setInterval(() => fetchRowData(i), interval);
    state.refreshTimers.push(timer);
  }
}

function restartTimerForRow(rowIndex) {
  // Clear old timer for this row if it exists
  if (state.refreshTimers[rowIndex]) {
    clearInterval(state.refreshTimers[rowIndex]);
  }
  const interval = state.rows[rowIndex].refresh * 1000;
  state.refreshTimers[rowIndex] = setInterval(() => fetchRowData(rowIndex), interval);
}

// --- Clock ---
function startClock() {
  function tick() {
    const now = new Date();
    const h = String(now.getHours()).padStart(2, '0');
    const m = String(now.getMinutes()).padStart(2, '0');
    const s = String(now.getSeconds()).padStart(2, '0');
    const day = now.getDate();
    const mo = now.getMonth() + 1;
    const dayName = I18N[state.language].days[now.getDay()];

    const timeStr = `${h}:${m}:${s}`;
    const dateStr = `${String(day).padStart(2, '0')}/${String(mo).padStart(2, '0')}`;

    const elDay = document.getElementById('clock-day');
    const elDate = document.getElementById('clock-date');
    const elTime = document.getElementById('clock-time');

    if (elDay) {
      elDay.textContent = dayName.toUpperCase();
    }
    if (elDate) {
      elDate.textContent = dateStr;
    }
    if (elTime) {
      elTime.textContent = timeStr;
      elTime.setAttribute('data-ghost', '88:88:88');
    }
  }
  tick();
  setInterval(tick, 1000);
}

// --- Weather ---
async function fetchWeather() {
  try {
    let lat, lon;
    // Fast IP-based geo fetching without prompts
    const geoRes = await fetch('https://get.geojs.io/v1/ip/geo.json');
    if (geoRes.ok) {
      const geo = await geoRes.json();
      lat = geo.latitude;
      lon = geo.longitude;
    } else {
      // Fallback
      lat = 40.71; lon = -74.00;
    }

    const weatherRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`);
    if (weatherRes.ok) {
      const weather = await weatherRes.json();
      if (weather && weather.current_weather) {
        const temp = Math.round(weather.current_weather.temperature);
        const code = weather.current_weather.weathercode;
        
        const elTemp = document.getElementById('weather-temp');
        if (elTemp) {
          elTemp.textContent = String(temp).padStart(2, '0');
          elTemp.setAttribute('data-ghost', '88');
        }
        
        const elIcon = document.getElementById('weather-icon');
        if (elIcon) elIcon.textContent = getWeatherIcon(code);
      }
    }
  } catch (e) {
    console.warn("Weather fetch failed", e);
  }
}

function getWeatherIcon(code) {
  if (code === 0) return '☀️'; // Clear
  if (code === 1 || code === 2 || code === 3) return '⛅'; // Partly cloudy
  if (code >= 45 && code <= 48) return '🌫️'; // Fog
  if (code >= 51 && code <= 67) return '🌧️'; // Rain/Drizzle
  if (code >= 71 && code <= 77) return '❄️'; // Snow
  if (code >= 80 && code <= 82) return '🌦️'; // Showers
  if (code >= 95) return '⛈️'; // Thunderstorm
  return '🌡️';
}

// --- Status ---
function setStatus(msg) {
  const el = document.getElementById('status-text');
  if (el) el.textContent = msg;
}

function updateLastRefresh() {
  const el = document.getElementById('last-update');
  if (el) el.textContent = `${I18N[state.language].status_updated} ${new Date().toLocaleTimeString()}`;
}

// --- Settings Modal ---
function openSettings() {
  document.getElementById('settings-api-key').value = state.apiKey;

  updateVisibleRowsUI();

  // Highlight theme
  updateThemeButtons();

  selectRowTab(state.activeTab);
  
  renderAlarmsList();

  document.getElementById('settings-modal').classList.remove('hidden');
}

function closeSettings() {
  document.getElementById('settings-modal').classList.add('hidden');
}

function closeSettingsOutside(e) {
  if (e.target === e.currentTarget) closeSettings();
}

// --- Row Visibility ---
function toggleRow(index) {
  const row = state.rows[index];
  row.visible = !row.visible;
  if (state.rows.every(r => !r.visible)) {
    row.visible = true; // keep at least 1 row
    return;
  }
  saveRows();
  updateVisibleRowsUI();
  applyLayout();
}

function updateVisibleRowsUI() {
  for (let i = 0; i < 4; i++) {
    const btn = document.getElementById(`vis-${i}`);
    if (btn) {
      if (state.rows[i].visible) btn.classList.add('active');
      else btn.classList.remove('active');
    }
  }
}

function applyLayout() {
  let count = 0;
  state.rows.forEach((r, i) => {
    const container = document.getElementById(`ticker-${i}`);
    if (container) {
      if (r.visible) {
        container.classList.remove('hidden');
        count++;
      } else {
        container.classList.add('hidden');
      }
    }
  });
  document.documentElement.style.setProperty('--row-count', count || 1);
}

// --- Row Tabs ---
function selectRowTab(index) {
  state.activeTab = index;

  // Update tab styles
  document.querySelectorAll('.row-tab').forEach(t => t.classList.remove('active'));
  document.getElementById(`tab-${index}`).classList.add('active');

  // Update labels
  const rowLabel = `${I18N[state.language].tab_row} ${index + 1}`;
  document.getElementById('row-label').textContent = rowLabel;
  document.querySelectorAll('.current-row-label').forEach(el => {
    el.textContent = rowLabel;
  });

  // Load row config into controls
  const rowConfig = state.rows[index];
  const speedSlider = document.getElementById('speed-slider');
  
  speedSlider.max = rowConfig.isNews ? 240 : 120;
  if (!rowConfig.isNews && rowConfig.speed > 120) {
    rowConfig.speed = 120; // Cap it
    saveRows();
  }
  
  speedSlider.value = rowConfig.speed;
  document.getElementById('speed-label').textContent = rowConfig.speed + 's';
  document.getElementById('refresh-slider').value = rowConfig.refresh;
  document.getElementById('refresh-label').textContent = rowConfig.refresh + 's';

  // Toggle sections based on news vs symbols
  if (rowConfig.isNews) {
    document.getElementById('settings-add-symbol').classList.add('hidden');
    document.getElementById('settings-watchlist').classList.add('hidden');
    document.getElementById('settings-news-category').classList.remove('hidden');
    updateCategoryButtons(rowConfig.category || 'general');
  } else {
    document.getElementById('settings-add-symbol').classList.remove('hidden');
    document.getElementById('settings-watchlist').classList.remove('hidden');
    document.getElementById('settings-news-category').classList.add('hidden');
    renderWatchlist();
  }
}

// --- Category logic ---
function setNewsCategory(cat) {
  const newsRow = state.rows[state.activeTab];
  if (newsRow && newsRow.isNews) {
    newsRow.category = cat;
    saveRows();
    updateCategoryButtons(cat);
    
    // Show fetching state while loading new category
    const track = document.getElementById(`track-${state.activeTab}`);
    if (track) track.innerHTML = `<div class="ticker-loading">${I18N[state.language].status_fetching}</div>`;
    
    fetchNewsData().then(() => {
      renderRow(state.activeTab);
      updateLastRefresh();
    });
  }
}

function updateCategoryButtons(activeCat) {
  document.querySelectorAll('.cat-btn').forEach(btn => btn.classList.remove('active'));
  const activeBtn = document.getElementById(`cat-${activeCat}`);
  if (activeBtn) activeBtn.classList.add('active');
}

// --- Watchlist ---
function renderWatchlist() {
  const container = document.getElementById('watchlist');
  const row = state.rows[state.activeTab];
  container.innerHTML = row.symbols.map(sym => `
    <div class="watchlist-chip">
      <span>${getDisplaySymbol(sym)}</span>
      <button class="chip-remove" onclick="removeSymbol('${sym}')" aria-label="Remove ${sym}">✕</button>
    </div>
  `).join('');
}

function addSymbol() {
  const input = document.getElementById('add-symbol-input');
  const raw = input.value.trim().toUpperCase();
  if (!raw) return;

  const row = state.rows[state.activeTab];
  const newSymbols = raw.split(',').map(s => s.trim()).filter(s => s && !row.symbols.includes(s));
  if (newSymbols.length === 0) { input.value = ''; return; }

  row.symbols.push(...newSymbols);
  saveRows();
  renderWatchlist();
  input.value = '';

  // Fetch and render updated row
  fetchRowData(state.activeTab);
}

function removeSymbol(sym) {
  const row = state.rows[state.activeTab];
  row.symbols = row.symbols.filter(s => s !== sym);
  saveRows();
  renderWatchlist();
  renderRow(state.activeTab);
}

// --- Per-row speed & refresh ---
function updateRowSpeed(val) {
  const v = parseInt(val);
  state.rows[state.activeTab].speed = v;
  saveRows();
  document.getElementById('speed-label').textContent = v + 's';

  // Apply immediately to the active row's track
  const track = document.getElementById(`track-${state.activeTab}`);
  if (track) {
    track.style.animationDuration = v + 's';
  }
}

function updateRowRefresh(val) {
  const v = parseInt(val);
  state.rows[state.activeTab].refresh = v;
  saveRows();
  document.getElementById('refresh-label').textContent = v + 's';

  // Restart timer for this row
  restartTimerForRow(state.activeTab);
}

// --- Utilities ---
function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

// --- Alarms ---
function saveAlarms() {
  localStorage.setItem('ticker_alarms', JSON.stringify(state.alarms));
}

function addAlarm() {
  const symEl = document.getElementById('alarm-symbol');
  const typeEl = document.getElementById('alarm-type');
  const priceEl = document.getElementById('alarm-price');
  
  const symbol = symEl.value.trim().toUpperCase();
  const type = typeEl.value;
  const price = parseFloat(priceEl.value);
  
  if (!symbol || isNaN(price)) return;
  
  state.alarms.push({
    id: Date.now().toString(),
    symbol,
    type,
    price,
    active: true
  });
  
  saveAlarms();
  renderAlarmsList();
  
  symEl.value = '';
  priceEl.value = '';
}

function removeAlarm(id) {
  state.alarms = state.alarms.filter(a => a.id !== id);
  saveAlarms();
  renderAlarmsList();
}

function toggleAlarm(id) {
  const alarm = state.alarms.find(a => a.id === id);
  if (alarm) {
    alarm.active = !alarm.active;
    saveAlarms();
    renderAlarmsList();
  }
}

function renderAlarmsList() {
  const container = document.getElementById('alarms-list');
  if (!container) return;
  container.innerHTML = '';
  state.alarms.forEach(a => {
    const chip = document.createElement('div');
    chip.className = 'watchlist-chip';
    
    const statusText = a.active ? '<span style="color: var(--green)">ON</span>' : '<span style="color: var(--text-dim)">OFF</span>';
    
    chip.innerHTML = `
      <span style="flex: 1; font-size: 18px; letter-spacing: 0.5px;"><b>${a.symbol}</b> ${a.type === 'above' ? '≥' : '≤'} $${a.price.toFixed(2)}</span>
      <div style="display: flex; gap: 8px; align-items: center;">
        <button style="background: none; border: none; font-size: 14px; cursor: pointer; padding: 4px;" onclick="toggleAlarm('${a.id}')">${statusText}</button>
        <button style="background: none; border: none; color: var(--red); font-size: 20px; cursor: pointer; padding: 4px;" onclick="removeAlarm('${a.id}')">×</button>
      </div>
    `;
    container.appendChild(chip);
  });
}

function checkAlarms() {
  state.alarms.forEach(alarm => {
    if (!alarm.active) return;
    const q = state.quotes[alarm.symbol];
    if (q && q.c) {
      if (alarm.type === 'above' && q.c >= alarm.price) {
        triggerAlarm(alarm);
      } else if (alarm.type === 'below' && q.c <= alarm.price) {
        triggerAlarm(alarm);
      }
    }
  });
}

function triggerAlarm(alarm) {
  alarm.active = false;
  saveAlarms();
  
  playAlarmSound();
  showAlarmOverlay(alarm);
  
  if (document.getElementById('settings-modal').classList.contains('hidden') === false) {
    renderAlarmsList();
  }
}

let audioCtx = null;

function initAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
}

// Unlock audio on first interaction
document.addEventListener('click', () => {
  try { initAudio(); } catch (e) {}
}, { once: true });

function playAlarmSound() {
  try {
    initAudio();
    
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'square';
    
    osc.frequency.value = 880; // High pitch
    
    gain.gain.setValueAtTime(0, audioCtx.currentTime);
    
    // Beep 1
    gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
    gain.gain.setValueAtTime(0, audioCtx.currentTime + 0.2);
    // Beep 2
    gain.gain.setValueAtTime(0.15, audioCtx.currentTime + 0.4);
    gain.gain.setValueAtTime(0, audioCtx.currentTime + 0.6);
    // Beep 3
    gain.gain.setValueAtTime(0.15, audioCtx.currentTime + 0.8);
    gain.gain.setValueAtTime(0, audioCtx.currentTime + 1.0);
    
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    
    osc.start(audioCtx.currentTime);
    osc.stop(audioCtx.currentTime + 1.2);
  } catch(e) {
    console.error("Audio error:", e);
  }
}

function showAlarmOverlay(alarm) {
  const t = I18N[state.language];
  const overlay = document.createElement('div');
  overlay.className = 'alarm-overlay';
  const priceFormatted = formatPrice(state.quotes[alarm.symbol].c);
  
  // Set up repeating alarm sound every 20 seconds
  const soundInterval = setInterval(() => {
    playAlarmSound();
  }, 20000);
  
  overlay.innerHTML = `
    <div class="alarm-box">
      <h1>${t.alarm_triggered || 'ALARM TRIGGERED'}</h1>
      <p><b>${alarm.symbol}</b> ${alarm.type === 'above' ? '≥' : '≤'} $${alarm.price.toFixed(2)}</p>
      <p style="font-size: 16px; margin-bottom: 30px;">Actual / Current: $${priceFormatted}</p>
      <button id="dismiss-btn-${alarm.id}">${t.alarm_dismiss || 'DISMISS'}</button>
    </div>
  `;
  document.body.appendChild(overlay);

  // Bind the dismiss action to stop the interval
  document.getElementById(`dismiss-btn-${alarm.id}`).addEventListener('click', function() {
    clearInterval(soundInterval);
    overlay.remove();
  });
}

// --- Service Worker Registration ---
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
