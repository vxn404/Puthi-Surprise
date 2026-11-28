const $ = (selector) => document.querySelector(selector);

let isLoggedIn = false;
let publishedItems = [];
let currentSettings = {};

async function apiRequest(action, payload = {}) {
  const response = await fetch("/api/admin", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    credentials: "same-origin",
    body: JSON.stringify({
      action,
      ...payload
    })
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok || data.success === false) {
    throw new Error(data.error || data.message || "Something went wrong.");
  }

  return data;
}

function showMessage(selector, message, isError = false) {
  const element = $(selector);

  if (!element) return;

  element.textContent = message;
  element.style.color = isError ? "#bd5268" : "#8f4963";
}

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function showDashboard() {
  $("#loginPanel").hidden = true;
  $("#dashboard").hidden = false;
  isLoggedIn = true;
}

function showLogin() {
  $("#loginPanel").hidden = false;
  $("#dashboard").hidden = true;
  isLoggedIn = false;
}

async function loadPublishedContent() {
  const list = $("#publishedList");

  list.innerHTML = `<p class="loading">Loading content...</p>`;

  try {
    const response = await fetch("/api/content", {
      cache: "no-store",
      credentials: "same-origin"
    });

    if (!response.ok) {
      throw new Error("Could not load published content.");
    }

    const data = await response.json();

    publishedItems = Array.isArray(data.items) ? data.items : [];
    currentSettings = data.settings || {};

    renderPublishedContent();
    fillSettings();
  } catch (error) {
    list.innerHTML = `<p class="admin-message">${escapeHTML(error.message)}</p>`;
  }
}

function renderPublishedContent() {
  const list = $("#publishedList");

  if (!publishedItems.length) {
    list.innerHTML = `<p class="loading">No published content yet ♡</p>`;
    return;
  }

  list.innerHTML = publishedItems.map((item) => `
    <article class="content-item">
      <div>
        <h3>${escapeHTML(item.title || "Untitled")}</h3>
        <small>
          ${escapeHTML(item.type || "content")}
          ${item.date ? " · " + escapeHTML(item.date) : ""}
        </small>
      </div>

      <button
        class="admin-button danger"
        type="button"
        data-delete="${escapeHTML(item.id)}"
      >
        Delete
      </button>
    </article>
  `).join("");

  list.querySelectorAll("[data-delete]").forEach((button) => {
    button.addEventListener("click", () => {
      deleteContent(button.dataset.delete);
    });
  });
}

function fillSettings() {
  $("#musicTitleInput").value = currentSettings.music_title || "";
  $("#musicArtistInput").value = currentSettings.music_artist || "";
  $("#musicUrlInput").value = currentSettings.music_url || "";
  $("#siteTitleInput").value = currentSettings.site_title || "";
}

async function login(event) {
  event.preventDefault();

  const password = $("#adminPassword").value.trim();

  if (!password) {
    showMessage("#loginMessage", "Enter your password.", true);
    return;
  }

  const button = $("#loginForm button[type='submit']");
  button.disabled = true;
  button.textContent = "Logging in...";

  try {
    await apiRequest("login", { password });

    $("#adminPassword").value = "";
    showMessage("#loginMessage", "");
    showDashboard();

    await loadPublishedContent();
  } catch (error) {
    showMessage("#loginMessage", error.message, true);
  } finally {
    button.disabled = false;
    button.textContent = "Login";
  }
}

async function addContent(event) {
  event.preventDefault();

  const item = {
    id: crypto.randomUUID(),
    type: $("#contentType").value,
    title: $("#contentTitle").value.trim(),
    date: $("#contentDate").value.trim(),
    body: $("#contentBody").value.trim()
  };

  if (!item.title || !item.body) {
    showMessage("#contentMessage", "Please fill in the title and message.", true);
    return;
  }

  const button = $("#contentForm button[type='submit']");
  button.disabled = true;
  button.textContent = "Publishing...";

  try {
    await apiRequest("save", {
      items: [item]
    });

    $("#contentForm").reset();

    showMessage("#contentMessage", "Published successfully ♡");

    await loadPublishedContent();
  } catch (error) {
    showMessage("#contentMessage", error.message, true);
  } finally {
    button.disabled = false;
    button.textContent = "Publish content ♡";
  }
}

async function deleteContent(id) {
  if (!id) return;

  const confirmed = confirm("Are you sure you want to delete this content?");

  if (!confirmed) return;

  try {
    await apiRequest("save", {
      items: [],
      deleteIds: [id]
    });

    await loadPublishedContent();
  } catch (error) {
    alert(error.message);
  }
}

async function saveMusic(event) {
  event.preventDefault();

  const settings = {
    music_title: $("#musicTitleInput").value.trim(),
    music_artist: $("#musicArtistInput").value.trim(),
    music_url: $("#musicUrlInput").value.trim()
  };

  try {
    await apiRequest("save", {
      items: [],
      settings
    });

    showMessage("#musicMessage", "Music settings saved ♡");
    await loadPublishedContent();
  } catch (error) {
    showMessage("#musicMessage", error.message, true);
  }
}

async function saveWebsiteSettings(event) {
  event.preventDefault();

  const settings = {
    site_title: $("#siteTitleInput").value.trim()
  };

  try {
    await apiRequest("save", {
      items: [],
      settings
    });

    showMessage("#settingsMessage", "Website settings saved ♡");
    await loadPublishedContent();
  } catch (error) {
    showMessage("#settingsMessage", error.message, true);
  }
}

async function logout() {
  try {
    await apiRequest("logout");
  } catch (error) {
    console.error("Logout error:", error);
  }

  showLogin();
}

$("#loginForm")?.addEventListener("submit", login);
$("#contentForm")?.addEventListener("submit", addContent);
$("#musicForm")?.addEventListener("submit", saveMusic);
$("#settingsForm")?.addEventListener("submit", saveWebsiteSettings);
$("#logoutButton")?.addEventListener("click", logout);
$("#refreshButton")?.addEventListener("click", loadPublishedContent);