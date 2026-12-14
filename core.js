const KEY = "stylelab_items_2026";
const SAVED_KEY = "stylelab_looks_2026";

const $ = id => document.getElementById(id);

const escapeHTML = value => String(value ?? "").replace(
  /[&<>"']/g,
  character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]
);

const colours = {
  black: "#343331",
  white: "#ede9e1",
  cream: "#e9dfcf",
  beige: "#c9b39c",
  brown: "#795b46",
  grey: "#97969a",
  blue: "#7d9bbd",
  navy: "#3d506b",
  pink: "#e3b4bf",
  red: "#b75a59",
  green: "#708b75",
  yellow: "#dfc469"
};

const neutral = new Set([
  "black",
  "white",
  "cream",
  "beige",
  "brown",
  "grey",
  "navy"
]);

const warm = new Set([
  "cream",
  "beige",
  "brown",
  "pink",
  "red",
  "yellow"
]);

const cool = new Set([
  "white",
  "grey",
  "blue",
  "navy",
  "green"
]);

const DEMO = [
  ["Ivory Cashmere Knit", "top", "cream", "winter", "minimal", 4, 2],
  ["White Poplin Shirt", "top", "white", "all-season", "classic", 2, 4],
  ["Black Cotton Tee", "top", "black", "summer", "minimal", 1, 2],
  ["Blue Striped Shirt", "top", "blue", "spring", "classic", 2, 3],
  ["Blush Silk Blouse", "top", "pink", "spring", "romantic", 2, 4],
  ["Chocolate Cardigan", "top", "brown", "autumn", "romantic", 3, 2],
  ["Black Tailored Trousers", "bottom", "black", "all-season", "classic", 3, 4],
  ["Straight-Leg Denim", "bottom", "blue", "all-season", "streetwear", 3, 2],
  ["Beige Wide-Leg Trousers", "bottom", "beige", "spring", "minimal", 2, 3],
  ["Grey Wool Skirt", "bottom", "grey", "winter", "romantic", 4, 3],
  ["Black Satin Skirt", "bottom", "black", "all-season", "romantic", 2, 4],
  ["Black Slip Dress", "dress", "black", "summer", "minimal", 1, 4],
  ["Navy Shirt Dress", "dress", "navy", "spring", "classic", 2, 3],
  ["Camel Wool Coat", "outerwear", "beige", "winter", "classic", 5, 4],
  ["Black Tailored Blazer", "outerwear", "black", "all-season", "classic", 3, 5],
  ["Cream Trench Coat", "outerwear", "cream", "autumn", "minimal", 3, 4],
  ["White Leather Trainers", "shoes", "white", "all-season", "streetwear", 2, 1],
  ["Black Leather Loafers", "shoes", "black", "all-season", "classic", 2, 4],
  ["Brown Ankle Boots", "shoes", "brown", "winter", "classic", 4, 3],
  ["Black Evening Heels", "shoes", "black", "all-season", "romantic", 2, 5]
].map((row, index) => ({
  id: `demo-${index}`,
  name: row[0],
  category: row[1],
  color: row[2],
  season: row[3],
  style: row[4],
  warmth: row[5],
  formality: row[6],
  image: "",
  demo: true
}));

function read(key) {
  try {
    const data = JSON.parse(
      localStorage.getItem(key) || "[]"
    );

    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

let items = read(KEY);
let saved = read(SAVED_KEY);
let results = [];
let photo = "";
let sourceFilename = "";
let editing = false;
let imageRequest = 0;
let toastTimer;
let secondLook = false;
let lastSelection = "";

function store(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch {
    notify("Browser storage is full. Try smaller photos.");
    return false;
  }
}

function notify(message) {
  const element = $("toast");

  element.textContent = message;
  element.classList.add("show");

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    element.classList.remove("show");
  }, 3000);
}

function page(name) {
  if (!$(name)) return;

  document.querySelectorAll(".page").forEach(section => {
    section.hidden = section.id !== name;
  });

  document.querySelectorAll(".nav-link").forEach(link => {
    link.classList.toggle(
      "active",
      link.dataset.page === name
    );
  });

  if (name === "wardrobe") drawWardrobe();
  if (name === "saved") drawSaved();
  if (name === "shop") generateShop();

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}

function textile(item) {
  const color = colours[item.color] || "#bdb2a8";

  return `
    <div class="garment" style="--garment:${color}">
      <div class="garment-shape ${escapeHTML(item.category)}"></div>

      <span class="garment-label">
        ${escapeHTML(item.category)}
      </span>
    </div>
  `;
}

function picture(item) {
  if (
    typeof item.image === "string" &&
    item.image.startsWith("data:image/")
  ) {
    return `
      <img
        src="${escapeHTML(item.image)}"
        alt="${escapeHTML(item.name)}"
      >
    `;
  }

  return textile(item);
}

function drawWardrobe() {
  const search = $("wardrobeSearch").value
    .trim()
    .toLowerCase();

  const category = $("categoryFilter").value;
  const season = $("seasonFilter").value;

  const filtered = items.filter(item => {
    const matchesSearch =
      `${item.name} ${item.color} ${item.style}`
        .toLowerCase()
        .includes(search);

    const matchesCategory =
      category === "all" ||
      item.category === category;

    const matchesSeason =
      season === "all" ||
      item.season === season ||
      item.season === "all-season";

    return matchesSearch && matchesCategory && matchesSeason;
  });

  $("itemCount").textContent = items.length;
  $("wardrobeEmpty").hidden = items.length > 0;

  $("wardrobeGrid").innerHTML = filtered.map(item => `
    <article class="wardrobe-card">
      <div class="wardrobe-photo">
        ${picture(item)}
      </div>

      <div class="wardrobe-info">
        <h3>${escapeHTML(item.name)}</h3>

        <p>
          ${escapeHTML(item.color)} ·
          ${escapeHTML(item.category)} ·
          ${escapeHTML(item.style)}
        </p>

        <div class="card-actions">
          <button data-edit="${escapeHTML(item.id)}">
            Edit
          </button>

          <button data-delete="${escapeHTML(item.id)}">
            Remove
          </button>
        </div>
      </div>
    </article>
  `).join("");

  if (items.length && !filtered.length) {
    $("wardrobeGrid").innerHTML = `
      <div class="empty-state">
        <h3>No matching clothing</h3>
        <p>Try changing the search or filters.</p>
      </div>
    `;
  }
}

function detectDetails(text) {
  const value = text.toLowerCase().replace(/[_-]/g, " ");

  const match = regex => regex.test(value);

  const categories = [
    [
      "outerwear",
      /\b(blazer|coat|jacket|trench|puffer|parka|bomber)\b|西装|外套|大衣|羽绒服|夹克/
    ],
    [
      "dress",
      /\b(dress|gown|sundress)\b|连衣裙/
    ],
    [
      "shoes",
      /\b(shoes?|sneakers?|trainers?|heels?|loafers?|boots?|sandals?|flats?)\b|鞋|靴/
    ],
    [
      "bottom",
      /\b(trousers?|pants?|jeans?|skirts?|shorts?|cargo)\b|裤|半身裙/
    ],
    [
      "top",
      /\b(shirt|blouse|tee|tshirt|sweater|knit|cardigan|hoodie|top|jumper|vest|cami)\b|衬衫|毛衣|上衣|针织|卫衣|背心|短袖/
    ]
  ];

  const colorRules = [
    ["black", /\bblack\b|黑/],
    ["cream", /\b(cream|ivory)\b|奶油|米白|象牙/],
    ["white", /\bwhite\b|白/],
    ["beige", /\b(beige|camel|khaki|tan)\b|卡其|驼色|米色/],
    ["brown", /\b(brown|chocolate|coffee)\b|棕|褐|咖啡/],
    ["grey", /\b(grey|gray|silver)\b|灰|银/],
    ["navy", /\bnavy\b|藏青|深蓝/],
    ["blue", /\b(blue|denim)\b|蓝/],
    ["pink", /\b(pink|blush|rose)\b|粉/],
    ["red", /\b(red|burgundy|ruby)\b|红/],
    ["green", /\b(green|sage|olive)\b|绿/],
    ["yellow", /\b(yellow|gold)\b|黄/]
  ];

  const category =
    categories.find(rule => match(rule[1]))?.[0] || null;

  const color =
    colorRules.find(rule => match(rule[1]))?.[0] || null;

  let season = "all-season";

  if (match(/\b(winter|wool|cashmere|puffer|down)\b|冬|羊毛|羊绒|羽绒/)) {
    season = "winter";
  } else if (match(/\b(summer|linen|shorts)\b|夏|亚麻|短裤/)) {
    season = "summer";
  } else if (match(/\b(autumn|fall|trench)\b|秋|风衣/)) {
    season = "autumn";
  } else if (match(/\bspring\b|春/)) {
    season = "spring";
  }

  let style = "minimal";

  if (match(/\b(blazer|tailored|loafers?|shirt|trench|formal|tweed)\b|西装|正装|衬衫/)) {
    style = "classic";
  } else if (match(/\b(hoodie|denim|jeans?|sneakers?|street|cargo|bomber)\b|卫衣|牛仔|运动鞋/)) {
    style = "streetwear";
  } else if (match(/\b(dress|silk|satin|blouse|floral|lace)\b|丝绸|缎面|碎花/)) {
    style = "romantic";
  }

  let warmth = {
    top: 2,
    bottom: 3,
    dress: 2,
    outerwear: 4,
    shoes: 2
  }[category] || 3;

  if (match(/\b(wool|cashmere|puffer|down)\b|羊毛|羊绒|羽绒/)) {
    warmth = 5;
  }

  if (match(/\b(linen|silk|shorts)\b|亚麻|真丝|短袖/)) {
    warmth = 1;
  }

  let formality = 3;

  if (match(/\b(blazer|formal|evening|heels|suit)\b|西装|礼服|高跟鞋/)) {
    formality = 5;
  } else if (match(/\b(shirt|trench|loafers?|tailored)\b|衬衫|风衣|乐福鞋/)) {
    formality = 4;
  } else if (match(/\b(tee|hoodie|sneakers?|jeans|shorts)\b|短袖|卫衣|运动鞋|牛仔/)) {
    formality = 2;
  }

  return {
    category,
    color,
    season,
    style,
    warmth,
    formality
  };
}

function applyDetection() {
  if (editing) return;

  const text =
    `${$("itemName").value.trim()} ${sourceFilename}`;

  if (!text.trim()) {
    $("autoDetectionText").textContent =
      "Enter a clothing name to suggest its details.";
    return;
  }

  const data = detectDetails(text);

  $("itemCategory").value = data.category || "top";
  $("itemColor").value = data.color || "black";
  $("itemSeason").value = data.season;
  $("itemStyle").value = data.style;
  $("itemWarmth").value = String(data.warmth);
  $("itemFormality").value = String(data.formality);

  $("autoDetectionText").textContent =
    data.category && data.color
      ? `Suggested: ${data.color} ${data.category} · ${data.season} · ${data.style}.`
      : "Some information is uncertain. Please review Advanced Settings.";
}

