
const $ = s => document.querySelector(s);

const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[c]));

const DEFAULT_BUCKETS = [
  {
    name: "Little Things",
    subtitle: "The little moments that mean a lot.",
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
    name: "Cute Dates",
    subtitle: "Little dates and lovely adventures.",
    items: [
      "Go on our first proper date.",
      "Watch the sunset together.",
      "Have a cute picnic.",
      "Walk together on a rainy day.",
      "Visit a bookshop together.",
      "Try our favourite food together.",
      "Spend a whole day making memories."
    ]
  },
  {
    name: "Special Moments",
    subtitle: "Moments we will always remember.",
    items: [
      "Celebrate our birthdays together.",
      "Take a photo on a special day.",
      "Exchange handwritten letters.",
      "Make a playlist for each other.",
      "Celebrate another anniversary.",
      "Create a memory scrapbook.",
      "Look back at our old conversations."
    ]
  },
  {
    name: "Biggest Wishes",
    subtitle: "The dreams we hope to make real.",
    items: [
      "Support each other's dreams.",
      "Travel somewhere beautiful together.",
      "Watch the stars together.",
      "Make a home full of happy memories.",
      "Keep learning new things together.",
      "Be there for each other's important days.",
      "Build a lifetime of beautiful memories."
    ]
  }
];

const BUCKET_STORAGE = "puthi_bucket_progress_v2";

let bucketDone = {};

try {
  bucketDone = JSON.parse(localStorage.getItem(BUCKET_STORAGE) || "{}") || {};
} catch {
  bucketDone = {};
}

function saveBucketProgress() {
  try {
    localStorage.setItem(BUCKET_STORAGE, JSON.stringify(bucketDone));
  } catch (e) {
    console.warn("Could not save bucket progress.", e);
  }
}

function bucketKey(id) {
  return "bucket_" + String(id);
}

function renderBucketList(customItems) {
  const container = $("#bucketList");
  if (!container) return;

  const groups = DEFAULT_BUCKETS.map(group => ({
    name: group.name,
    subtitle: group.subtitle,
    items: group.items.map((body, index) => ({
      id: `default_${group.name}_${index}`,
      body
    }))
  }));

  const custom = customItems || [];
  const lastWish = [];
  const customGroups = {};

  custom.forEach(item => {
    const category = String(item.extra || "Little Things").trim();

    if (category.toLowerCase() === "one last wish") {
      lastWish.push(item);
      return;
    }

    let group = groups.find(g => g.name.toLowerCase() === category.toLowerCase());

    if (!group) {
      if (!customGroups[category]) {
        customGroups[category] = {
          name: category,
          subtitle: "A few more dreams for us.",
          items: []
        };
        groups.push(customGroups[category]);
      }
      group = customGroups[category];
    }

    group.items.push({
      id: item.id,
      body: item.body || item.title || "A little dream"
    });
  });

  const allItems = groups.flatMap(g => g.items).concat(lastWish);

  if (allItems.length === 0) {
    container.innerHTML = '<p class="empty-state">Our little dreams will appear here ♡</p>';
    updateBucketProgress(0, 0);
    return;
  }

  const groupHTML = groups.map(group => `
    <article class="bucket-category">
      <h3>${esc(group.name)} ♡</h3>
      <p>${esc(group.subtitle)}</p>
      <ol>
        ${group.items.map(item => {
          const key = bucketKey(item.id);
          const checked = !!bucketDone[key];
          return `
            <li>
              <label class="bucket-check">
                <input type="checkbox" data-bucket-key="${esc(key)}" ${checked ? "checked" : ""}>
                <span>${esc(item.body)}</span>
              </label>
            </li>
          `;
        }).join("")}
      </ol>
    </article>
  `).join("");

  const wishHTML = `
    <article class="last-wish-card">
      <div class="wish-heart">♡</div>
      <h3>One Last Wish</h3>
      <p>A little wish from my heart, just for us.</p>
      ${lastWish.length
        ? lastWish.map(item => {
            const key = bucketKey(item.id);
            const checked = !!bucketDone[key];
            return `
              <label class="bucket-check">
                <input type="checkbox" data-bucket-key="${esc(key)}" ${checked ? "checked" : ""}>
                <span>${esc(item.body || item.title)}</span>
              </label>
            `;
          }).join("")
        : `
          <label class="bucket-check">
            <input type="checkbox" data-bucket-key="default_one_last_wish" ${bucketDone.default_one_last_wish ? "checked" : ""}>
            <span>Keep choosing each other, keep growing together, and make our little story a beautiful one.</span>
          </label>
        `
      }
    </article>
  `;

  container.innerHTML = groupHTML + wishHTML;

  container.querySelectorAll("[data-bucket-key]").forEach(input => {
    input.addEventListener("change", () => {
      const key = input.dataset.bucketKey;
      bucketDone[key] = input.checked;
      saveBucketProgress();
      updateBucketProgress(allItems.length, countCompleted(container));
    });
  });

  updateBucketProgress(allItems.length, countCompleted(container));
}

