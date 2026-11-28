const $ = (selector) => document.querySelector(selector);

const API_URL = "/api/content";

const defaultBucket = [
  {
    category: "🫶 Little Things",
    items: [
      "Talk for hours without getting bored.",
      "Watch movies together.",
      "Share our favourite songs.",
      "Take cute pictures together.",
      "Make silly memories.",
      "Have our own little nicknames.",
      "Celebrate every little milestone."
    ]
  },
  {
    category: "🌷 Cute Dates",
    items: [
      "Go on our first proper date.",
      "Walk together while holding hands.",
      "Watch the sunset together.",
      "Have a little picnic.",
      "Eat our favourite food together.",
      "Visit a beautiful place.",
      "Spend an entire day together."
    ]
  },
  {
    category: "📸 Memories",
    items: [
      "Take a photo booth picture.",
      "Make a photo album.",
      "Exchange handwritten letters.",
      "Make a playlist together.",
      "Celebrate our anniversaries.",
      "Create our own little traditions.",
      "Record random video memories."
    ]
  },
  {
    category: "🌙 Someday Dreams",
    items: [
      "Travel somewhere together.",
      "Watch the stars together.",
      "Cook something together.",
      "Have a long late-night conversation.",
      "Make a scrapbook of our memories.",
      "Look back at everything we've done.",
      "Keep choosing kindness and understanding."
    ]
  },
  {
    category: "♡ One Last Wish",
    items: [
      "Make countless beautiful memories together."
    ]
  }
];

let content = [];
let settings = {};

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function emptyState(message) {
  return `<div class="empty-state">${escapeHTML(message)}</div>`;
}

function renderLetters(items) {
  const grid = $("#lettersGrid");
  if (!grid) return;

  if (!items.length) {
    grid.innerHTML = emptyState("No letters yet. Something lovely may appear here soon ♡");
    return;
  }

  grid.innerHTML = items.map((item, index) => `
    <article class="letter-card">
      <span class="card-date">${escapeHTML(item.date || "A little note")}</span>
      <h3>${escapeHTML(item.title || "A letter for you")}</h3>
      <p>${escapeHTML((item.body || "").slice(0, 105))}${(item.body || "").length > 105 ? "..." : ""}</p>
      <button class="read-button" type="button" data-letter="${index}">
        Read letter ♡
      </button>
    </article>
  `).join("");

  grid.querySelectorAll("[data-letter]").forEach((button) => {
    button.addEventListener("click", () => {
      openLetter(items[Number(button.dataset.letter)]);
    });
  });
}

function openLetter(item) {
  if (!item) return;

  $("#modalTitle").textContent = item.title || "A letter for you";
  $("#modalBody").textContent = item.body || "";

  $("#modal").hidden = false;
  document.body.style.overflow = "hidden";
}

function closeLetter() {
  $("#modal").hidden = true;
  document.body.style.overflow = "";
}

function renderHidden(items) {
  const grid = $("#hiddenGrid");
  if (!grid) return;

  if (!items.length) {
    grid.innerHTML = emptyState("Little hidden messages will appear here ♡");
    return;
  }

  grid.innerHTML = items.map((item, index) => `
    <article class="hidden-card">
      <div class="hidden-icon">♡</div>
      <h3>${escapeHTML(item.title || "A little secret")}</h3>
      <p>There's something waiting for you.</p>
      <button class="reveal-button" type="button" data-hidden="${index}">
        Reveal message
      </button>
      <div class="hidden-message" id="hidden-${index}" hidden>
        ${escapeHTML(item.body || "")}
      </div>
    </article>
  `).join("");

  grid.querySelectorAll("[data-hidden]").forEach((button) => {
    button.addEventListener("click", () => {
      const message = $(`#hidden-${button.dataset.hidden}`);
      const isHidden = message.hidden;

      message.hidden = !isHidden;
      button.textContent = isHidden ? "Hide message" : "Reveal message";
    });
  });
}

function renderScratch(items) {
  const grid = $("#scratchGrid");
  if (!grid) return;

  if (!items.length) {
    grid.innerHTML = emptyState("A little surprise will appear here ♡");
    return;
  }

  grid.innerHTML = items.map((item, index) => `
    <article class="scratch-card">
      <div class="hidden-icon">✧</div>
      <h3>${escapeHTML(item.title || "A little surprise")}</h3>
      <p>Tap below to discover your surprise.</p>
      <div class="scratch-reveal" id="scratch-${index}" hidden>
        ${escapeHTML(item.body || "")}
      </div>
      <button class="reveal-button" type="button" data-scratch="${index}">
        Reveal surprise ♡
      </button>
    </article>
  `).join("");

  grid.querySelectorAll("[data-scratch]").forEach((button) => {
    button.addEventListener("click", () => {
      const reveal = $(`#scratch-${button.dataset.scratch}`);
      reveal.hidden = false;
      button.hidden = true;
    });
  });
}

function getSavedBucket() {
  try {
    return JSON.parse(localStorage.getItem("puthiBucketProgress") || "{}");
  } catch {
    return {};
  }
}