function modal(item = null) {
  $("itemForm").reset();
  $("advancedDetails").open = false;
  $("editingItemId").value = item?.id || "";

  $("modalTitle").textContent =
    item ? "Edit Clothing" : "Add Clothing";

  editing = Boolean(item);
  sourceFilename = "";
  photo = item?.image || "";

  if (item) {
    const values = {
      Name: item.name,
      Category: item.category,
      Color: item.color,
      Season: item.season,
      Style: item.style,
      Warmth: item.warmth,
      Formality: item.formality
    };

    for (const [field, value] of Object.entries(values)) {
      $("item" + field).value = value;
    }

    $("autoDetectionText").textContent =
      "Existing details preserved. Open Advanced Settings to edit.";
  } else {
    $("autoDetectionText").textContent =
      "Enter a clothing name to suggest its details.";
  }

  $("imagePreview").src = photo;
  $("imagePreview").hidden = !photo;
  $("itemModal").hidden = false;
  $("saveItemBtn").disabled = false;

  document.body.style.overflow = "hidden";
}

function closeModal() {
  $("itemModal").hidden = true;
  document.body.style.overflow = "";

  imageRequest++;
  photo = "";
  sourceFilename = "";
  editing = false;
}

function makePhoto(file) {
  return new Promise((resolve, reject) => {
    const allowed = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    if (!allowed.includes(file.type)) {
      reject(Error("Choose a JPG, PNG or WebP photo."));
      return;
    }

    if (file.size > 12000000) {
      reject(Error("Please choose a photo under 12 MB."));
      return;
    }

    const image = new Image();
    const url = URL.createObjectURL(file);

    image.onload = () => {
      URL.revokeObjectURL(url);

      const scale = Math.min(
        1,
        600 / image.width,
        720 / image.height
      );

      const canvas = document.createElement("canvas");

      canvas.width = Math.max(
        1,
        Math.round(image.width * scale)
      );

      canvas.height = Math.max(
        1,
        Math.round(image.height * scale)
      );

      const context = canvas.getContext("2d");

      context.fillStyle = "#ffffff";

      context.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
      );

      context.drawImage(
        image,
        0,
        0,
        canvas.width,
        canvas.height
      );

      let result = canvas.toDataURL("image/jpeg", 0.7);

      if (result.length > 350000) {
        const small = document.createElement("canvas");

        small.width = Math.max(
          1,
          Math.round(canvas.width * 0.65)
        );

        small.height = Math.max(
          1,
          Math.round(canvas.height * 0.65)
        );

        small.getContext("2d").drawImage(
          canvas,
          0,
          0,
          small.width,
          small.height
        );

        result = small.toDataURL("image/jpeg", 0.55);
      }

      if (result.length > 350000) {
        reject(Error("Photo is too large after compression."));
      } else {
        resolve(result);
      }
    };

    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(Error("The image could not be opened."));
    };

    image.src = url;
  });
}

function resetResults() {
  results = [];

  $("outfitResults").innerHTML = `
    <div class="empty-state inside">
      <h3>Wardrobe updated.</h3>
      <p>Generate new outfits to see your changes.</p>
    </div>
  `;

  $("resultsCount").textContent = "Ready to discover";
}