function countCompleted(container) {
  return container.querySelectorAll("[data-bucket-key]:checked").length;
}

function updateBucketProgress(total, completed) {
  const text = $("#bucketProgressText");
  const fill = $("#bucketProgressFill");

  if (text) text.textContent = `${completed} / ${total} completed`;
  if (fill) fill.style.width = total ? `${(completed / total) * 100}%` : "0%";
}

function openLetter(item) {
  if (!item) return;
  $("#modalTitle").textContent = item.title || "A little letter";
  $("#modalBody").textContent = item.body || "";
  $("#modal").hidden = false;
}

$("#closeModal").onclick = () => $("#modal").hidden = true;

$("#modal").addEventListener("click", e => {
  if (e.target.id === "modal") $("#modal").hidden = true;
});

document.addEventListener("keydown", e => {
  if (e.key === "Escape") $("#modal").hidden = true;
});

function renderLetters(items) {
  const grid = $("#lettersGrid");
  const letters = items.filter(x => x.type === "letter");

  grid.innerHTML = letters.map(x => `
    <article class="letter-card" data-id="${esc(x.id)}">
      <div class="letter-icon">♡</div>
      <h3>${esc(x.title || "A little letter")}</h3>
      <p>${esc((x.body || "").slice(0, 105))}${(x.body || "").length > 105 ? "…" : ""}</p>
      <span class="card-link">OPEN LETTER →</span>
    </article>
  `).join("") || '<p class="empty-state">Your first letter is waiting to be added ♡</p>';

  grid.querySelectorAll(".letter-card").forEach(el => {
    el.addEventListener("click", () => {
      openLetter(letters.find(x => String(x.id) === el.dataset.id));
    });
  });
}

function renderHidden(items) {
  const grid = $("#hiddenGrid");
  const hidden = items.filter(x => x.type === "hidden");

  grid.innerHTML = hidden.map(x => `
    <article class="hidden-card">
      <div>
        <div class="letter-icon">✧</div>
        <h3>${esc(x.title || "A little note")}</h3>
        <button type="button">Reveal message ♡</button>
        <p hidden>${esc(x.body || "")}</p>
      </div>
    </article>
  `).join("") || '<p class="empty-state">Little secrets will appear here ♡</p>';

  grid.querySelectorAll(".hidden-card button").forEach(button => {
    button.addEventListener("click", () => {
      const card = button.closest(".hidden-card");
      const message = button.nextElementSibling;
      message.hidden = false;
      button.textContent = "Revealed ♡";
      button.disabled = true;
      card.classList.add("revealed");
    });
  });
}

