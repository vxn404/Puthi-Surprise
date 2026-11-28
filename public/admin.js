
const $ = s => document.querySelector(s);

const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[c]));

let all = [];
let settings = {};

async function api(body) {
  const response = await fetch("/api/admin", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify(body)
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || "Something went wrong");
  }

  return data;
}

async function refresh() {
  const response = await fetch("/api/content");

  if (!response.ok) {
    throw new Error("Could not load website content.");
  }

  const data = await response.json();

  all = data.content || [];
  settings = data.settings || {};

  render();

  $("#musicTitleInput").value = settings.music_title || "";
  $("#musicArtistInput").value = settings.music_artist || "";
  $("#musicUrlInput").value = settings.music_url || "";
  $("#siteTitleInput").value = settings.site_title || "For My Puthi";
}

function render() {
  const itemsBox = $("#items");

  itemsBox.innerHTML = all
    .slice()
    .sort((a, b) => Number(a.sort_order || 0) - Number(b.sort_order || 0))
    .map(item => {
      const title = item.title || (item.body || "").slice(0, 45) || "Untitled";
      const detail = [item.type, item.extra].filter(Boolean).join(" · ");

      return `
        <div class="item">
          <div>
            <b>${esc(title)}</b>
            <br>
            <small>${esc(detail)}</small>
          </div>
          <button class="secondary" type="button" data-delete="${esc(item.id)}">Delete</button>
        </div>
      `;
    }).join("") || "<p class='status'>No content yet. Add your first little surprise ♡</p>";

  itemsBox.querySelectorAll("[data-delete]").forEach(button => {
    button.addEventListener("click", async () => {
      if (!confirm("Delete this item?")) return;

      button.disabled = true;

      try {
        await api({
          action: "save",
          items: [],
          deleteIds: [button.dataset.delete]
        });

        await refresh();
      } catch (error) {
        alert(error.message);
        button.disabled = false;
      }
    });
  });
}

function updateExtraLabel() {
  const type = $("#type").value;
  const label = $("#extraLabel");
  const input = $("#extra");

  if (type === "bucket") {
    label.textContent = "Bucket List category";
    input.placeholder = "e.g. Cute Dates / One Last Wish";
  } else if (type === "timeline") {
    label.textContent = "Date / subtitle";
    input.placeholder = "e.g. August 4, 2026";
  } else {
    label.textContent = "Optional subtitle";
    input.placeholder = "Optional";
  }
}

$("#type").addEventListener("change", updateExtraLabel);
updateExtraLabel();

$("#login").addEventListener("click", async () => {
  const password = $("#password").value;

  if (!password) {
    $("#loginStatus").textContent = "Please enter your password.";
    return;
  }

  $("#login").disabled = true;
  $("#loginStatus").textContent = "Logging in…";

  try {
    await api({ action: "login", password });

    $("#loginPanel").classList.add("hidden");
    $("#dashboard").classList.remove("hidden");

    await refresh();
  } catch (error) {
    $("#loginStatus").textContent = error.message;
  } finally {
    $("#login").disabled = false;
  }
});

$("#password").addEventListener("keydown", event => {
  if (event.key === "Enter") $("#login").click();
});

function createId() {
  if (window.crypto && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  return "item_" + Date.now() + "_" + Math.random().toString(16).slice(2);
}

$("#add").addEventListener("click", async () => {
  const item = {
    id: createId(),
    type: $("#type").value,
    title: $("#title").value.trim(),
    body: $("#body").value.trim(),
    extra: $("#extra").value.trim(),
    sort_order: Number($("#order").value || 0)
  };

  if (!item.body) {
    $("#saveStatus").textContent = "Please write a message first.";
    return;
  }

  if (item.type === "bucket" && !item.extra) {
    $("#saveStatus").textContent = "Please enter a Bucket List category.";
    return;
  }

  $("#add").disabled = true;
  $("#saveStatus").textContent = "Saving…";

  try {
    await api({
      action: "save",
      items: [item]
    });

    $("#saveStatus").textContent = "Saved! Puthi can see it on the website ♡";

    $("#title").value = "";
    $("#body").value = "";
    $("#extra").value = "";

    await refresh();
  } catch (error) {
    $("#saveStatus").textContent = error.message;
  } finally {
    $("#add").disabled = false;
  }
});

async function saveSettings(values, statusSelector) {
  const status = $(statusSelector);

  status.textContent = "Saving…";

  try {
    await api({
      action: "save",
      items: [],
      settings: values
    });

    status.textContent = "Settings saved ♡";
    await refresh();
  } catch (error) {
    status.textContent = error.message;
  }
}

$("#saveMusic").addEventListener("click", () => {
  saveSettings({
    music_title: $("#musicTitleInput").value.trim(),
    music_artist: $("#musicArtistInput").value.trim(),
    music_url: $("#musicUrlInput").value.trim()
  }, "#musicStatus");
});

$("#saveSite").addEventListener("click", () => {
  saveSettings({
    site_title: $("#siteTitleInput").value.trim()
  }, "#siteStatus");
});

$("#logout").addEventListener("click", async () => {
  $("#logout").disabled = true;

  try {
    await api({ action: "logout" });
  } catch (error) {
    console.error(error);
  } finally {
    location.reload();
  }
});