function saveItem(event) {
  event.preventDefault();

  const id = $("editingItemId").value ||
    `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

  const name = $("itemName").value.trim();

  if (!name) {
    notify("Please enter a clothing name.");
    return;
  }

  const item = {
    id,
    name,
    category: $("itemCategory").value,
    color: $("itemColor").value,
    season: $("itemSeason").value,
    style: $("itemStyle").value,
    warmth: Number($("itemWarmth").value),
    formality: Number($("itemFormality").value),
    image: photo,
    demo: false
  };

  const before = items.slice();

  const index = items.findIndex(
    existing => existing.id === id
  );

  if (index >= 0) {
    items[index] = item;
  } else {
    items.push(item);
  }

  if (!store(KEY, items)) {
    items = before;
    return;
  }

  closeModal();
  resetResults();
  drawSaved();
  page("wardrobe");

  notify(
    index >= 0
      ? "Clothing updated."
      : "Clothing added."
  );
}

function removeItem(id) {
  const item = items.find(existing => existing.id === id);

  if (!item || !confirm(`Remove ${item.name}?`)) {
    return;
  }

  const before = items.slice();

  items = items.filter(existing => existing.id !== id);

  if (!store(KEY, items)) {
    items = before;
    return;
  }

  saved = saved.filter(look =>
    Array.isArray(look.itemIds) &&
    !look.itemIds.includes(id)
  );

  store(SAVED_KEY, saved);

  resetResults();
  drawWardrobe();
  drawSaved();

  notify("Clothing removed.");
}

function addDemo() {
  const existing = new Set(items.map(item => item.id));

  const additions = DEMO.filter(
    item => !existing.has(item.id)
  );

  if (additions.length) {
    const before = items.slice();

    items = [...items, ...additions];

    if (!store(KEY, items)) {
      items = before;
      return;
    }

    resetResults();
  }

  page("wardrobe");

  notify(
    additions.length
      ? `${additions.length} demo pieces added.`
      : "Demo wardrobe is already loaded."
  );
}

function harmony(a, b) {
  if (a.color === b.color) return 92;

  if (neutral.has(a.color) && neutral.has(b.color)) {
    return 95;
  }

  if (neutral.has(a.color) || neutral.has(b.color)) {
    return 84;
  }

  if (warm.has(a.color) && warm.has(b.color)) {
    return 79;
  }

  if (cool.has(a.color) && cool.has(b.color)) {
    return 79;
  }

  return 48;
}

function targetWarmth(temperature) {
  if (temperature <= 4) return 5;
  if (temperature <= 12) return 4;
  if (temperature <= 19) return 3;
  if (temperature <= 26) return 2;

  return 1;
}

function scoreSet(set, preferences) {
  const pairs = [];

  for (let i = 0; i < set.length; i++) {
    for (let j = i + 1; j < set.length; j++) {
      pairs.push(harmony(set[i], set[j]));
    }
  }

  const colour = pairs.length
    ? pairs.reduce((a, b) => a + b, 0) / pairs.length
    : 75;

  const clothing = set.filter(
    item => item.category !== "shoes"
  );

  const warmth =
    clothing.reduce(
      (sum, item) => sum + item.warmth,
      0
    ) / clothing.length +
    (clothing.some(item => item.category === "outerwear")
      ? 0.7
      : 0);

  const weather = Math.max(
    0,
    100 - Math.abs(
      warmth - targetWarmth(preferences.temperature)
    ) * 24
  );

  const formality = {
    casual: 2,
    university: 2,
    work: 4,
    formal: 5,
    evening: 4,
    date: 4
  }[preferences.occasion] ?? 3;

  const occasion = set.reduce(
    (sum, item) =>
      sum + Math.max(
        0,
        100 - Math.abs(item.formality - formality) * 22
      ),
    0
  ) / set.length;

  const style = preferences.style === "any"
    ? 80
    : set.reduce(
        (sum, item) =>
          sum + (item.style === preferences.style ? 100 : 45),
        0
      ) / set.length;

  const presets = {
    balanced: [0.24, 0.28, 0.25, 0.23],
    comfort: [0.12, 0.54, 0.23, 0.11],
    style: [0.30, 0.12, 0.23, 0.35],
    explore: [0.16, 0.29, 0.26, 0.29]
  };

  const weights = presets[preferences.mode] || presets.balanced;

  const colourWeight = Math.max(
    0.05,
    weights[0] + (preferences.colourWeight - 50) / 500
  );

  const totalWeight =
    colourWeight + weights[1] + weights[2] + weights[3];

  const novelty = preferences.mode === "explore"
    ? Math.max(0, 100 - style) * 0.18
    : 0;

  const total = Math.round(
    Math.min(
      100,
      (
        colour * colourWeight +
        weather * weights[1] +
        occasion * weights[2] +
        style * weights[3]
      ) / totalWeight + novelty
    )
  );

  return {
    total,
    colour: Math.round(colour),
    weather: Math.round(weather),
    occasion: Math.round(occasion),
    style: Math.round(style)
  };
}

function assemble(preferences) {
  const tops = items.filter(item => item.category === "top");
  const bottoms = items.filter(item => item.category === "bottom");
  const dresses = items.filter(item => item.category === "dress");
  const coats = items.filter(item => item.category === "outerwear");
  const shoes = items.filter(item => item.category === "shoes");

  const bases = [];

  for (const top of tops) {
    for (const bottom of bottoms) {
      bases.push([top, bottom]);
    }
  }

  for (const dress of dresses) {
    bases.push([dress]);
  }

  const outerwear =
    preferences.temperature < 13 && coats.length
      ? coats
      : [null, ...coats];

  const footwear = shoes.length ? shoes : [null];

  const options = [];

  for (const base of bases) {
    for (const coat of outerwear) {
      for (const shoe of footwear) {
        const group = [...base, coat, shoe].filter(Boolean);

        options.push({
          id: group.map(item => item.id).sort().join("|"),
          itemIds: group.map(item => item.id),
          ...scoreSet(group, preferences)
        });
      }
    }
  }

  options.sort(
    (a, b) => b.total - a.total || a.id.localeCompare(b.id)
  );

  const chosen = [];
  const used = new Set();

  for (const option of options) {
    const unseen = option.itemIds.filter(
      id => !used.has(id)
    ).length;

    if (
      !chosen.length ||
      unseen >= Math.min(2, option.itemIds.length)
    ) {
      chosen.push(option);

      option.itemIds.forEach(id => used.add(id));
    }

    if (chosen.length === 6) break;
  }

  for (const option of options) {
    if (chosen.length >= 6) break;

    if (!chosen.some(existing => existing.id === option.id)) {
      chosen.push(option);
    }
  }

  return chosen;
}

function isSaved(id) {
  return saved.some(look => look.id === id);
}

function outfitHTML(outfit) {
  const clothes = outfit.itemIds
    .map(id => items.find(item => item.id === id))
    .filter(Boolean);

  if (!clothes.length) return "";

  const title = clothes
    .slice(0, 2)
    .map(item => item.name)
    .join(" + ");

  const selected = isSaved(outfit.id);

  return `
    <article class="outfit-card">
      <div class="outfit-board">
        ${clothes.map(item => `
          <div class="outfit-piece">
            ${picture(item)}
          </div>
        `).join("")}
      </div>

      <div class="outfit-info">
        <div class="outfit-score">
          ${outfit.total}<small>/100</small>
        </div>

        <h3>${escapeHTML(title)}</h3>

        <p>
          ${clothes.map(item =>
            escapeHTML(item.name)
          ).join(" · ")}
        </p>

        <details class="score-details">
          <summary>Why this outfit?</summary>

          <div>Weather suitability: ${outfit.weather}/100</div>
          <div>Occasion suitability: ${outfit.occasion}/100</div>
          <div>Colour harmony: ${outfit.colour}/100</div>
          <div>Style preference: ${outfit.style}/100</div>

          <p>
            These experimental scores reflect your selected preferences.
          </p>
        </details>

        <div class="outfit-actions">
          <button
            class="${selected ? "is-saved" : ""}"
            data-toggle-save="${escapeHTML(outfit.id)}"
            aria-pressed="${selected}"
          >
            <span class="heart-icon">
              ${selected ? "♥" : "♡"}
            </span>

            ${selected
              ? "Saved — Click to Remove"
              : "Save This Look"}
          </button>
        </div>
      </div>
    </article>
  `;
}

function renderResults() {
  $("outfitResults").innerHTML = results.length
    ? results.map(outfitHTML).join("")
    : `
      <div class="empty-state inside">
        <h3>Let's build your wardrobe.</h3>

        <p>
          Add a dress, or a top and bottom,
          to receive recommendations.
        </p>

        <button class="btn dark" data-page="wardrobe">
          Open Wardrobe
        </button>
      </div>
    `;
}

function generate() {
  const preferences = {
    temperature: Number($("temperatureInput").value),
    occasion: $("occasionInput").value,
    style: $("styleInput").value,
    mode: $("recommendationMode").value,
    colourWeight: Number($("colourWeight").value)
  };

  if (
    $("temperatureInput").value.trim() === "" ||
    !Number.isFinite(preferences.temperature) ||
    preferences.temperature < -20 ||
    preferences.temperature > 50
  ) {
    notify("Enter a temperature between -20 and 50°C.");
    return;
  }

  results = assemble(preferences);

  $("resultsCount").textContent =
    `${results.length} suggested looks`;

  renderResults();

  notify(
    results.length
      ? "Your outfits are ready."
      : "More clothing is needed."
  );
}

function updateSavedCount() {
  $("savedCount").textContent =
    saved.length ? `(${saved.length})` : "";
}

function toggleSaved(id) {
  const outfit =
    results.find(look => look.id === id) ||
    saved.find(look => look.id === id);

  if (!outfit) return;

  const previous = saved.slice();
  const selected = isSaved(id);

  if (selected) {
    saved = saved.filter(look => look.id !== id);
  } else {
    saved.push({ ...outfit });
  }

  if (!store(SAVED_KEY, saved)) {
    saved = previous;
    return;
  }

  updateSavedCount();
  renderResults();
  drawSaved();

  notify(
    selected
      ? "Look removed from saved."
      : "Look saved."
  );
}

function drawSaved() {
  const valid = saved.filter(look =>
    Array.isArray(look.itemIds) &&
    look.itemIds.every(id =>
      items.some(item => item.id === id)
    )
  );

  if (valid.length !== saved.length) {
    saved = valid;
    store(SAVED_KEY, saved);
  }

  updateSavedCount();

  $("savedEmpty").hidden = valid.length > 0;

  $("savedLooksGrid").innerHTML =
    valid.map(outfitHTML).join("");
}

const SHOP_OCCASIONS = {
  university: {
    name: "University",
    description:
      "Comfortable, practical styling for lectures, campus and everyday movement."
  },
  date: {
    name: "Date Night",
    description:
      "Expressive details and considered silhouettes for an evening out."
  },
  work: {
    name: "Work",
    description:
      "Polished pieces for internships, offices and smart-casual working environments."
  },
  formal: {
    name: "Formal Event",
    description:
      "An elevated look for celebrations, ceremonies and special occasions."
  }
};

const SHOP_STYLES = {
  minimal: {
    name: "Minimal",
    explanation:
      "Clean silhouettes and a restrained colour palette create an understated look."
  },
  classic: {
    name: "Classic",
    explanation:
      "Structured shapes and timeless details bring elegance to everyday dressing."
  },
  romantic: {
    name: "Romantic",
    explanation:
      "Soft textures and delicate details create a gentle, expressive aesthetic."
  },
  streetwear: {
    name: "Streetwear",
    explanation:
      "Relaxed proportions and contemporary essentials combine style with practicality."
  }
};

const SHOP_BUDGETS = {
  under100: {
    name: "Under £100",
    prices: [27, 18, 29, 24]
  },
  "100to250": {
    name: "£100–£250",
    prices: [65, 34, 49, 52]
  },
  "250to500": {
    name: "£250–£500",
    prices: [128, 68, 112, 92]
  },
  over500: {
    name: "£500+",
    prices: [245, 145, 210, 170]
  }
};

const PIECES = {
  "work-blazer": "Grey Tailored Blazer",
  "work-blouse": "White Rayon Blouse",
  "work-trousers": "Black Smart Trousers",
  "work-loafers": "Black Leather Loafers",

  "university-hoodie": "Grey Zip Through Hoodie",
  "university-tshirt": "White Cotton T-Shirt",
  "university-jeans": "Blue Wide Leg Jeans",
  "university-trainers": "White Low Top Trainers",

  "date-cardigan": "Ivory Cropped Cardigan",
  "date-cami": "Pink Lace Camisole",
  "date-skirt": "Black Satin Midi Skirt",
  "date-heels": "Black Strappy Sandals",

  "formal-blazer": "Black Longline Blazer",
  "formal-blouse": "Ivory Satin Shirt",
  "formal-trousers": "Black Wide Leg Trousers",
  "formal-heels": "Black Pointed Court Shoes",

  trench: "Beige Trench Coat",
  stripe: "Blue Striped Shirt",
  pleat: "Grey Pleated Skirt",
  flats: "Pink Ballet Flats",
  berry: "Burgundy Bomber Jacket",
  knit: "Black Sleeveless Knit Top",
  silver: "Silver Satin Maxi Skirt",

  denim: "Light Blue Denim Jacket",
  tweed: "Ivory Boucle Jacket",
  navy: "Navy Double Breasted Blazer",
  sage: "Sage Green Wrap Jumper",
  rose: "Pink Tie Neck Blouse",
  cream: "Ivory Wide Leg Trousers",
  cargo: "Olive Cargo Trousers",
  boots: "Brown Ankle Boots",
  ruby: "Burgundy Slingback Heels"
};

const LOOKS = {
  university: {
    minimal: [
      {
        title: "Library Hour",
        items: [
          "trench",
          "university-tshirt",
          "work-trousers",
          "university-trainers"
        ]
      },
      {
        title: "Quiet Morning",
        items: [
          "denim",
          "knit",
          "cream",
          "work-loafers"
        ]
      }
    ],

    classic: [
      {
        title: "The Quad",
        items: [
          "work-blazer",
          "stripe",
          "pleat",
          "work-loafers"
        ]
      },
      {
        title: "Reading Week",
        items: [
          "navy",
          "work-blouse",
          "university-jeans",
          "boots"
        ]
      }
    ],

    romantic: [
      {
        title: "Coffee Break",
        items: [
          "date-cardigan",
          "university-tshirt",
          "university-jeans",
          "flats"
        ]
      },
      {
        title: "Garden Study",
        items: [
          "denim",
          "sage",
          "pleat",
          "flats"
        ]
      }
    ],

    streetwear: [
      {
        title: "Between Lectures",
        items: [
          "university-hoodie",
          "university-tshirt",
          "university-jeans",
          "university-trainers"
        ]
      },
      {
        title: "Campus Radio",
        items: [
          "berry",
          "university-tshirt",
          "cargo",
          "boots"
        ]
      }
    ]
  },

  date: {
    minimal: [
      {
        title: "Gallery Late",
        items: [
          "formal-blazer",
          "knit",
          "date-skirt",
          "date-heels"
        ]
      },
      {
        title: "Sunday Brunch",
        items: [
          "trench",
          "sage",
          "cream",
          "flats"
        ]
      }
    ],

    classic: [
      {
        title: "Table for Two",
        items: [
          "trench",
          "formal-blouse",
          "university-jeans",
          "formal-heels"
        ]
      },
      {
        title: "The Wine Bar",
        items: [
          "navy",
          "work-blouse",
          "date-skirt",
          "ruby"
        ]
      }
    ],

    romantic: [
      {
        title: "Blush Hour",
        items: [
          "date-cardigan",
          "date-cami",
          "date-skirt",
          "date-heels"
        ]
      },
      {
        title: "Rose Garden",
        items: [
          "tweed",
          "rose",
          "silver",
          "flats"
        ]
      }
    ],

    streetwear: [
      {
        title: "Late Show",
        items: [
          "berry",
          "knit",
          "university-jeans",
          "university-trainers"
        ]
      },
      {
        title: "Record Store",
        items: [
          "denim",
          "date-cami",
          "cargo",
          "boots"
        ]
      }
    ]
  },

  work: {
    minimal: [
      {
        title: "The Modern Edit",
        items: [
          "work-blazer",
          "work-blouse",
          "work-trousers",
          "work-loafers"
        ]
      },
      {
        title: "Clean Lines",
        items: [
          "work-blazer",
          "knit",
          "cream",
          "boots"
        ]
      }
    ],

    classic: [
      {
        title: "Nine to Five",
        items: [
          "trench",
          "stripe",
          "formal-trousers",
          "work-loafers"
        ]
      },
      {
        title: "Client Meeting",
        items: [
          "navy",
          "formal-blouse",
          "work-trousers",
          "ruby"
        ]
      }
    ],

    romantic: [
      {
        title: "Soft Focus",
        items: [
          "date-cardigan",
          "work-blouse",
          "date-skirt",
          "flats"
        ]
      },
      {
        title: "Tea at Three",
        items: [
          "tweed",
          "rose",
          "cream",
          "formal-heels"
        ]
      }
    ],

    streetwear: [
      {
        title: "Studio Friday",
        items: [
          "work-blazer",
          "university-tshirt",
          "formal-trousers",
          "university-trainers"
        ]
      },
      {
        title: "Creative Office",
        items: [
          "navy",
          "university-tshirt",
          "university-jeans",
          "boots"
        ]
      }
    ]
  },

  formal: {
    minimal: [
      {
        title: "After Dark",
        items: [
          "formal-blazer",
          "knit",
          "formal-trousers",
          "date-heels"
        ]
      },
      {
        title: "Ivory Light",
        items: [
          "tweed",
          "knit",
          "cream",
          "formal-heels"
        ]
      }
    ],

    classic: [
      {
        title: "Black Tie",
        items: [
          "formal-blazer",
          "formal-blouse",
          "formal-trousers",
          "formal-heels"
        ]
      },
      {
        title: "Evening Reception",
        items: [
          "navy",
          "rose",
          "date-skirt",
          "ruby"
        ]
      }
    ],

    romantic: [
      {
        title: "Moonlight",
        items: [
          "date-cardigan",
          "date-cami",
          "silver",
          "date-heels"
        ]
      },
      {
        title: "Winter Ball",
        items: [
          "tweed",
          "formal-blouse",
          "silver",
          "ruby"
        ]
      }
    ],

    streetwear: [
      {
        title: "Opening Night",
        items: [
          "berry",
          "knit",
          "silver",
          "formal-heels"
        ]
      },
      {
        title: "Fashion Week",
        items: [
          "formal-blazer",
          "date-cami",
          "cream",
          "ruby"
        ]
      }
    ]
  }
};

const MS = "https://www.marksandspencer.com/";
const NEXT = "https://www.next.co.uk/";
const HM = "https://www2.hm.com/en_gb/";
const JOHN = "https://www.johnlewis.com/";
const PRIMARK = "https://www.primark.com/en-gb/p/";

const REFERENCES = {
  "work-blazer": {
    brand: "UNIQLO",
    price: 69.90,
    availability: "sold-out",
    url: "https://www.uniqlo.com/uk/en/products/E460904-000/00"
  },

  "work-blouse": {
    brand: "UNIQLO",
    price: 29.90,
    availability: "unverified",
    url: "https://www.uniqlo.com/uk/en/products/E479071-000/00?colorDisplayCode=00"
  },

  "work-trousers": {
    brand: "UNIQLO",
    price: 34.90,
    availability: "unverified",
    url: "https://www.uniqlo.com/uk/en/products/E487959-000/00?colorDisplayCode=09"
  },

  "work-loafers": {
    brand: "M&S",
    price: 56,
    availability: "sold-out",
    url: MS + "leather-slip-on-flat-loafers/p/clp60715956"
  },

  "university-hoodie": {
    brand: "Primark",
    price: 14,
    availability: "unverified",
    url: PRIMARK + "borg-lined-zip-through-hoodie-grey-marl-991188160720"
  },

  "university-tshirt": {
    brand: "Primark",
    price: 5,
    availability: "unverified",
    url: PRIMARK + "ultimate-cotton-crew-neck-tee-white-991170602002"
  },

  "university-jeans": {
    brand: "Primark",
    price: 16,
    availability: "unverified",
    url: PRIMARK + "cotton-rich-denim-wide-leg-jeans-mid-blue-991179777510"
  },

  "university-trainers": {
    brand: "Primark",
    price: 10,
    availability: "unverified",
    url: PRIMARK + "classic-low-top-trainers-white-991195898002"
  },

  "date-cardigan": {
    brand: "M&S",
    price: 30,
    availability: "unverified",
    url: MS + "air-yarn-collared-relaxed-cropped-cardigan/p/clp61226121?color=IVORY"
  },

  "date-cami": {
    brand: "Mint Velvet at Next",
    price: 35,
    availability: "unverified",
    url: NEXT + "style/sv053850/y77590"
  },

  "date-skirt": {
    brand: "M&S",
    price: 45,
    availability: "unverified",
    url: MS + "satin-textured-midi-slip-skirt/p/clp61279661"
  },

  "date-heels": {
    brand: "M&S",
    price: 40,
    availability: "unverified",
    url: MS + "stiletto-heel-peep-toe-slingback-sandals/p/clp61265382?color=BLACK"
  },

  "formal-blazer": {
    brand: "Sosandar at M&S",
    price: 85,
    availability: "unverified",
    url: MS + "tailored-fit-longline-blazer/p/clp23112258"
  },

  "formal-blouse": {
    brand: "M&S",
    price: 28,
    availability: "unverified",
    url: MS + "satin-collared-button-through-shirt/p/clp61229705?color=IVORY"
  },

  "formal-trousers": {
    brand: "Jigsaw at M&S",
    price: 189,
    availability: "unverified",
    url: MS + "wool-blend-high-waisted-wide-leg-trousers/p/clp23113334?color=BLACK"
  },

  "formal-heels": {
    brand: "Jones Bootmaker at M&S",
    price: 99,
    availability: "unverified",
    url: MS + "leather-pointed-toe-slim-heel-court-shoes/p/clp23113712"
  }
};

const STYLE_REFERENCES = {
  trench: NEXT + "style/ls447223/e88181",
  stripe: NEXT + "style/su820983/h86287",
  pleat: NEXT + "style/su850591/h99750",
  flats: NEXT + "shop/womens/footwear/f/colour-pink-style-ballerina",
  berry: "https://www.asos.com/asos-design/asos-design-faux-leather-bomber-jacket-in-burgundy/prd/208759516",
  knit: NEXT + "style/su884949/g05584",
  silver: NEXT + "shop/womens/clothing/skirts/f/colour-silver-length-maxi"
};

const RETAILERS = [
  {
    name: "H&M",
    level: 0,
    occasions: ["university", "date"],
    categories: ["Outerwear", "Top"],
    description: "Affordable everyday essentials",
    search: HM + "search-results.html?q="
  },
  {
    name: "ASOS",
    level: 0,
    occasions: ["university", "date"],
    categories: ["Bottom", "Shoes"],
    description: "Contemporary fashion and variety",
    search: "https://www.asos.com/search/?q="
  },
  {
    name: "Next",
    level: 1,
    occasions: ["university", "work"],
    categories: ["Top", "Shoes"],
    description: "Versatile everyday pieces",
    search: NEXT + "search?w="
  },
  {
    name: "M&S",
    level: 1,
    occasions: ["work", "formal"],
    categories: ["Outerwear", "Bottom"],
    description: "Classic tailoring and practical comfort",
    search: MS + "l/search?searchTerm="
  },
  {
    name: "John Lewis",
    level: 2,
    occasions: ["work", "formal"],
    categories: ["Top", "Shoes"],
    description: "Considered designs across multiple brands",
    search: JOHN + "search?search-term="
  },
  {
    name: "COS",
    level: 2,
    occasions: ["university", "work"],
    categories: ["Top", "Bottom"],
    description: "Modern silhouettes and minimal design",
    search: "https://www.cos.com/en-gb/search?q="
  },
  {
    name: "Reiss",
    level: 3,
    occasions: ["date", "formal"],
    categories: ["Outerwear", "Bottom"],
    description: "Refined tailoring and occasionwear",
    search: "https://www.reiss.com/search?w="
  },
  {
    name: "Sandro",
    level: 3,
    occasions: ["date", "formal"],
    categories: ["Top", "Shoes"],
    description: "Contemporary Parisian styling",
    search: "https://uk.sandro-paris.com/en/search?q="
  }
];

const COLLECTIONS = {
  "university-hoodie": {
    "H&M": HM + "ladies/shop-by-product/hoodies-sweatshirts/hoodies.html",
    "Next": NEXT + "shop/womens/clothing/sweatshirts-and-hoodies/hoodies/f/colour-grey"
  },

  "university-tshirt": {
    "H&M": HM + "ladies/shop-by-product/tops/t-shirts.html?colorWithNames=white_ffffff",
    "Next": NEXT + "shop/womens/clothing/tops/t-shirts"
  },

  "university-jeans": {
    "H&M": HM + "ladies/shop-by-product/jeans/wide-leg.html",
    "Next": NEXT + "shop/womens/clothing/jeans/f/style-wideleg"
  },

  "university-trainers": {
    "H&M": HM + "ladies/shoes/trainers.html?colorWithNames=white_ffffff",
    "Next": NEXT + "shop/womens/footwear/trainers/f/colour-white"
  },

  "work-blazer": {
    "M&S": MS + "l/women/coats-and-jackets/blazers",
    "Next": NEXT + "shop/womens/clothing/coats-and-jackets/f/style-blazer",
    "John Lewis": JOHN + "browse/women/womens-coats-jackets/blazers/_/N-flvZ1z0roxi"
  },

  "work-blouse": {
    "Next": NEXT + "shop/womens/clothing/tops/blouses/f/colour-white",
    "M&S": MS + "l/women/tops/shirts-and-blouses/fs5/white",
    "John Lewis": JOHN + "browse/women/womens-shirts-tops/white/blouse/_/N-fm4Z1z141c2Z1z0rouy"
  },

  "work-trousers": {
    "M&S": MS + "l/women/trousers/fs5/tailored-fit",
    "Next": NEXT + "shop/womens/clothing/f/colour-black-pattern-plain-style-tailored",
    "COS": "https://www.cos.com/en-gb/women/trousers/black"
  },

  "work-loafers": {
    "Next": NEXT + "shop/womens/footwear/f/colour-black-material-leather-style-loafer",
    "M&S": MS + "l/women/shoes/loafers/fs5/leather",
    "John Lewis": JOHN + "browse/women/womens-shoes-boots-trainers/black/loafers/leather/_/N-fk6Z1z141fuZ1z04iqkZ1z0rodq"
  }
};

const BUDGET_LEVELS = {
  under100: 0,
  "100to250": 1,
  "250to500": 2,
  over500: 3
};

const SHOP_CATEGORIES = [
  "Outerwear",
  "Top",
  "Bottom",
  "Shoes"
];

function money(value) {
  return `£${Number(value).toFixed(2)}`;
}

function shopSelections() {
  return {
    occasion: document.querySelector(
      'input[name="shopOccasion"]:checked'
    )?.value || "work",

    budget: document.querySelector(
      'input[name="shopBudget"]:checked'
    )?.value || "100to250",

    style: document.querySelector(
      'input[name="shopStyle"]:checked'
    )?.value || "minimal"
  };
}

function recommendRetailers(selection, key, category) {
  const tier = BUDGET_LEVELS[selection.budget];

  return RETAILERS.map(retailer => {
    const gap = Math.abs(retailer.level - tier);

    const occasionMatch =
      retailer.occasions.includes(selection.occasion);

    const categoryMatch =
      retailer.categories.includes(category);

    const score =
      10 - gap * 4 +
      (occasionMatch ? 3 : 0) +
      (categoryMatch ? 2 : 0);

    const reasons = [];

    if (gap === 0) reasons.push("Budget match");

    if (occasionMatch) reasons.push("Occasion match");

    if (categoryMatch) reasons.push("Category match");

    const collection = COLLECTIONS[key]?.[retailer.name];

    const searchTerm = encodeURIComponent(
      `women ${PIECES[key]}`
    );

    return {
      ...retailer,
      score,
      priceLevel: "£".repeat(retailer.level + 1),
      reason: reasons.join(" · ") || "Explore another price range",
      url: collection || retailer.search + searchTerm,
      destination: collection
        ? "Browse collection"
        : "Search retailer"
    };
  })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
}

function createShoppingLook(selection) {
  const { occasion, style, budget } = selection;

  const filter = `${occasion}|${style}|${budget}`;

  if (filter !== lastSelection) {
    secondLook = false;
    lastSelection = filter;
  }

  const selected = LOOKS[occasion][style][
    secondLook ? 1 : 0
  ];

  const plan = SHOP_BUDGETS[budget];

  const featured =
    !secondLook &&
    (
      (
        occasion === "university" &&
        style === "streetwear" &&
        budget === "under100"
      ) ||
      (
        occasion === "date" &&
        style === "romantic" &&
        budget === "100to250"
      ) ||
      (
        occasion === "work" &&
        style === "minimal" &&
        budget === "100to250"
      ) ||
      (
        occasion === "formal" &&
        style === "classic" &&
        budget === "250to500"
      )
    );

  const products = selected.items.map((key, index) => {
    const reference = REFERENCES[key];

    const category = SHOP_CATEGORIES[index];

    const options = recommendRetailers(
      selection,
      key,
      category
    );

    return {
      key,
      name: PIECES[key],
      image: `images/products/${key}.png`,
      category,
      brand: featured
        ? reference.brand
        : options[0].name,

      price: featured
        ? reference.price
        : plan.prices[index],

      url: featured
        ? reference.url
        : options[0].url,

      availability: featured
        ? reference.availability
        : "suggestion",

      example: featured
        ? null
        : reference?.url || STYLE_REFERENCES[key],

      options
    };
  });

  const total = products.reduce(
    (sum, product) => sum + product.price,
    0
  );

  const unavailable = products.filter(
    product => product.availability === "sold-out"
  ).length;

  return {
    title: selected.title,
    occasion: SHOP_OCCASIONS[occasion],
    style: SHOP_STYLES[style],
    budget: plan,
    products,
    total,
    featured,
    unavailable
  };
}

function shoppingPhotosHTML(products) {
  return `
    <div class="shop-photo-grid">
      ${products.map(product => `
        <article class="shop-photo-card">
          <div class="shop-photo-frame">
            <img
              src="${escapeHTML(product.image)}"
              alt="${escapeHTML(product.name)} styling illustration"
              loading="lazy"
            >
          </div>

          <div class="shop-photo-caption">
            <span>
              ${escapeHTML(product.category)}
            </span>

            <strong>
              ${escapeHTML(product.name)}
            </strong>

            <small>
              ${escapeHTML(product.brand)}
            </small>
          </div>
        </article>
      `).join("")}
    </div>
  `;
}

function availabilityHTML(product) {
  if (product.availability === "suggestion") {
    return `
      <span class="stock-label stock-suggestion">
        Suggested spending allocation
      </span>
    `;
  }

  const soldOut = product.availability === "sold-out";

  return `
    <span class="stock-label ${
      soldOut ? "stock-unavailable" : "stock-unverified"
    }">
      <span class="stock-dot" aria-hidden="true"></span>

      ${soldOut
        ? "Out of Stock at Last Check"
        : "Availability Not Verified"}
    </span>
  `;
}

function shoppingProductHTML(product, index, featured) {
  const soldOut = product.availability === "sold-out";

  const linkLabel = featured
    ? soldOut
      ? "Original Product ↗"
      : "View Product ↗"
    : `Explore ${product.brand} ↗`;

  return `
    <div class="shop-product">
      <div class="shop-product-information">
        <h4>${escapeHTML(product.name)}</h4>

        <p>${escapeHTML(product.brand)}</p>

        <p>${escapeHTML(product.category)}</p>

        ${availabilityHTML(product)}
      </div>

      <div class="shop-product-side">
        <strong>${money(product.price)}</strong>

        <small class="shop-price-note">
          ${featured ? "Reference price" : "Suggested budget"}
        </small>

        <div class="shop-purchase-actions">
          <a
            href="${escapeHTML(product.url)}"
            target="_blank"
            rel="noopener noreferrer"
            class="shop-original-link"
          >
            ${escapeHTML(linkLabel)}
          </a>

          ${product.example
            ? `
              <a
                href="${escapeHTML(product.example)}"
                target="_blank"
                rel="noopener noreferrer"
                class="shop-original-link"
              >
                Style Reference ↗
              </a>
            `
            : ""}

          <button
            type="button"
            class="shop-alternative-link"
            data-retailer-choice="${index}"
            aria-haspopup="dialog"
          >
            Find Alternatives ↗
          </button>
        </div>
      </div>
    </div>
  `;
}

function shoppingNoticeHTML(look) {
  if (!look.featured) {
    return `
      <div class="shop-stock-notice">
        <div class="stock-notice-icon">i</div>

        <div>
          <strong>Personalised budget plan</strong>

          <p>
            These amounts are suggested spending allocations.
            Actual retailer prices may vary.
          </p>
        </div>
      </div>
    `;
  }

  if (look.unavailable > 0) {
    return `
      <div class="shop-stock-notice">
        <div class="stock-notice-icon">i</div>

        <div>
          <strong>
            ${look.unavailable} items were out of stock
            at the last check.
          </strong>

          <p>
            Explore similar pieces using Find Alternatives.
            Check the retailer's website for current availability.
          </p>
        </div>
      </div>
    `;
  }

  return `
    <div class="shop-stock-notice">
      <div class="stock-notice-icon">i</div>

      <div>
        <strong>Check availability before purchasing.</strong>

        <p>
          Product prices and availability may change.
        </p>
      </div>
    </div>
  `;
}

function shoppingLookHTML(look) {
  return `
    <article class="shop-look">
      <div class="shop-look-heading">
        <p class="eyebrow">
          ${escapeHTML(look.occasion.name)} /
          ${escapeHTML(look.style.name)} /
          ${escapeHTML(look.budget.name)}
        </p>

        <span class="shop-badge">
          ${look.featured
            ? "FEATURED PRODUCT EDIT"
            : "PERSONALISED STYLE INSPIRATION"}
        </span>

        <h3 aria-live="polite">
          ${escapeHTML(look.title)}
        </h3>

        <div class="look-switch">
          <span>
            Look ${secondLook ? 2 : 1} of 2
          </span>

          <button
            type="button"
            data-next-look
          >
            ${secondLook
              ? "← Back to first look"
              : "Try another look →"}
          </button>
        </div>

        <p>
          ${escapeHTML(look.style.explanation)}
          ${escapeHTML(look.occasion.description)}
        </p>
      </div>

      ${shoppingPhotosHTML(look.products)}

      <div class="shop-total">
        <div>
          <span>
            ${look.featured
              ? "Reference Outfit Total"
              : "Planned Outfit Budget"}
          </span>

          <p class="fine-print">
            ${escapeHTML(look.budget.name)}
          </p>
        </div>

        <strong>
          ${money(look.total)}
        </strong>
      </div>

      ${shoppingNoticeHTML(look)}

      <div class="shop-product-list">
        ${look.products.map((product, index) =>
          shoppingProductHTML(product, index, look.featured)
        ).join("")}
      </div>

      <div class="shop-disclosure">
        <p>
          AI-generated styling illustrations may differ from
          the actual products. Retailer recommendations use
          estimated price ranges, occasion and clothing category.
          Reference prices include all listed pieces.
          StyleLab does not monitor live inventory.
          Please confirm prices, colours, sizes and availability
          directly with retailers.
        </p>
      </div>
    </article>
  `;
}

function generateShop() {
  const selection = shopSelections();
  const look = createShoppingLook(selection);

  $("shopResultType").textContent = look.featured
    ? "Featured product selection"
    : "Personalised styling plan";

  $("shopResults").innerHTML = shoppingLookHTML(look);
}

function installShoppingStyles() {
  const style = document.createElement("style");

  style.id = "stylelab-shopping-styles";

  style.textContent = `
    .shop-photo-frame {
      background: #ffffff;
      overflow: hidden;
    }

    .shop-photo-frame img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: contain;
      background: #ffffff;
      transition: transform 0.4s ease;
    }

    .shop-photo-card:hover .shop-photo-frame img {
      transform: scale(1.035);
    }

    .look-switch {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 16px;
      margin: 20px 0;
    }

    .look-switch span {
      color: #807364;
      font-size: 12px;
      letter-spacing: 0.5px;
    }

    .look-switch button {
      padding: 12px 20px;
      border: 1px solid #302e2a;
      border-radius: 30px;
      background: #302e2a;
      color: #ffffff;
      font-family: inherit;
      font-size: 13px;
      cursor: pointer;
      transition: all 0.25s ease;
    }

    .look-switch button:hover {
      background: #f5f1eb;
      color: #302e2a;
      transform: translateY(-2px);
    }

    .shop-product .stock-label {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      width: fit-content;
      max-width: 100%;
      padding: 6px 11px;
      border-radius: 20px;
      font-family: inherit;
      font-size: 11px;
      font-weight: 500;
      line-height: 1.4;
      margin-top: 10px;
      text-transform: none;
      box-sizing: border-box;
    }

    .stock-unavailable {
      background: #f3e6e3;
      color: #874b43;
    }

    .stock-unverified {
      background: #eeeae3;
      color: #665e52;
    }

    .stock-suggestion {
      background: #e9eee8;
      color: #53614e;
    }

    .stock-label .stock-dot {
      display: inline-block;
      width: 5px;
      height: 5px;
      min-width: 5px;
      border-radius: 50%;
      background: currentColor;
    }

    .shop-product-information {
      min-width: 0;
    }

    .shop-product .shop-product-side {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 5px;
      min-width: 0;
    }

    .shop-product .shop-price-note {
      color: #796f65;
      font-size: 11px;
      line-height: 1.5;
      font-weight: 400;
    }

    .shop-purchase-actions {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 10px;
      margin-top: 10px;
    }

    .shop-product .shop-product-side .shop-original-link {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 0;
      margin: 0;
      background: transparent;
      border: none;
      border-radius: 0;
      color: #645d55;
      font-family: inherit;
      font-size: 12px;
      font-weight: 500;
      line-height: 1.5;
      text-decoration: underline;
      text-underline-offset: 4px;
      letter-spacing: 0;
      text-transform: none;
      transition: color 0.2s ease;
    }

    .shop-product .shop-original-link:hover {
      color: #181714;
    }

    .shop-product .shop-alternative-link {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: fit-content;
      max-width: 100%;
      padding: 11px 17px;
      margin: 0;
      box-sizing: border-box;
      border-radius: 24px;
      border: 1px solid #34332f;
      background: #34332f;
      color: #ffffff;
      font-family: inherit;
      font-size: 12px;
      line-height: 1.4;
      font-weight: 500;
      text-decoration: none;
      text-transform: none;
      text-align: center;
      cursor: pointer;
      transition: all 0.25s ease;
    }

    .shop-product .shop-alternative-link:hover {
      background: #f5f1eb;
      color: #34332f;
      transform: translateY(-2px);
    }

    .shop-stock-notice {
      display: flex;
      align-items: flex-start;
      gap: 14px;
      padding: 20px 22px;
      margin: 20px 0 24px;
      background: #f2eee7;
      border: 1px solid #e8e1d7;
      border-radius: 14px;
      color: #514a42;
    }

    .stock-notice-icon {
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 21px;
      height: 21px;
      border: 1px solid #8e8171;
      border-radius: 50%;
      font-family: Georgia, serif;
      font-style: italic;
      font-size: 14px;
      line-height: 1;
    }

    .shop-stock-notice strong {
      display: block;
      font-size: 13px;
      line-height: 1.6;
      font-weight: 600;
      color: #494139;
    }

    .shop-stock-notice p {
      margin: 5px 0 0;
      font-size: 12px;
      line-height: 1.75;
      color: #70665b;
    }

    .retailer-dialog {
      position: fixed;
      inset: 0;
      width: min(560px, calc(100% - 32px));
      max-width: 560px;
      max-height: 88vh;
      padding: 0;
      margin: auto;
      overflow-y: auto;
      border: 1px solid #e7e1d8;
      border-radius: 24px;
      background: #faf8f5;
      color: #292823;
      box-shadow: 0 30px 90px rgba(28, 23, 18, 0.18);
      box-sizing: border-box;
    }

    .retailer-dialog::backdrop {
      background: rgba(30, 27, 23, 0.38);
      backdrop-filter: blur(5px);
    }

    .retailer-dialog[open] {
      animation: retailerOpen 0.3s ease;
    }

    @keyframes retailerOpen {
      from {
        opacity: 0;
        transform: translateY(16px) scale(0.98);
      }

      to {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
    }

    .retailer-dialog-inner {
      padding: 36px;
    }

    .retailer-dialog-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 18px;
    }

    .retailer-eyebrow {
      margin: 0;
      font-size: 10px;
      font-weight: 600;
      letter-spacing: 2.5px;
      color: #95836d;
    }

    .retailer-close {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 36px;
      height: 36px;
      padding: 0;
      border: 1px solid #ded8cf;
      border-radius: 50%;
      background: transparent;
      color: #34322e;
      font-size: 22px;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .retailer-close:hover {
      background: #302e2a;
      color: white;
    }

    .retailer-title {
      margin: 0 0 12px;
      font-family: "Playfair Display", Georgia, serif;
      font-size: 35px;
      font-weight: 400;
      line-height: 1.18;
      letter-spacing: -1px;
      color: #292823;
    }

    .retailer-description {
      margin: 0 0 22px;
      color: #736c63;
      font-size: 13px;
      line-height: 1.75;
    }

    .retailer-selection {
      display: flex;
      flex-wrap: wrap;
      gap: 7px;
      margin-bottom: 26px;
    }

    .retailer-selection span {
      display: inline-flex;
      align-items: center;
      padding: 7px 13px;
      border: 1px solid #e5ded4;
      border-radius: 30px;
      background: #f1ede6;
      color: #655a4e;
      font-size: 11px;
    }

    .retailer-options {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .retailer-option {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      padding: 20px;
      border: 1px solid #e5dfd6;
      border-radius: 16px;
      background: #ffffff;
      color: #292823;
      text-decoration: none;
      transition: all 0.25s ease;
    }

    .retailer-option:hover {
      transform: translateY(-3px);
      border-color: #ae9b85;
      box-shadow: 0 10px 24px rgba(65, 50, 34, 0.07);
    }

    .retailer-option.retailer-best {
      border-color: #bcaa92;
      background: #fdfbf7;
    }

    .retailer-option-content {
      flex: 1;
      min-width: 0;
    }

    .retailer-best-label {
      display: inline-block;
      margin-bottom: 8px;
      padding: 4px 8px;
      border-radius: 4px;
      background: #eae1d4;
      color: #735f46;
      font-size: 9px;
      font-weight: 600;
      letter-spacing: 1px;
    }

    .retailer-brand-row {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
    }

    .retailer-brand-name {
      font-size: 18px;
      font-weight: 600;
      color: #292823;
    }

    .retailer-price-level {
      color: #9b8b77;
      font-size: 12px;
      letter-spacing: 1px;
    }

    .retailer-brand-description {
      display: block;
      margin-top: 5px;
      color: #746d64;
      font-size: 12px;
      line-height: 1.5;
    }

    .retailer-match {
      display: block;
      margin-top: 9px;
      color: #776349;
      font-size: 11px;
      line-height: 1.5;
    }

    .retailer-destination {
      display: block;
      margin-top: 7px;
      color: #555047;
      font-size: 11px;
      text-decoration: underline;
      text-underline-offset: 3px;
    }

    .retailer-arrow {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 36px;
      height: 36px;
      flex-shrink: 0;
      border-radius: 50%;
      background: #f1ede7;
      color: #34312c;
      font-size: 17px;
      transition: all 0.2s ease;
    }

    .retailer-option:hover .retailer-arrow {
      background: #302e2a;
      color: white;
    }

    .retailer-footer {
      margin: 24px 0 0;
      padding-top: 18px;
      border-top: 1px solid #e7e0d7;
      color: #797168;
      font-size: 11px;
      line-height: 1.75;
    }

    .retailer-option:focus-visible,
    .retailer-close:focus-visible,
    .look-switch button:focus-visible,
    .shop-alternative-link:focus-visible {
      outline: 2px solid #8d765e;
      outline-offset: 4px;
    }

    @media (max-width: 650px) {
      .shop-product-list .shop-product {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 16px;
      }

      .shop-product .shop-product-side {
        width: 100%;
        align-items: flex-start;
        text-align: left;
      }

      .shop-purchase-actions {
        width: 100%;
        flex-direction: row;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 14px;
      }

      .shop-stock-notice {
        padding: 16px;
        gap: 12px;
      }

      .retailer-dialog-inner {
        padding: 24px;
      }

      .retailer-title {
        font-size: 29px;
      }

      .retailer-option {
        padding: 16px;
        gap: 12px;
      }

      .retailer-brand-name {
        font-size: 16px;
      }

      .retailer-arrow {
        width: 32px;
        height: 32px;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .retailer-dialog[open] {
        animation: none;
      }

      .retailer-option,
      .retailer-arrow,
      .look-switch button,
      .shop-photo-frame img {
        transition: none;
      }
    }
  `;

  document.head.appendChild(style);
}

function createRetailerDialog() {
  const existing = $("retailerChoiceDialog");

  if (existing) return existing;

  const dialog = document.createElement("dialog");

  dialog.id = "retailerChoiceDialog";
  dialog.className = "retailer-dialog";

  dialog.setAttribute(
    "aria-labelledby",
    "retailerChoiceTitle"
  );

  document.body.appendChild(dialog);

  dialog.addEventListener("click", event => {
    if (event.target.closest("[data-retailer-close]")) {
      dialog.close();
      return;
    }

    if (event.target === dialog) {
      const rect = dialog.getBoundingClientRect();

      const outside =
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom;

      if (outside) {
        dialog.close();
      }
    }
  });

  dialog.addEventListener("close", () => {
    document.body.style.overflow =
      dialog.dataset.previousOverflow || "";
  });

  return dialog;
}

function retailerCardHTML(retailer, product, index) {
  return `
    <a
      class="retailer-option ${index === 0 ? "retailer-best" : ""}"
      href="${escapeHTML(retailer.url)}"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Explore ${escapeHTML(product.name)} at ${escapeHTML(retailer.name)}"
    >
      <div class="retailer-option-content">
        ${index === 0
          ? `
            <span class="retailer-best-label">
              TOP MATCH
            </span>
          `
          : ""}

        <div class="retailer-brand-row">
          <strong class="retailer-brand-name">
            ${escapeHTML(retailer.name)}
          </strong>

          <span class="retailer-price-level">
            ${escapeHTML(retailer.priceLevel)}
          </span>
        </div>

        <span class="retailer-brand-description">
          ${escapeHTML(retailer.description)}
        </span>

        <span class="retailer-match">
          ${escapeHTML(retailer.reason)}
        </span>

        <span class="retailer-destination">
          ${escapeHTML(retailer.destination)}
        </span>
      </div>

      <span class="retailer-arrow" aria-hidden="true">
        ↗
      </span>
    </a>
  `;
}

function openRetailerDialog(product, look) {
  const dialog = createRetailerDialog();

  dialog.innerHTML = `
    <div class="retailer-dialog-inner">
      <div class="retailer-dialog-header">
        <p class="retailer-eyebrow">
          STYLELAB / SHOPPING EDIT
        </p>

        <button
          type="button"
          class="retailer-close"
          data-retailer-close
          aria-label="Close retailer recommendations"
        >
          ×
        </button>
      </div>

      <h2
        class="retailer-title"
        id="retailerChoiceTitle"
      >
        Find Alternatives
      </h2>

      <p class="retailer-description">
        Explore similar pieces for your
        <strong>${escapeHTML(product.name)}</strong>.
        These retailers are selected using your outfit budget,
        occasion and clothing category.
      </p>

      <div class="retailer-selection">
        <span>${escapeHTML(look.occasion.name)}</span>
        <span>${escapeHTML(look.style.name)}</span>
        <span>${escapeHTML(look.budget.name)}</span>
        <span>${escapeHTML(product.category)}</span>
      </div>

      <div class="retailer-options">
        ${product.options.map((retailer, index) =>
          retailerCardHTML(retailer, product, index)
        ).join("")}
      </div>

      <p class="retailer-footer">
        Recommendations use estimated retailer price ranges.
        Individual prices, stock and currency may vary.
        Check the retailer's website before purchasing.
      </p>
    </div>
  `;

  if (!dialog.open) {
    dialog.dataset.previousOverflow =
      document.body.style.overflow;

    dialog.showModal();

    document.body.style.overflow = "hidden";
  }

  dialog.scrollTop = 0;
}

document.addEventListener("click", event => {
  const navigation = event.target.closest("[data-page]");

  if (navigation) {
    page(navigation.dataset.page);
    return;
  }

  if (event.target.closest('[data-action="add"]')) {
    modal();
    return;
  }

  const edit = event.target.closest("[data-edit]");

  if (edit) {
    const item = items.find(
      existing => existing.id === edit.dataset.edit
    );

    if (item) modal(item);

    return;
  }

  const remove = event.target.closest("[data-delete]");

  if (remove) {
    removeItem(remove.dataset.delete);
    return;
  }

  const saveButton = event.target.closest(
    "[data-toggle-save]"
  );

  if (saveButton) {
    toggleSaved(saveButton.dataset.toggleSave);
    return;
  }

  const nextLook = event.target.closest("[data-next-look]");

  if (nextLook) {
    secondLook = !secondLook;

    generateShop();

    $("shopResults")
      .querySelector("[data-next-look]")
      ?.focus({ preventScroll: true });

    return;
  }

  const retailerButton = event.target.closest(
    "[data-retailer-choice]"
  );

  if (retailerButton) {
    const look = createShoppingLook(shopSelections());

    const index = Number(
      retailerButton.dataset.retailerChoice
    );

    const product = look.products[index];

    if (product) {
      openRetailerDialog(product, look);
    }
  }
});

$("itemName").addEventListener(
  "input",
  applyDetection
);

$("itemImage").addEventListener("change", async event => {
  const file = event.target.files[0];

  if (!file) return;

  const request = ++imageRequest;

  sourceFilename = file.name.replace(/\.[^.]+$/, "");

  if (!editing && !$("itemName").value.trim()) {
    const suggested = sourceFilename
      .replace(/[_-]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    if (
      /[a-zA-Z\u4e00-\u9fff]/.test(suggested) &&
      !/^(img|image|photo|dsc|screenshot|截屏)\s*\d*$/i.test(suggested)
    ) {
      $("itemName").value = suggested;
    }
  }

  applyDetection();

  $("saveItemBtn").disabled = true;

  try {
    const processed = await makePhoto(file);

    if (request !== imageRequest) return;

    photo = processed;

    $("imagePreview").src = photo;
    $("imagePreview").hidden = false;

    notify("Photo ready.");
  } catch (error) {
    if (request === imageRequest) {
      notify(error.message);
      sourceFilename = "";
    }
  } finally {
    if (request === imageRequest) {
      $("saveItemBtn").disabled = false;
    }
  }
});

$("itemForm").addEventListener("submit", saveItem);

$("closeModalBtn").addEventListener("click", closeModal);

$("cancelModalBtn").addEventListener("click", closeModal);

$("itemModal").addEventListener("click", event => {
  if (event.target === $("itemModal")) {
    closeModal();
  }
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !$("itemModal").hidden) {
    closeModal();
  }
});

$("loadDemoBtn").addEventListener("click", addDemo);

$("wardrobeDemoBtn").addEventListener("click", addDemo);

[
  "wardrobeSearch",
  "categoryFilter",
  "seasonFilter"
].forEach(id => {
  $(id).addEventListener(
    id === "wardrobeSearch" ? "input" : "change",
    drawWardrobe
  );
});

$("colourWeight").addEventListener("input", event => {
  $("colourWeightValue").textContent =
    `${event.target.value}%`;
});

$("generateBtn").addEventListener("click", generate);

$("shopGenerateBtn").addEventListener("click", generateShop);

document.querySelectorAll(
  'input[name="shopOccasion"], input[name="shopBudget"], input[name="shopStyle"]'
).forEach(input => {
  input.addEventListener("change", generateShop);
});

installShoppingStyles();
createRetailerDialog();
drawWardrobe();
drawSaved();
generateShop();
page("home");;(() => {
  const rows = `
university-hoodie st145519/v19671 sv131351/v57893
university-tshirt sv131780/g91967 su794441/h72230
university-jeans su177321/572871 su862675/h94996
university-trainers su502483/al5649 su818927/y23262
date-cardigan m:air-yarn-collared-relaxed-cropped-cardigan/p/clp61226121?color=IVORY su885844/v19004
date-cami sv053850/y77590 su551280/am7668
date-skirt m:satin-textured-midi-slip-skirt/p/clp61279661 su516168/w88961
date-heels m:stiletto-heel-peep-toe-slingback-sandals/p/clp61265382?color=BLACK su067193/c36410
work-blazer st166086/u68667 u:E460904-000/00
work-blouse u:E479071-000/00?colorDisplayCode=00 ls461860/e30247
work-trousers u:E487959-000/00?colorDisplayCode=09 st274236/c35780
work-loafers su798997/w81363 m:leather-slip-on-flat-loafers/p/clp60715956
formal-blazer m:tailored-fit-longline-blazer/p/clp23112258 ls359011/e22357
formal-blouse m:satin-collared-button-through-shirt/p/clp61229705?color=IVORY ls442257/e28134
formal-trousers m:wool-blend-high-waisted-wide-leg-trousers/p/clp23113334?color=BLACK st166107/c43337
formal-heels m:leather-pointed-toe-slim-heel-court-shoes/p/clp23113712 st747176/103177
trench ls447223/e88181 su637091/f45561
stripe su820983/h86287 su906764/v27849
pleat su850591/h99750 su772122/h60037
flats su088165/837576 su611894/f21601
berry a:asos-design/asos-design-faux-leather-bomber-jacket-in-burgundy/prd/208759516 su865818/y14628
knit su884949/g05584 su216505/434687
silver a:threadbare/threadbare-satin-maxi-skirt-in-silver/prd/204887686 su080733/952691
denim su684863/f93644 sv057019/h09832
tweed ls418166/q77479 su536473/av8742
navy su909878/y32419 su467011/h44880
sage sv118293/v94086 su960760/g62252
rose su741671/ag5994 su374394/e53278
cream su936903/y32769 ls412194/983878
cargo a:asos-design/asos-design-00s-cargo-trousers-in-washed-khaki/prd/202672867 su054401/148016
boots su053263/753844 su356685/e30895
ruby sv020783/y37584 su824522/w95499
  `;

  const shops = {
    n: ["Next", "https://www.next.co.uk/style/"],
    m: ["M&S", "https://www.marksandspencer.com/"],
    u: ["UNIQLO", "https://www.uniqlo.com/uk/en/products/"],
    a: ["ASOS", "https://www.asos.com/"]
  };

  function product(code) {
    const [id, path] = code.includes(":")
      ? code.split(":")
      : ["n", code];

    const [store, base] = shops[id];

    return {
      store,
      url: base + path
    };
  }

  const links = new Map(
    rows.trim().split("\n").map(line => {
      const [key, first, other] = line.trim().split(/\s+/);

      return [
        key,
        [product(first), product(other)]
      ];
    })
  );

  const theme = document.createElement("style");

  theme.id = "stylelab-editorial-layout";

  theme.textContent = `
    #shopResults .shop-look {
      background: #fff;
      border: 1px solid #e9e3dc;
      overflow: hidden;
      box-shadow: none;
    }

    #shopResults .shop-look-heading {
      padding: 32px 36px 26px;
      background: #fff;
    }

    #shopResults .shop-look-heading h3 {
      font-family: "Playfair Display", Georgia, serif;
      font-size: clamp(32px, 4vw, 52px);
      font-weight: 400;
      letter-spacing: -1.5px;
      line-height: 1.15;
      margin: 12px 0 18px;
      color: #292722;
    }

    #shopResults .shop-look-heading .eyebrow {
      font-size: 10px;
      letter-spacing: 2.5px;
      text-transform: uppercase;
      color: #917d68;
      margin: 0;
    }

    #shopResults .look-switch {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 12px;
    }

    #shopResults .look-switch span {
      color: #8a7d70;
      font-size: 12px;
    }

    #shopResults .look-switch button {
      background: transparent;
      color: #302c27;
      border: 0;
      border-bottom: 1px solid #9c8974;
      padding: 4px 0;
      font-size: 13px;
      cursor: pointer;
      border-radius: 0;
    }

    #shopResults .sl-canvas {
      background: #f6f3ee;
      position: relative;
      isolation: isolate;
      overflow: hidden;
    }

    #shopResults .sl-board {
      position: relative;
      width: min(100%, 720px);
      aspect-ratio: 1.27;
      margin: 0 auto;
      isolation: isolate;
      background: #f6f3ee;
    }

    #shopResults .sl-piece {
      position: absolute;
      display: flex;
      align-items: center;
      justify-content: center;
      background: transparent;
      border: none;
      text-decoration: none;
      mix-blend-mode: multiply;
      cursor: pointer;
      transition: transform .35s ease;
    }

    #shopResults .sl-piece img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: contain;
      background: transparent;
      border: 0;
      box-shadow: none;
    }

    #shopResults .sl-piece:nth-child(1) {
      width: 44%;
      height: 58%;
      left: 5%;
      top: 8%;
      transform: rotate(-6deg);
      z-index: 2;
    }

    #shopResults .sl-piece:nth-child(2) {
      width: 32%;
      height: 41%;
      right: 12%;
      top: 5%;
      transform: rotate(6deg);
      z-index: 3;
    }

    #shopResults .sl-piece:nth-child(3) {
      width: 37%;
      height: 55%;
      right: 10%;
      bottom: 3%;
      transform: rotate(4deg);
      z-index: 1;
    }

    #shopResults .sl-piece:nth-child(4) {
      width: 31%;
      height: 29%;
      left: 13%;
      bottom: 5%;
      transform: rotate(-9deg);
      z-index: 4;
    }

    #shopResults .sl-piece:hover {
      transform: scale(1.045) rotate(0deg);
      z-index: 8;
    }

    #shopResults .sl-piece:focus-visible {
      outline: 2px solid #9a8065;
      outline-offset: 4px;
    }

    #shopResults .sl-piece-number {
      position: absolute;
      left: 3%;
      top: 7%;
      font-size: 10px;
      letter-spacing: 1px;
      color: #766756;
      font-weight: 500;
    }

    #shopResults .sl-board-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 15px;
      padding: 18px 28px;
      color: #8e8172;
      font-size: 10px;
      letter-spacing: 1.5px;
      text-transform: uppercase;
    }

    #shopResults .sl-budget {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 20px;
      padding: 28px 34px;
      background: #fff;
      border-bottom: 1px solid #eee9e2;
    }

    #shopResults .sl-budget span {
      font-size: 11px;
      letter-spacing: 1.8px;
      color: #8e7b65;
      text-transform: uppercase;
    }

    #shopResults .sl-budget p {
      font-size: 13px;
      margin: 5px 0 0;
      color: #81776b;
    }

    #shopResults .sl-budget strong {
      font-family: "Playfair Display", Georgia, serif;
      font-weight: 400;
      font-size: clamp(25px, 3vw, 36px);
      color: #292722;
      white-space: nowrap;
    }

    #shopResults .sl-shopping {
      padding: 28px 34px 12px;
      background: #fff;
    }

    #shopResults .sl-shopping-title {
      font-family: "Playfair Display", Georgia, serif;
      font-size: 28px;
      letter-spacing: -.5px;
      font-weight: 400;
      margin: 0 0 8px;
      color: #292722;
    }

    #shopResults .sl-shopping-intro {
      font-size: 13px;
      line-height: 1.7;
      margin: 0 0 16px;
      color: #8a7f72;
    }

    #shopResults .sl-row {
      display: grid;
      grid-template-columns: 76px minmax(0, 1fr) auto;
      align-items: center;
      gap: 20px;
      padding: 22px 0;
      border-bottom: 1px solid #eee9e2;
    }

    #shopResults .sl-row:last-child {
      border-bottom: 0;
    }

    #shopResults .sl-thumb {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 76px;
      height: 90px;
      overflow: hidden;
      background: #f7f5f1;
    }

    #shopResults .sl-thumb img {
      width: 90%;
      height: 90%;
      object-fit: contain;
      mix-blend-mode: multiply;
    }

    #shopResults .sl-info {
      min-width: 0;
    }

    #shopResults .sl-info span {
      color: #99836c;
      font-size: 10px;
      letter-spacing: 1.6px;
      text-transform: uppercase;
    }

    #shopResults .sl-info h4 {
      font-family: "Playfair Display", Georgia, serif;
      font-weight: 400;
      font-size: 19px;
      line-height: 1.35;
      margin: 6px 0;
      color: #282622;
    }

    #shopResults .sl-info p {
      color: #81766a;
      margin: 4px 0;
      font-size: 12px;
      line-height: 1.6;
    }

    #shopResults .sl-actions {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 12px;
    }

    #shopResults .sl-primary {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background: #292722;
      color: #fff;
      padding: 13px 20px;
      font-size: 12px;
      line-height: 1.4;
      text-decoration: none;
      border-radius: 2px;
      white-space: nowrap;
      transition: background .25s ease;
    }

    #shopResults .sl-primary:hover {
      background: #78634f;
    }

    #shopResults .sl-secondary {
      color: #766452;
      text-decoration: underline;
      text-underline-offset: 4px;
      font-size: 12px;
      line-height: 1.5;
    }

    #shopResults .sl-secondary:hover {
      color: #25231f;
    }

    #shopResults .sl-note {
      background: #faf8f5;
      padding: 20px 34px;
      font-size: 12px;
      color: #776c60;
      line-height: 1.8;
      margin: 0;
    }

    @media (max-width: 800px) {
      #shopResults .shop-look-heading {
        padding: 24px 20px;
      }

      #shopResults .sl-budget {
        padding: 22px 20px;
      }

      #shopResults .sl-shopping {
        padding: 24px 20px 10px;
      }

      #shopResults .sl-row {
        grid-template-columns: 64px minmax(0, 1fr);
        gap: 14px;
      }

      #shopResults .sl-thumb {
        width: 64px;
        height: 80px;
      }

      #shopResults .sl-actions {
        grid-column: 1 / -1;
        flex-direction: row;
        align-items: center;
        flex-wrap: wrap;
        gap: 16px;
      }

      #shopResults .sl-info h4 {
        font-size: 17px;
      }

      #shopResults .sl-board-footer {
        padding: 14px 16px;
        font-size: 8px;
        letter-spacing: 1px;
      }

      #shopResults .sl-note {
        padding: 18px 20px;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      #shopResults .sl-piece {
        transition: none;
      }
    }
  `;

  document.head.appendChild(theme);

  const originalShoppingLook = shoppingLookHTML;

  shoppingLookHTML = function (look) {
    const second = originalShoppingLook(look)
      .includes("Look 2 of 2");

    const items = look.products.map((item, index) => {
      const key = item.image
        .split("/")
        .pop()
        .replace(/\.png$/i, "");

      return {
        key,
        name: escapeHTML(item.name),
        image: escapeHTML(item.image),
        category: escapeHTML(item.category),
        budget: money(item.price),
        number: String(index + 1).padStart(2, "0"),
        pair: links.get(key)
      };
    });

    function productLink(item, index, content, className) {
      const destination = item.pair?.[index];

      if (!destination) {
        return `
          <div class="${className}">
            ${content}
          </div>
        `;
      }

      return `
        <a
          class="${className}"
          href="${escapeHTML(destination.url)}"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="${item.name} at ${escapeHTML(destination.store)}"
        >
          ${content}
        </a>
      `;
    }

    function collageItem(item) {
      return productLink(
        item,
        0,
        `
          <img
            src="${item.image}"
            alt="${item.name}"
            loading="eager"
          >
          <span class="sl-piece-number">
            ${item.number}
          </span>
        `,
        "sl-piece"
      );
    }

    function shoppingRow(item) {
      const primary = item.pair?.[0];
      const alternative = item.pair?.[1];

      return `
        <div class="sl-row">
          ${productLink(
            item,
            0,
            `
              <img
                src="${item.image}"
                alt="${item.name}"
                loading="lazy"
              >
            `,
            "sl-thumb"
          )}

          <div class="sl-info">
            <span>
              ${item.number} / ${item.category}
            </span>

            <h4>${item.name}</h4>

            <p>
              Suggested spend · ${item.budget}
            </p>
          </div>

          <div class="sl-actions">
            ${
              primary
                ? productLink(
                    item,
                    0,
                    `View at ${escapeHTML(primary.store)} ↗`,
                    "sl-primary"
                  )
                : "<span>Product unavailable</span>"
            }

            ${
              alternative
                ? productLink(
                    item,
                    1,
                    `Alternative at ${escapeHTML(alternative.store)} ↗`,
                    "sl-secondary"
                  )
                : ""
            }
          </div>
        </div>
      `;
    }

    return `
      <article class="shop-look">

        <div class="shop-look-heading">
          <p class="eyebrow">
            ${escapeHTML(look.occasion.name)}
            /
            ${escapeHTML(look.style.name)}
            /
            ${escapeHTML(look.budget.name)}
          </p>

          <h3 aria-live="polite">
            ${escapeHTML(look.title)}
          </h3>

          <div class="look-switch">
            <span>
              Look ${second ? 2 : 1} of 2
            </span>

            <button type="button" data-next-look>
              ${
                second
                  ? "← Back to first look"
                  : "Try another look →"
              }
            </button>
          </div>
        </div>

        <div class="sl-canvas">
          <div class="sl-board">
            ${items.map(collageItem).join("")}
          </div>

          <div class="sl-board-footer">
            <span>StyleLab / The Edit</span>
            <span>Select a piece to shop ↗</span>
          </div>
        </div>

        <div class="sl-budget">
          <div>
            <span>Outfit Budget Plan</span>
            <p>${escapeHTML(look.budget.name)}</p>
          </div>

          <strong>
            ${money(look.total)}
          </strong>
        </div>

        <div class="sl-shopping">
          <h4 class="sl-shopping-title">
            Shop the pieces
          </h4>

          <p class="sl-shopping-intro">
            Discover similar pieces through individual
            retailer product pages.
          </p>

          ${items.map(shoppingRow).join("")}
        </div>

        <p class="sl-note">
          Styling illustrations are AI-generated and may
          differ from the linked products. Suggested spending
          amounts are estimates. Please check the retailer's
          product page for current prices, sizes and availability.
        </p>

      </article>
    `;
  };

  generateShop();
})();
;(() => {
  const home = document.getElementById("home")
  const demo = document.getElementById("loadDemoBtn")
  const header = document.querySelector(".site-header")

  home.innerHTML = `
    <div class="cover">
      <img
        src="https://images.unsplash.com/photo-1788392932976-686a043d0c55?auto=format&fit=max&w=2200&q=85"
        alt="Woman in a burgundy leather jacket on a bridge"
        fetchpriority="high"
      >

      <div class="intro">
        <h1>
          Your wardrobe.<br>
          <i>Your way.</i>
        </h1>

        <p>Make more of what you already own.</p>

        <button data-page="wardrobe">
          Explore My Wardrobe ↗
        </button>
      </div>

      <a
        href="https://unsplash.com/photos/O-TcMh2gHbQ"
        target="_blank"
        rel="noopener"
      >
        Jahanzeb Ahsan / Unsplash ↗
      </a>
    </div>

    <div class="shortcuts">
      <button data-page="wardrobe">
        <small>01</small>
        My Wardrobe
      </button>

      <button data-page="stylist">
        <small>02</small>
        Style Studio
      </button>

      <button data-page="shop">
        <small>03</small>
        Shop the Look
      </button>
    </div>
  `

  home.querySelector(".intro").append(demo)

  const style = document.createElement("style")

  style.textContent = `
    #home:not([hidden]) {
      display: grid;
      grid-template-rows: 1fr auto;
      min-height: calc(100svh - var(--bar, 80px));
    }

    #home .cover {
      position: relative;
      isolation: isolate;
      display: flex;
      align-items: center;
      background: #21191b;
      color: white;
    }

    #home .cover img {
      position: absolute;
      inset: 0 0 0 auto;
      width: 78%;
      height: 100%;
      object-fit: cover;
      object-position: center 26%;
      z-index: -2;
    }

    #home .cover::before {
      content: "";
      position: absolute;
      inset: 0;
      background:
        linear-gradient(
          90deg,
          #21191b 22%,
          #21191bbd 34%,
          transparent 60%
        ),
        linear-gradient(
          0deg,
          #0006,
          transparent 22%
        );
      z-index: -1;
    }

    #home .intro {
      padding: 44px 6vw;
    }

    #home .intro h1 {
      font: 400 min(6.8vw, 12svh)/1.04 var(--serif);
      letter-spacing: -0.05em;
      color: white;
      margin: 0;
    }

    #home .intro p {
      margin: 22px 0 30px;
      color: #f5ede6;
      font-size: 16px;
    }

    #home .intro button {
      background: #fffaf3;
      color: #271f20;
      border: 0;
      padding: 16px 21px;
      font: 600 13px var(--sans);
      cursor: pointer;
      transition: background 0.25s ease;
    }

    #home .intro button:hover {
      background: #e9dfd4;
    }

    #home #loadDemoBtn {
      background: none;
      color: white;
      text-decoration: underline;
      text-underline-offset: 5px;
      min-height: 0;
    }

    #home .cover a {
      position: absolute;
      bottom: 14px;
      right: 20px;
      color: white;
      font-size: 11px;
    }

    #home .shortcuts {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
    }

    #home .shortcuts button {
      background: #fcfaf7;
      border: 0;
      border-right: 1px solid #ddd6ce;
      padding: 3.3svh 3vw;
      text-align: left;
      font: 400 clamp(20px, 2vw, 34px) var(--serif);
      color: #241f1e;
      cursor: pointer;
      transition: background 0.3s ease;
    }

    #home .shortcuts small {
      font: 12px Arial;
      color: #856452;
      margin-right: 1.5vw;
    }

    #home .shortcuts button::after {
      content: "→";
      float: right;
    }

    #home .shortcuts button:hover {
      background: #eee7df;
    }

    @media (max-width: 760px) {
      .site-header .navigation {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 3px;
      }

      .site-header .nav-link {
        padding: 6px 0;
        font-size: 11px;
      }

      #home .cover {
        align-items: flex-end;
        min-height: 390px;
      }

      #home .cover img {
        width: 100%;
        object-position: 50% 20%;
      }

      #home .cover::before {
        background: linear-gradient(
          0deg,
          #160f12f5,
          #160f12a8 38%,
          transparent 74%
        );
      }

      #home .intro {
        padding: 0 5vw 44px;
      }

      #home .intro h1 {
        font-size: min(11vw, 7svh);
      }

      #home .intro p {
        font-size: 13px;
        margin: 12px 0 18px;
      }

      #home .intro button {
        padding: 12px 9px;
        font-size: 11px;
      }

      #home .cover a {
        font-size: 10px;
      }

      #home .shortcuts {
        grid-template-columns: 1fr;
      }

      #home .shortcuts button {
        padding: 12px 5vw;
        font-size: 18px;
        border-top: 1px solid #ddd6ce;
      }

      #home .shortcuts small {
        margin-right: 20px;
      }
    }
  `

  document.head.append(style)

  new ResizeObserver(() => {
    home.style.setProperty(
      "--bar",
      header.offsetHeight + "px"
    )
  }).observe(header)
})()
;(() => {
  const original = picture

  const x = [16, 290, 561, 832, 1105]
  const y = [0, 285, 579, 880, 1204, 1402]

  picture = function(item) {
    const i = DEMO.findIndex(d =>
      d.id === item.id &&
      d.name === item.name &&
      d.category === item.category &&
      d.color === item.color
    )

    if (i < 0 || i >= 20 || item.image) {
      return original(item)
    }

    const c = i % 4
    const r = Math.floor(i / 4)

    const box = [
      x[c],
      y[r],
      x[c + 1] - x[c],
      y[r + 1] - y[r]
    ]

    return `
      <svg
        role="img"
        aria-label="${escapeHTML(item.name)}"
        viewBox="${box.join(" ")}"
        overflow="hidden"
        style="
          display:block;
          width:90%;
          height:auto;
          max-height:94%;
          mix-blend-mode:multiply;
        "
      >
        <image
          href="images/products/closet20.png"
          width="1122"
          height="1402"
        />
      </svg>
    `
  }

  const style = document.createElement("style")

  style.textContent = `
    .wardrobe-photo:has(svg),
    .outfit-piece:has(svg) {
      display: flex;
      align-items: center;
      justify-content: center;
      background: #f5f3ef;
      overflow: hidden;
      aspect-ratio: 1;
    }

    .outfit-piece:first-child:nth-last-child(3):has(svg) {
      grid-row: span 2;
      aspect-ratio: auto;
    }
  `

  document.head.append(style)

  drawWardrobe()
  drawSaved()

  if (results.length) renderResults()
})()