function renderScratch(items) {
  const grid = $("#scratchGrid");
  const scratch = items.filter(x => x.type === "scratch");

  grid.innerHTML = scratch.map(x => `
    <article class="scratch-card">
      <div class="scratch-cover" role="button" tabindex="0">A little surprise</div>
      <div class="scratch-message" hidden>${esc(x.body || "")}</div>
    </article>
  `).join("") || '<p class="empty-state">A surprise is waiting to be added ♡</p>';

  grid.querySelectorAll(".scratch-cover").forEach(cover => {
    const reveal = () => {
      if (cover.classList.contains("done")) return;
      cover.classList.add("done");
      cover.textContent = "♡";
      cover.nextElementSibling.hidden = false;
    };

    cover.addEventListener("click", reveal);
    cover.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        reveal();
      }
    });
  });
}

function renderTimeline(items) {
  const timeline = $("#timeline");
  const events = items
    .filter(x => x.type === "timeline")
    .sort((a, b) => Number(a.sort_order || 0) - Number(b.sort_order || 0));

  timeline.innerHTML = events.map(x => `
    <article class="time-item">
      <strong>${esc(x.title || "A special moment")}</strong>
      <small>${esc(x.extra || "")}</small>
      <p>${esc(x.body || "")}</p>
    </article>
  `).join("") || '<p class="empty-state">Your story will grow here ♡</p>';
}

function setupMusic(settings) {
  const audio = $("#audio");
  const button = $("#enableMusic");
  const status = $("#musicStatus");

  $("#musicTitle").textContent = settings.music_title || "Our little song";
  $("#musicArtist").textContent = settings.music_artist || "A song that reminds me of you.";

  if (!settings.music_url) {
    audio.hidden = true;
    button.hidden = true;
    status.textContent = "Add our song from the admin dashboard ♡";
    return;
  }

  audio.src = settings.music_url;
  audio.loop = true;
  audio.volume = 0.7;
  audio.hidden = false;

  button.hidden = true;
  status.textContent = "Trying to play our song…";

  // Browsers may block autoplay when sound is enabled.
  const attempt = audio.play();

  if (attempt && typeof attempt.then === "function") {
    attempt.then(() => {
      status.textContent = "Now playing our little song ♡";
      button.hidden = true;
    }).catch(() => {
      // Muted autoplay is often allowed, but audible autoplay may not be.
      audio.muted = true;
      audio.play().then(() => {
        status.textContent = "Song started quietly. Tap below to turn the sound on.";
        button.hidden = false;
      }).catch(() => {
        status.textContent = "Tap below to play our little song ♡";
        button.hidden = false;
      });
    });
  }
  
  button.onclick = async () => {
    try {
      audio.muted = false;
      audio.volume = 0.7;
      await audio.play();
      button.hidden = true;
      status.textContent = "Now playing our little song ♡";
    } catch {
      status.textContent = "Please use the audio player's play button.";
    }
  };
}

async function load() {
  try {
    const res = await fetch("/api/content");
    if (!res.ok) throw new Error("Could not load content");

    const data = await res.json();
    const items = data.content || [];
    const settings = data.settings || {};

    renderLetters(items);
    renderHidden(items);
    renderScratch(items);
    renderBucketList(items.filter(x => x.type === "bucket"));
    renderTimeline(items);
    setupMusic(settings);

    document.title = (settings.site_title || "For My Puthi") + " ♡";
  } catch (error) {
    console.error(error);
    $("#lettersGrid").innerHTML =
      '<p class="empty-state">The website database is not connected yet. Please check the API setup ♡</p>';
    $("#hiddenGrid").innerHTML = '<p class="empty-state">Could not load notes ♡</p>';
    $("#scratchGrid").innerHTML = '<p class="empty-state">Could not load surprises ♡</p>';
    $("#bucketList").innerHTML = '<p class="empty-state">Could not load our dreams ♡</p>';
    $("#timeline").innerHTML = '<p class="empty-state">Could not load the timeline ♡</p>';
  }
}

load();
