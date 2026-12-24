
import { API_BASE_URL } from "./config.js";
import {
  getCurrentAdmin,
  logout,
} from "./auth.js";

const API_URL = `${API_BASE_URL}/admin/analytics/visitors`;

const adminEmail = document.getElementById("admin-email");
const logoutButton = document.getElementById("logout-button");

const periodSelect = document.getElementById("analytics-period");
const refreshButton = document.getElementById("refresh-analytics");

const errorElement = document.getElementById("analytics-error");

const totalPageViews = document.getElementById("total-page-views");
const uniqueVisitors = document.getElementById("unique-visitors");

const dailyStatsContainer = document.getElementById("daily-stats");
const popularPagesBody = document.getElementById("popular-pages-body");
const recentVisitorsBody = document.getElementById("recent-visitors-body");


async function initializePage() {
  const admin = await getCurrentAdmin();

  if (!admin) {
    window.location.replace("./login.html");
    return;
  }

  adminEmail.textContent = admin.email;

  await loadAnalytics();
}


async function loadAnalytics() {
  const days = periodSelect.value;

  errorElement.hidden = true;
  refreshButton.disabled = true;

  totalPageViews.textContent = "—";
  uniqueVisitors.textContent = "—";

  dailyStatsContainer.innerHTML =
    '<p class="table-message">Loading analytics...</p>';

  popularPagesBody.innerHTML =
    '<tr><td colspan="2" class="table-message">Loading pages...</td></tr>';

  recentVisitorsBody.innerHTML =
    '<tr><td colspan="6" class="table-message">Loading visitors...</td></tr>';

  try {
    const response = await fetch(`${API_URL}?days=${days}`, {
      method: "GET",
      credentials: "include",
    });

    if (response.status === 401) {
      window.location.replace("./login.html");
      return;
    }

    if (!response.ok) {
      throw new Error("Failed to load visitor analytics.");
    }

    const data = await response.json();

    renderAnalytics(data);

  } catch (error) {
    console.error("Analytics loading error:", error);

    errorElement.textContent = error.message;
    errorElement.hidden = false;

    dailyStatsContainer.innerHTML =
      '<p class="table-message">Unable to load daily statistics.</p>';

    popularPagesBody.innerHTML =
      '<tr><td colspan="2" class="table-message">Unable to load popular pages.</td></tr>';

    recentVisitorsBody.innerHTML =
      '<tr><td colspan="6" class="table-message">Unable to load recent visitors.</td></tr>';

  } finally {
    refreshButton.disabled = false;
  }
}


function renderAnalytics(data) {
  totalPageViews.textContent =
    Number(data.total_page_views).toLocaleString();

  uniqueVisitors.textContent =
    Number(data.unique_visitors).toLocaleString();

  renderDailyStats(data.daily_stats || []);
  renderPopularPages(data.popular_pages || []);
  renderRecentVisitors(data.recent_visitors || []);
}


function renderDailyStats(stats) {
  dailyStatsContainer.innerHTML = "";

  if (!stats.length) {
    dailyStatsContainer.innerHTML =
      '<p class="table-message">No daily statistics available.</p>';
    return;
  }

  const maxViews = Math.max(
    ...stats.map((item) => item.page_views),
    1
  );

  const chart = document.createElement("div");
  chart.className = "analytics-bars";

  stats.forEach((item) => {
    const column = document.createElement("div");
    column.className = "analytics-bar-column";

    const value = document.createElement("span");
    value.className = "analytics-bar-value";
    value.textContent = item.page_views;

    const barWrapper = document.createElement("div");
    barWrapper.className = "analytics-bar-wrapper";

    const bar = document.createElement("div");
    bar.className = "analytics-bar";
    bar.style.height = `${Math.max(
      (item.page_views / maxViews) * 100,
      2
    )}%`;

    bar.title = `${item.date}: ${item.page_views} page views`;

    const date = document.createElement("span");
    date.className = "analytics-bar-date";
    date.textContent = formatChartDate(item.date);

    barWrapper.appendChild(bar);

    column.append(value, barWrapper, date);
    chart.appendChild(column);
  });

  dailyStatsContainer.appendChild(chart);
}


function renderPopularPages(pages) {
  popularPagesBody.innerHTML = "";

  if (!pages.length) {
    showTableMessage(
      popularPagesBody,
      2,
      "No popular pages available."
    );
    return;
  }

  pages.forEach((page) => {
    const row = document.createElement("tr");

    const pathCell = document.createElement("td");
    pathCell.textContent = page.requested_path;

    const viewsCell = document.createElement("td");
    viewsCell.textContent = Number(page.page_views).toLocaleString();

    row.append(pathCell, viewsCell);
    popularPagesBody.appendChild(row);
  });
}


function renderRecentVisitors(visitors) {
  recentVisitorsBody.innerHTML = "";

  if (!visitors.length) {
    showTableMessage(
      recentVisitorsBody,
      6,
      "No recent visitor activity available."
    );
    return;
  }

  visitors.forEach((visitor) => {
    const row = document.createElement("tr");

    const values = [
      visitor.requested_path,
      visitor.device_type || "Unknown",
      visitor.browser || "Unknown",
      visitor.operating_system || "Unknown",
      visitor.referrer || "Direct",
      formatDateTime(visitor.created_at),
    ];

    values.forEach((value) => {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.appendChild(cell);
    });

    recentVisitorsBody.appendChild(row);
  });
}


function showTableMessage(container, colspan, message) {
  const row = document.createElement("tr");
  const cell = document.createElement("td");

  cell.colSpan = colspan;
  cell.className = "table-message";
  cell.textContent = message;

  row.appendChild(cell);
  container.appendChild(row);
}


function formatDateTime(value) {
  if (!value) return "—";

  return new Date(value).toLocaleString();
}


function formatChartDate(value) {
  const date = new Date(`${value}T00:00:00`);

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
}


periodSelect.addEventListener("change", loadAnalytics);

refreshButton.addEventListener("click", loadAnalytics);


logoutButton.addEventListener("click", async () => {
  logoutButton.disabled = true;

  try {
    await logout();
    window.location.replace("./login.html");
  } catch (error) {
    console.error("Logout failed:", error);
    alert(error.message);
    logoutButton.disabled = false;
  }
});


initializePage();