function saveBucketProgress(progress) {
  try {
    localStorage.setItem("puthiBucketProgress", JSON.stringify(progress));
  } catch {
    // Storage may be unavailable.
  }
}

function renderBucket(items) {
  const container = $("#bucketList");
  if (!container) return;

  const progress = getSavedBucket();

  container.innerHTML = items.map((category, categoryIndex) => `
    <section class="bucket-category">
      <h3>${escapeHTML(category.category)}</h3>
      <ol>
        ${category.items.map((item, itemIndex) => {
          const key = `${categoryIndex}-${itemIndex}`;
          const checked = progress[key] === true;

          return `
            <li>
              <label>
                <input
                  type="checkbox"
                  data-bucket="${key}"
                  ${checked ? "checked" : ""}
                >
                <span>${escapeHTML(item)}</span>
              </label>
            </li>
          `;
        }).join("")}
      </ol>
    </section>
  `).join("");

  container.querySelectorAll("[data-bucket]").forEach((checkbox) => {
    checkbox.addEventListener("change", () => {
      const updated = getSavedBucket();
      updated[checkbox.dataset.bucket] = checkbox.checked;
      saveBucketProgress(updated);
      updateBucketProgress();
    });
  });

  updateBucketProgress();
}

function updateBucketProgress() {
  const checkboxes = document.querySelectorAll("[data-bucket]");
  const completed = [...checkboxes].filter((checkbox) => checkbox.checked).length;
  const total = checkboxes.length;

  const text = $("#bucketProgressText");
  const fill = $("#bucketProgressFill");

  if (text) {
    text.textContent = `${completed} / ${total} completed`;
  }

  if (fill) {
    fill.style.width = total ? `${completed / total * 100}%` : "0%";
  }
}

function renderTimeline(items) {
  const container = $("#timeline");
  if (!container) return;

  if (!items.length) {
    container.innerHTML = emptyState("Our little story will grow here ♡");
    return;
  }

  container.innerHTML = items.map((item) => `
    <article class="timeline-item">
      <span class="timeline-dot"></span>
      <span class="timeline-date">${escapeHTML(item.date || "")}</span>
      <h3>${escapeHTML(item.title || "A special moment")}</h3>
      <p>${escapeHTML(item.body || "")}</p>
    </article>
  `).join("");
}

function renderMusic() {
  const audio = $("#audio");
  if (!audio) return;

  $("#musicTitle").textContent = settings.music_title || "Our little song";
  $("#musicArtist").textContent = settings.music_artist || "A song that reminds me of you.";

  if (settings.music_url) {
    audio.src = settings.music_url;
    audio.hidden = false;

    const playButton = $("#enableMusic");
    if (playButton) playButton.hidden = false;

    audio.play().then(() => {
      if (playButton) playButton.hidden = true;
    }).catch(() => {
      const status = $("#musicStatus");
      if (status) status.textContent = "Tap play when you're ready ♡";
    });
  } else {
    audio.hidden = true;
    $("#enableMusic").hidden = true;
  }
}

function enableMusic() {
  const audio = $("#audio");
  const status = $("#musicStatus");

  if (!audio || !audio.src) return;

  audio.play().then(() => {
    $("#enableMusic").hidden = true;
    if (status) status.textContent = "";
  }).catch(() => {
    if (status) status.textContent = "Unable to play this audio. Please check the music link.";
  });
}

function renderApp() {
  const letters = content.filter((item) => item.type === "letter");
  const hidden = content.filter((item) => item.type === "hidden");
  const scratch = content.filter((item) => item.type === "scratch");
  const timeline = content.filter((item) => item.type === "timeline");

  renderLetters(letters);
  renderHidden(hidden);
  renderScratch(scratch);
  renderBucket(defaultBucket);
  renderTimeline(timeline);
  renderMusic();
}

async function loadContent() {
  try {
    const response = await fetch(API_URL, {
      cache: "no-store"
    });

    if (!response.ok) {
      throw new Error("Could not load content.");
    }

    const data = await response.json();

    content = Array.isArray(data.items) ? data.items : [];
    settings = data.settings || {};

    renderApp();
  } catch (error) {
    console.error("Content loading error:", error);

    $("#lettersGrid").innerHTML = emptyState("Couldn't load the letters right now.");
    $("#hiddenGrid").innerHTML = emptyState("Couldn't load the messages right now.");
    $("#scratchGrid").innerHTML = emptyState("Couldn't load the surprises right now.");
    renderBucket(defaultBucket);
    $("#timeline").innerHTML = emptyState("Couldn't load the timeline right now.");
  }
}

$("#closeModal")?.addEventListener("click", closeLetter);

$("#modal")?.addEventListener("click", (event) => {
  if (event.target.id === "modal") {
    closeLetter();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && $("#modal") && !$("#modal").hidden) {
    closeLetter();
  }
});

$("#enableMusic")?.addEventListener("click", enableMusic);

loadContent();