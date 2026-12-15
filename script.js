const KEY = "stylelab_items_2026";
const SAVED_KEY = "stylelab_looks_2026";

const $ = (id) => document.getElementById(id);

const escapeHTML = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[character],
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
  yellow: "#dfc469",
};

const neutral = new Set([
  "black",
  "white",
  "cream",
  "beige",
  "brown",
  "grey",
  "navy",
]);

const warm = new Set(["cream", "beige", "brown", "pink", "red", "yellow"]);

const cool = new Set(["white", "grey", "blue", "navy", "green"]);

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
  [
    "Black Tailored Blazer",
    "outerwear",
    "black",
    "all-season",
    "classic",
    3,
    5,
  ],
  ["Cream Trench Coat", "outerwear", "cream", "autumn", "minimal", 3, 4],
  [
    "White Leather Trainers",
    "shoes",
    "white",
    "all-season",
    "streetwear",
    2,
    1,
  ],
  ["Black Leather Loafers", "shoes", "black", "all-season", "classic", 2, 4],
  ["Brown Ankle Boots", "shoes", "brown", "winter", "classic", 4, 3],
  ["Black Evening Heels", "shoes", "black", "all-season", "romantic", 2, 5],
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
  demo: true,
}));

function read(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key) || "[]");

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

  document.querySelectorAll(".page").forEach((section) => {
    section.hidden = section.id !== name;
  });

  document.querySelectorAll(".nav-link").forEach((link) => {
    link.classList.toggle("active", link.dataset.page === name);
  });

  if (name === "wardrobe") drawWardrobe();
  if (name === "saved") drawSaved();
  if (name === "shop") generateShop();

  window.scrollTo({
    top: 0,
    behavior: "smooth",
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
  if (typeof item.image === "string" && item.image.startsWith("data:image/")) {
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
  const search = $("wardrobeSearch").value.trim().toLowerCase();

  const category = $("categoryFilter").value;
  const season = $("seasonFilter").value;

  const filtered = visibleItems().filter((item) => {
    const matchesSearch = `${item.name} ${item.color} ${item.style}`
      .toLowerCase()
      .includes(search);

    const matchesCategory = category === "all" || item.category === category;

    const matchesSeason =
      season === "all" ||
      item.season === season ||
      item.season === "all-season";

    return matchesSearch && matchesCategory && matchesSeason;
  });

  $("itemCount").textContent = filtered.length;
  const missing = DEMO.some((d) => !items.some((x) => x.id === d.id));
  $("loadDemoBtn").hidden = !missing;
  add.hidden = !missing;

  $("wardrobeEmpty").hidden = items.length > 0;

  $("wardrobeGrid").innerHTML = filtered
    .map(
      (item) => `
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
  `,
    )
    .join("");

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

  const match = (regex) => regex.test(value);

  const categories = [
    [
      "outerwear",
      /\b(blazer|coat|jacket|trench|puffer|parka|bomber)\b|西装|外套|大衣|羽绒服|夹克/,
    ],
    ["dress", /\b(dress|gown|sundress)\b|连衣裙/],
    [
      "shoes",
      /\b(shoes?|sneakers?|trainers?|heels?|loafers?|boots?|sandals?|flats?)\b|鞋|靴/,
    ],
    ["bottom", /\b(trousers?|pants?|jeans?|skirts?|shorts?|cargo)\b|裤|半身裙/],
    [
      "top",
      /\b(shirt|blouse|tee|tshirt|sweater|knit|cardigan|hoodie|top|jumper|vest|cami)\b|衬衫|毛衣|上衣|针织|卫衣|背心|短袖/,
    ],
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
    ["yellow", /\b(yellow|gold)\b|黄/],
  ];

  const category = categories.find((rule) => match(rule[1]))?.[0] || null;

  const color = colorRules.find((rule) => match(rule[1]))?.[0] || null;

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

  if (
    match(
      /\b(blazer|tailored|loafers?|shirt|trench|formal|tweed)\b|西装|正装|衬衫/,
    )
  ) {
    style = "classic";
  } else if (
    match(
      /\b(hoodie|denim|jeans?|sneakers?|street|cargo|bomber)\b|卫衣|牛仔|运动鞋/,
    )
  ) {
    style = "streetwear";
  } else if (
    match(/\b(dress|silk|satin|blouse|floral|lace)\b|丝绸|缎面|碎花/)
  ) {
    style = "romantic";
  }

  let warmth =
    {
      top: 2,
      bottom: 3,
      dress: 2,
      outerwear: 4,
      shoes: 2,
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
  } else if (
    match(/\b(tee|hoodie|sneakers?|jeans|shorts)\b|短袖|卫衣|运动鞋|牛仔/)
  ) {
    formality = 2;
  }

  return {
    category,
    color,
    season,
    style,
    warmth,
    formality,
  };
}

function applyDetection() {
  if (editing) return;

  const text = `${$("itemName").value.trim()} ${sourceFilename}`;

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
  editField.lastChild.value = item
    ? group(item)
    : mode === "all"
      ? "unisex"
      : mode;
  $("advancedDetails").open = false;
  $("editingItemId").value = item?.id || "";

  $("modalTitle").textContent = item ? "Edit Clothing" : "Add Clothing";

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
      Formality: item.formality,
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
    const allowed = ["image/jpeg", "image/png", "image/webp"];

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

      const scale = Math.min(1, 600 / image.width, 720 / image.height);

      const canvas = document.createElement("canvas");

      canvas.width = Math.max(1, Math.round(image.width * scale));

      canvas.height = Math.max(1, Math.round(image.height * scale));

      const context = canvas.getContext("2d");

      context.fillStyle = "#ffffff";

      context.fillRect(0, 0, canvas.width, canvas.height);

      context.drawImage(image, 0, 0, canvas.width, canvas.height);

      let result = canvas.toDataURL("image/jpeg", 0.7);

      if (result.length > 350000) {
        const small = document.createElement("canvas");

        small.width = Math.max(1, Math.round(canvas.width * 0.65));

        small.height = Math.max(1, Math.round(canvas.height * 0.65));

        small
          .getContext("2d")
          .drawImage(canvas, 0, 0, small.width, small.height);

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

  const id =
    $("editingItemId").value ||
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
    collection: editField.lastChild.value,
    demo: false,
  };

  const before = items.slice();

  const index = items.findIndex((existing) => existing.id === id);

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

  notify(index >= 0 ? "Clothing updated." : "Clothing added.");
}

function removeItem(id) {
  const item = items.find((existing) => existing.id === id);

  if (!item || !confirm(`Remove ${item.name}?`)) {
    return;
  }

  const before = items.slice();

  items = items.filter((existing) => existing.id !== id);

  if (!store(KEY, items)) {
    items = before;
    return;
  }

  saved = saved.filter(
    (look) => Array.isArray(look.itemIds) && !look.itemIds.includes(id),
  );

  store(SAVED_KEY, saved);

  resetResults();
  drawWardrobe();
  drawSaved();

  notify("Clothing removed.");
}

function addDemo() {
  const existing = new Set(items.map((item) => item.id));

  const additions = DEMO.filter((item) => !existing.has(item.id));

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
      : "Demo wardrobe is already loaded.",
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

  const clothing = set.filter((item) => item.category !== "shoes");

  const warmth =
    clothing.reduce((sum, item) => sum + item.warmth, 0) / clothing.length +
    (clothing.some((item) => item.category === "outerwear") ? 0.7 : 0);

  const weather = Math.max(
    0,
    100 - Math.abs(warmth - targetWarmth(preferences.temperature)) * 24,
  );

  const formality =
    {
      casual: 2,
      university: 2,
      work: 4,
      formal: 5,
      evening: 4,
      date: 4,
    }[preferences.occasion] ?? 3;

  const occasion =
    set.reduce(
      (sum, item) =>
        sum + Math.max(0, 100 - Math.abs(item.formality - formality) * 22),
      0,
    ) / set.length;

  const style =
    preferences.style === "any"
      ? 80
      : set.reduce(
          (sum, item) => sum + (item.style === preferences.style ? 100 : 45),
          0,
        ) / set.length;

  const presets = {
    balanced: [0.24, 0.28, 0.25, 0.23],
    comfort: [0.12, 0.54, 0.23, 0.11],
    style: [0.3, 0.12, 0.23, 0.35],
    explore: [0.16, 0.29, 0.26, 0.29],
  };

  const weights = presets[preferences.mode] || presets.balanced;

  const colourWeight = Math.max(
    0.05,
    weights[0] + (preferences.colourWeight - 50) / 500,
  );

  const totalWeight = colourWeight + weights[1] + weights[2] + weights[3];

  const novelty =
    preferences.mode === "explore" ? Math.max(0, 100 - style) * 0.18 : 0;

  const total = Math.round(
    Math.min(
      100,
      (colour * colourWeight +
        weather * weights[1] +
        occasion * weights[2] +
        style * weights[3]) /
        totalWeight +
        novelty,
    ),
  );

  return {
    total,
    colour: Math.round(colour),
    weather: Math.round(weather),
    occasion: Math.round(occasion),
    style: Math.round(style),
  };
}

function assemble(preferences) {
  const items = visibleItems();
  const tops = items.filter((item) => item.category === "top");
  const bottoms = items.filter((item) => item.category === "bottom");
  const dresses = items.filter((item) => item.category === "dress");
  const coats = items.filter((item) => item.category === "outerwear");
  const shoes = items.filter((item) => item.category === "shoes");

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
    preferences.temperature < 13 && coats.length ? coats : [null, ...coats];

  const footwear = shoes.length ? shoes : [null];

  const options = [];

  for (const base of bases) {
    for (const coat of outerwear) {
      for (const shoe of footwear) {
        const group = [...base, coat, shoe].filter(Boolean);

        options.push({
          id: group
            .map((item) => item.id)
            .sort()
            .join("|"),
          itemIds: group.map((item) => item.id),
          ...scoreSet(group, preferences),
        });
      }
    }
  }

  options.sort((a, b) => b.total - a.total || a.id.localeCompare(b.id));

  const chosen = [];
  const used = new Set();

  for (const option of options) {
    const unseen = option.itemIds.filter((id) => !used.has(id)).length;

    if (!chosen.length || unseen >= Math.min(2, option.itemIds.length)) {
      chosen.push(option);

      option.itemIds.forEach((id) => used.add(id));
    }

    if (chosen.length === 6) break;
  }

  for (const option of options) {
    if (chosen.length >= 6) break;

    if (!chosen.some((existing) => existing.id === option.id)) {
      chosen.push(option);
    }
  }

  return chosen;
}

function isSaved(id) {
  return saved.some((look) => look.id === id);
}

function outfitHTML(outfit) {
  const clothes = outfit.itemIds
    .map((id) => items.find((item) => item.id === id))
    .filter(Boolean);

  if (!clothes.length) return "";

  const title = clothes
    .slice(0, 2)
    .map((item) => item.name)
    .join(" + ");

  const selected = isSaved(outfit.id);

  return `
    <article class="outfit-card">
      <div class="outfit-board">
        ${clothes
          .map(
            (item) => `
          <div class="outfit-piece">
            ${picture(item)}
          </div>
        `,
          )
          .join("")}
      </div>

      <div class="outfit-info">
        <div class="outfit-score">
          ${outfit.total}<small>/100</small>
        </div>

        <h3>${escapeHTML(title)}</h3>

        <p>
          ${clothes.map((item) => escapeHTML(item.name)).join(" · ")}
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

            ${selected ? "Saved — Click to Remove" : "Save This Look"}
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
    colourWeight: Number($("colourWeight").value),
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

  $("resultsCount").textContent = `${results.length} suggested looks`;

  renderResults();

  notify(
    results.length ? "Your outfits are ready." : "More clothing is needed.",
  );
}

function updateSavedCount() {
  $("savedCount").textContent = saved.length ? `(${saved.length})` : "";
}

function toggleSaved(id) {
  const outfit =
    results.find((look) => look.id === id) ||
    saved.find((look) => look.id === id);

  if (!outfit) return;

  const previous = saved.slice();
  const selected = isSaved(id);

  if (selected) {
    saved = saved.filter((look) => look.id !== id);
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

  notify(selected ? "Look removed from saved." : "Look saved.");
}

function drawSaved() {
  const valid = saved.filter(
    (look) =>
      Array.isArray(look.itemIds) &&
      look.itemIds.every((id) => items.some((item) => item.id === id)),
  );

  if (valid.length !== saved.length) {
    saved = valid;
    store(SAVED_KEY, saved);
  }

  updateSavedCount();

  $("savedEmpty").hidden = valid.length > 0;

  $("savedLooksGrid").innerHTML = valid.map(outfitHTML).join("");
}

const SHOP_OCCASIONS = {
  university: {
    name: "University",
    description:
      "Comfortable, practical styling for lectures, campus and everyday movement.",
  },
  date: {
    name: "Date Night",
    description:
      "Expressive details and considered silhouettes for an evening out.",
  },
  work: {
    name: "Work",
    description:
      "Polished pieces for internships, offices and smart-casual working environments.",
  },
  formal: {
    name: "Formal Event",
    description:
      "An elevated look for celebrations, ceremonies and special occasions.",
  },
};

const SHOP_STYLES = {
  minimal: {
    name: "Minimal",
    explanation:
      "Clean silhouettes and a restrained colour palette create an understated look.",
  },
  classic: {
    name: "Classic",
    explanation:
      "Structured shapes and timeless details bring elegance to everyday dressing.",
  },
  romantic: {
    name: "Romantic",
    explanation:
      "Soft textures and delicate details create a gentle, expressive aesthetic.",
  },
  streetwear: {
    name: "Streetwear",
    explanation:
      "Relaxed proportions and contemporary essentials combine style with practicality.",
  },
};

const SHOP_BUDGETS = {
  under100: {
    name: "Under £100",
    prices: [27, 18, 29, 24],
  },
  "100to250": {
    name: "£100–£250",
    prices: [65, 34, 49, 52],
  },
  "250to500": {
    name: "£250–£500",
    prices: [128, 68, 112, 92],
  },
  over500: {
    name: "£500+",
    prices: [245, 145, 210, 170],
  },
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
  ruby: "Burgundy Slingback Heels",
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
          "university-trainers",
        ],
      },
      {
        title: "Quiet Morning",
        items: ["denim", "knit", "cream", "work-loafers"],
      },
    ],

    classic: [
      {
        title: "The Quad",
        items: ["work-blazer", "stripe", "pleat", "work-loafers"],
      },
      {
        title: "Reading Week",
        items: ["navy", "work-blouse", "university-jeans", "boots"],
      },
    ],

    romantic: [
      {
        title: "Coffee Break",
        items: [
          "date-cardigan",
          "university-tshirt",
          "university-jeans",
          "flats",
        ],
      },
      {
        title: "Garden Study",
        items: ["denim", "sage", "pleat", "flats"],
      },
    ],

    streetwear: [
      {
        title: "Between Lectures",
        items: [
          "university-hoodie",
          "university-tshirt",
          "university-jeans",
          "university-trainers",
        ],
      },
      {
        title: "Campus Radio",
        items: ["berry", "university-tshirt", "cargo", "boots"],
      },
    ],
  },

  date: {
    minimal: [
      {
        title: "Gallery Late",
        items: ["formal-blazer", "knit", "date-skirt", "date-heels"],
      },
      {
        title: "Sunday Brunch",
        items: ["trench", "sage", "cream", "flats"],
      },
    ],

    classic: [
      {
        title: "Table for Two",
        items: ["trench", "formal-blouse", "university-jeans", "formal-heels"],
      },
      {
        title: "The Wine Bar",
        items: ["navy", "work-blouse", "date-skirt", "ruby"],
      },
    ],

    romantic: [
      {
        title: "Blush Hour",
        items: ["date-cardigan", "date-cami", "date-skirt", "date-heels"],
      },
      {
        title: "Rose Garden",
        items: ["tweed", "rose", "silver", "flats"],
      },
    ],

    streetwear: [
      {
        title: "Late Show",
        items: ["berry", "knit", "university-jeans", "university-trainers"],
      },
      {
        title: "Record Store",
        items: ["denim", "date-cami", "cargo", "boots"],
      },
    ],
  },

  work: {
    minimal: [
      {
        title: "The Modern Edit",
        items: ["work-blazer", "work-blouse", "work-trousers", "work-loafers"],
      },
      {
        title: "Clean Lines",
        items: ["work-blazer", "knit", "cream", "boots"],
      },
    ],

    classic: [
      {
        title: "Nine to Five",
        items: ["trench", "stripe", "formal-trousers", "work-loafers"],
      },
      {
        title: "Client Meeting",
        items: ["navy", "formal-blouse", "work-trousers", "ruby"],
      },
    ],

    romantic: [
      {
        title: "Soft Focus",
        items: ["date-cardigan", "work-blouse", "date-skirt", "flats"],
      },
      {
        title: "Tea at Three",
        items: ["tweed", "rose", "cream", "formal-heels"],
      },
    ],

    streetwear: [
      {
        title: "Studio Friday",
        items: [
          "work-blazer",
          "university-tshirt",
          "formal-trousers",
          "university-trainers",
        ],
      },
      {
        title: "Creative Office",
        items: ["navy", "university-tshirt", "university-jeans", "boots"],
      },
    ],
  },

  formal: {
    minimal: [
      {
        title: "After Dark",
        items: ["formal-blazer", "knit", "formal-trousers", "date-heels"],
      },
      {
        title: "Ivory Light",
        items: ["tweed", "knit", "cream", "formal-heels"],
      },
    ],

    classic: [
      {
        title: "Black Tie",
        items: [
          "formal-blazer",
          "formal-blouse",
          "formal-trousers",
          "formal-heels",
        ],
      },
      {
        title: "Evening Reception",
        items: ["navy", "rose", "date-skirt", "ruby"],
      },
    ],

    romantic: [
      {
        title: "Moonlight",
        items: ["date-cardigan", "date-cami", "silver", "date-heels"],
      },
      {
        title: "Winter Ball",
        items: ["tweed", "formal-blouse", "silver", "ruby"],
      },
    ],

    streetwear: [
      {
        title: "Opening Night",
        items: ["berry", "knit", "silver", "formal-heels"],
      },
      {
        title: "Fashion Week",
        items: ["formal-blazer", "date-cami", "cream", "ruby"],
      },
    ],
  },
};

const SHOP_CATEGORIES = ["Outerwear", "Top", "Bottom", "Shoes"];

function money(value) {
  return `£${Number(value).toFixed(2)}`;
}

function shopSelections() {
  return {
    occasion:
      document.querySelector('input[name="shopOccasion"]:checked')?.value ||
      "work",

    budget:
      document.querySelector('input[name="shopBudget"]:checked')?.value ||
      "100to250",

    style:
      document.querySelector('input[name="shopStyle"]:checked')?.value ||
      "minimal",
  };
}

function generateShop() {
  const selection = shopSelections();
  const look = createShoppingLook(selection);

  $("shopResultType").textContent = look.featured
    ? "Featured product selection"
    : "Personalised styling plan";

  $("shopResults").innerHTML = shoppingLookHTML(look);
  displayStudioModel(look.file, look.frame);
}

function createRetailerDialog() {
  const existing = $("retailerChoiceDialog");

  if (existing) return existing;

  const dialog = document.createElement("dialog");

  dialog.id = "retailerChoiceDialog";
  dialog.className = "retailer-dialog";

  dialog.setAttribute("aria-labelledby", "retailerChoiceTitle");

  document.body.appendChild(dialog);

  dialog.addEventListener("click", (event) => {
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
    document.body.style.overflow = dialog.dataset.previousOverflow || "";
  });

  return dialog;
}

document.addEventListener("click", (event) => {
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
    const item = items.find((existing) => existing.id === edit.dataset.edit);

    if (item) modal(item);

    return;
  }

  const remove = event.target.closest("[data-delete]");

  if (remove) {
    removeItem(remove.dataset.delete);
    return;
  }

  const saveButton = event.target.closest("[data-toggle-save]");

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
});
$("itemName").addEventListener("input", applyDetection);

$("itemImage").addEventListener("change", async (event) => {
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

$("itemModal").addEventListener("click", (event) => {
  if (event.target === $("itemModal")) {
    closeModal();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !$("itemModal").hidden) {
    closeModal();
  }
});

$("loadDemoBtn").addEventListener("click", addDemo);

$("wardrobeDemoBtn").addEventListener("click", addDemo);

["wardrobeSearch", "categoryFilter", "seasonFilter"].forEach((id) => {
  $(id).addEventListener(
    id === "wardrobeSearch" ? "input" : "change",
    drawWardrobe,
  );
});

$("colourWeight").addEventListener("input", (event) => {
  $("colourWeightValue").textContent = `${event.target.value}%`;
});

$("generateBtn").addEventListener("click", generate);

$("shopGenerateBtn").addEventListener("click", generateShop);

document
  .querySelectorAll(
    'input[name="shopOccasion"], input[name="shopBudget"], input[name="shopStyle"]',
  )
  .forEach((input) => {
    input.addEventListener("change", generateShop);
  });

const home = $("home");
const header = document.querySelector(".site-header");
new ResizeObserver(() => {
  home.style.setProperty("--bar", header.offsetHeight + "px");
}).observe(header);

(() => {
  const original = picture;
  const x = [16, 290, 561, 832, 1105];
  const y = [0, 285, 579, 880, 1204, 1402];

  picture = function (item) {
    const i = DEMO.findIndex(
      (d) =>
        d.id === item.id &&
        d.name === item.name &&
        d.category === item.category &&
        d.color === item.color,
    );

    if (i < 0 || i >= 20 || item.image) {
      return original(item);
    }

    const c = i % 4;
    const r = Math.floor(i / 4);

    const box = [x[c], y[r], x[c + 1] - x[c], y[r + 1] - y[r]];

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
    `;
  };
})();

const q = (s) => document.querySelector(s);
const labels = { all: "All", women: "Women", men: "Men", unisex: "Unisex" };
const key = "stylelab_collection_v1";
let mode = "all";
try {
  const saved = localStorage.getItem(key);
  if (Object.hasOwn(labels, saved)) mode = saved;
} catch {}

const extra = `
Forest Sweatshirt|green|autumn|streetwear|3|1
Navy Polo|navy|summer|classic|2|3
Grey Hoodie|grey|winter|streetwear|4|1
White Boxy Tee|white|summer|minimal|1|1
Burgundy Quarter Zip|red|winter|classic|4|3
Blue Oxford Shirt|blue|spring|classic|2|4
Breton Stripe Top|cream|spring|classic|2|2
Black Roll Neck|black|winter|minimal|4|4
Sand Chinos|beige|spring|classic|2|3
Washed Black Jeans|black|autumn|streetwear|3|2
Navy Tailored Trousers|navy|all-season|classic|3|5
Olive Cargo Shorts|green|summer|streetwear|1|1
Denim Trucker Jacket|blue|spring|streetwear|3|2
Black Puffer|black|winter|streetwear|5|1
Brown Suede Jacket|brown|autumn|classic|3|3
Grey Overcoat|grey|winter|minimal|5|4
Grey Runners|grey|all-season|streetwear|2|1
Suede Loafers|brown|spring|classic|2|4
Black Lace Up Boots|black|winter|classic|4|3
Navy High Tops|navy|all-season|streetwear|2|1
`
  .trim()
  .split("\n")
  .map((line, i) => {
    const [name, color, season, style, w, f] = line.split("|");
    return {
      id: "extra-" + i,
      name,
      color,
      season,
      style,
      category: ["top", "top", "bottom", "outerwear", "shoes"][
        Math.floor(i / 4)
      ],
      warmth: +w,
      formality: +f,
      demo: true,
      image: "",
      collection: [0, 2, 3, 6, 9, 11, 12, 13, 16, 19].includes(i)
        ? "unisex"
        : "men",
    };
  });
const tailoring = [
  ["Navy Blazer", "outerwear", "navy", "all-season", "classic", 3, 5],
  ["Black Oxford Shoes", "shoes", "black", "all-season", "classic", 2, 5],
  ["Olive Field Jacket", "outerwear", "green", "spring", "streetwear", 3, 2],
  ["Brown Leather Jacket", "outerwear", "brown", "autumn", "streetwear", 3, 2],
  ["White Dress Shirt", "top", "white", "all-season", "classic", 2, 5],
  ["Burgundy Shirt", "top", "red", "autumn", "romantic", 2, 4],
  ["Grey Wool Trousers", "bottom", "grey", "winter", "minimal", 4, 4],
  ["Blue Jeans", "bottom", "blue", "all-season", "streetwear", 3, 2],
  ["Cream Knit", "top", "cream", "winter", "romantic", 4, 3],
  ["Brown Chelsea Boots", "shoes", "brown", "autumn", "classic", 3, 4],
].map(([name, category, color, season, style, warmth, formality], i) => ({
  id: "tailor-" + i,
  name,
  category,
  color,
  season,
  style,
  warmth,
  formality,
  demo: true,
  image: "",
  collection: "men",
}));
DEMO.push(...tailoring);
DEMO.push(...extra.filter((x) => !DEMO.some((d) => d.id === x.id)));

function group(x) {
  if (x.collection) return x.collection;
  if (x.id.startsWith("demo-")) return "women";
  return DEMO.find((d) => d.id === x.id)?.collection || "unisex";
}

const original = picture;
picture = (x) => {
  const t = tailoring.findIndex(
    (d) =>
      d.id === x.id &&
      d.name === x.name &&
      d.color === x.color &&
      d.category === x.category,
  );
  if (t >= 0 && !x.image)
    return `<svg role="img" aria-label="${escapeHTML(x.name)}" viewBox="${(t % 5) * 400} ${Math.floor(t / 5) * 400} 400 400" overflow="hidden" style="width:90%;max-height:94%;mix-blend-mode:multiply"><image href="images/products/menswear.png" width="2000" height="800" preserveAspectRatio="none"/></svg>`;
  const i = extra.findIndex(
    (d) =>
      d.id === x.id &&
      d.name === x.name &&
      d.color === x.color &&
      d.category === x.category,
  );
  if (i < 0 || x.image) return original(x);
  const a = [0, 284, 560, 837, 1122];
  const b = [0, 284, 566, 886, 1195, 1402];
  const c = i % 4;
  const r = Math.floor(i / 4);
  const box = [a[c], b[r], a[c + 1] - a[c], b[r + 1] - b[r]];
  return `<svg role="img" aria-label="${escapeHTML(x.name)}"
        viewBox="${box.join(" ")}" overflow="hidden"
        style="width:90%;max-height:94%;mix-blend-mode:multiply">
        <image href="images/products/extra20.png" width="1122" height="1402"/>
      </svg>`;
};

function visibleItems() {
  return items.filter(
    (x) => mode === "all" || group(x) === mode || group(x) === "unisex",
  );
}
function field(title, options) {
  const el = document.createElement("label");
  el.className = "collectionField";
  el.textContent = title;
  const s = document.createElement("select");
  for (const [k, v] of Object.entries(options)) s.add(new Option(v, k));
  el.append(s);
  return el;
}

const editField = field("Collection", {
  women: "Women",
  men: "Men",
  unisex: "Unisex",
});
$("itemCategory").closest("label").before(editField);
const picks = [];
for (const target of [
  q("#home .intro button"),
  q(".wardrobe-tools"),
  $("temperatureInput").closest("label"),
]) {
  if (!target) continue;
  const el = field("Collection", labels);
  if (target.matches(".wardrobe-tools")) target.prepend(el);
  else target.before(el);
  picks.push(el.lastChild);
  el.lastChild.onchange = (e) => change(e.target.value);
}
const add = document.createElement("button");
add.className = "btn outline collectionAdd";
add.textContent = "Add missing demo pieces";
add.onclick = addDemo;
$("wardrobeGrid").before(add);

const bar = document.createElement("div");
bar.className = "editBar";
bar.innerHTML = "<h1>Shop <em>the Look</em></h1>";
q("#shop .shop-layout").prepend(bar);
const section = field("Shop collection", {
  women: "Women",
  men: "Men",
  unisex: "Unisex",
});
bar.append(section);
section.lastChild.onchange = (e) => change(e.target.value);
const groups = [...document.querySelectorAll("#shop .choice-group")];
groups.forEach((el, i) => {
  const inputs = [...el.querySelectorAll("input")];
  const label = field(["Occasion", "Budget", "Style"][i], {});
  const s = label.lastChild;
  for (const input of inputs) {
    const span = input.nextElementSibling.cloneNode(true);
    span.querySelector("small")?.remove();
    s.add(
      new Option(span.textContent.trim(), input.value, false, input.checked),
    );
  }
  s.onchange = () => inputs[s.selectedIndex].click();
  bar.append(label);
});

const names =
  "Black Puffer|Grey Hoodie|Black Jeans|Grey Trainers|Blue Denim Jacket|White T-Shirt|Sand Chinos|Brown Loafers|Brown Suede Jacket|Black Roll Neck|Navy Trousers|Blue Oxford Shirt|Grey Overcoat|Black Lace-Up Boots|Black Oxford Shoes|Navy Blazer".split(
    "|",
  );
names.forEach((name, i) => (PIECES["m" + i] = name));
const looks = [
  ["Campus Layers", 0, 1, 2, 3],
  ["Denim Days", 4, 5, 6, 3],
  ["Late Coffee", 8, 9, 2, 13],
  ["Sunday Lunch", 4, 11, 6, 7],
  ["City Morning", 12, 11, 10, 7],
  ["After Five", 8, 5, 10, 7],
  ["Navy Tailoring", 15, 11, 10, 14],
  ["Evening Lines", 15, 9, 10, 14],

  ["Ink Denim", 4, 9, 2, 3],
  ["Seminar", 15, 5, 6, 7],
  ["Autumn Light", 8, 5, 6, 7],
  ["Cold Snap", 0, 5, 2, 13],
  ["Last Train", 12, 9, 2, 13],
  ["Dinner at Eight", 15, 5, 10, 14],
  ["Soft Suede", 8, 11, 10, 7],
  ["Double Layer", 4, 1, 2, 3],
  ["Midnight", 15, 9, 2, 13],
  ["Weekend", 12, 5, 2, 3],
  ["Oxford", 15, 11, 6, 7],
  ["Museum Date", 12, 11, 6, 7],
  ["Mocha", 8, 9, 6, 7],
  ["Botanical", 8, 11, 6, 13],
  ["After Hours", 4, 9, 2, 13],
  ["City Walk", 15, 5, 2, 3],
  ["Charcoal", 12, 9, 10, 14],
  ["Creative Office", 15, 5, 10, 3],
  ["Boardroom", 12, 11, 10, 14],
  ["Gallery", 8, 11, 10, 14],
  ["Blue Velvet", 15, 9, 10, 7],
  ["Winter Dinner", 12, 9, 10, 7],
  ["Modern Lines", 15, 11, 10, 3],
  ["Opening Night", 12, 5, 10, 13],
  ["Indigo", 4, 5, 2, 3],
  ["Off Campus", 0, 1, "university-jeans", "university-trainers"],
  ["Dark Denim", 4, "knit", 2, "university-trainers"],
  ["Cherry Red", "berry", 5, "university-jeans", 3],
  ["Studio Day", 4, 5, 10, "university-trainers"],
  ["City Layers", 12, 9, 2, 3],
  ["Evening Edit", 15, 5, 2, 13],
  ["Cool Contrast", 12, 5, 10, "university-trainers"],
];
const mensFrames = {
  university: [8, 17, 1, 9, 10, 20, 0, 11],
  date: [12, 16, 3, 19, 2, 21, 15, 22],
  work: [4, 5, 18, 26, 14, 27, 23, 25],
  formal: [7, 24, 6, 13, 28, 29, 30, 31],
};
const modelBounds = {
  university: [
    1254,
    1254,
    [
      [59, 18, 251, 611],
      [70, 17, 248, 609],
      [74, 15, 237, 610],
      [72, 17, 244, 610],
      [72, 16, 242, 617],
      [60, 15, 248, 615],
      [57, 16, 236, 617],
      [61, 15, 251, 616],
    ],
  ],
  date: [
    1254,
    1254,
    [
      [83, 13, 239, 600],
      [56, 14, 255, 600],
      [60, 11, 248, 608],
      [62, 6, 248, 596],
      [89, 15, 242, 610],
      [72, 14, 231, 612],
      [50, 13, 264, 610],
      [51, 13, 241, 614],
    ],
  ],
  work: [
    1254,
    1254,
    [
      [85, 15, 247, 608],
      [80, 13, 247, 607],
      [69, 14, 252, 608],
      [81, 15, 250, 608],
      [95, 11, 247, 613],
      [78, 11, 239, 613],
      [77, 11, 248, 617],
      [86, 12, 256, 618],
    ],
  ],
  formal: [
    1254,
    1254,
    [
      [58, 6, 250, 616],
      [62, 8, 253, 619],
      [59, 7, 246, 619],
      [63, 6, 260, 616],
      [61, 6, 254, 621],
      [62, 7, 260, 623],
      [47, 6, 266, 621],
      [53, 6, 252, 619],
    ],
  ],
  men: [
    1254,
    1254,
    [
      [49, 16, 260, 599],
      [55, 13, 247, 597],
      [57, 12, 248, 599],
      [59, 12, 253, 600],
      [57, 14, 256, 608],
      [50, 12, 249, 609],
      [60, 10, 247, 609],
      [63, 8, 254, 609],
    ],
  ],
  "mens-a": [
    1254,
    1254,
    [
      [67, 16, 250, 605],
      [66, 16, 244, 606],
      [63, 16, 249, 606],
      [60, 17, 258, 606],
      [68, 16, 249, 607],
      [66, 16, 245, 607],
      [61, 15, 252, 607],
      [62, 16, 252, 606],
    ],
  ],
  "mens-b": [
    1254,
    1254,
    [
      [72, 14, 248, 609],
      [65, 16, 250, 606],
      [69, 16, 243, 608],
      [68, 15, 252, 607],
      [66, 15, 252, 608],
      [66, 15, 248, 609],
      [65, 15, 248, 609],
      [69, 15, 249, 608],
    ],
  ],
  "mens-c": [
    1254,
    1254,
    [
      [68, 20, 250, 609],
      [67, 25, 242, 609],
      [66, 22, 247, 609],
      [68, 23, 249, 609],
      [69, 20, 245, 613],
      [66, 21, 247, 613],
      [68, 22, 245, 612],
      [67, 23, 248, 614],
    ],
  ],
  unisex: [
    1254,
    1254,
    [
      [71, 30, 245, 605],
      [57, 19, 254, 604],
      [70, 29, 248, 606],
      [65, 20, 255, 605],
      [71, 20, 251, 609],
      [63, 27, 243, 607],
      [68, 15, 246, 611],
      [65, 28, 246, 609],
    ],
  ],
};
const studioSheets = new Map();

function loadStudioSheet(file) {
  if (!studioSheets.has(file)) {
    const sheet = new Image();
    sheet.src = "images/products/" + file + ".png";
    studioSheets.set(file, sheet);
  }
  return studioSheets.get(file);
}

function smoothWeight(value, low, high) {
  const t = Math.max(0, Math.min(1, (value - low) / (high - low)));
  return t * t * (3 - 2 * t);
}

async function displayStudioModel(file, frame) {
  const stage = document.querySelector("#shopResults .wear");
  if (!stage) return;
  const sheet = loadStudioSheet(file);
  try {
    await sheet.decode();
    if (!stage.isConnected) return;
    const [w, h, boxes] = modelBounds[file];
    const [left, top, right, bottom] = boxes[frame];
    const col = frame % 4;
    const start = Math.round(col * w / 4);
    const width = Math.round((col + 1) * w / 4) - start;
    const height = h / 2;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(sheet, start, Math.floor(frame / 4) * height, width, height,
      0, 0, width, height);
    const pixels = ctx.getImageData(0, 0, width, height);
    const rgba = pixels.data;
    const sample = (x, y) => {
      const rgb = [0, 0, 0];
      for (let j = 0; j < 10; j++) {
        const offset = (y * width + x + j) * 4;
        for (let c = 0; c < 3; c++) rgb[c] += rgba[offset + c] / 10;
      }
      return rgb;
    };

    for (let y = 0; y < height; y++) {
      const a = sample(3, y);
      const b = sample(width - 13, y);
      const vertical = smoothWeight(Math.min(y, height - 1 - y), 0, 4);
      for (let x = 0; x < width; x++) {
        const offset = (y * width + x) * 4;
        const t = x / (width - 1);
        let contrast = 0;
        for (let c = 0; c < 3; c++) {
          const base = a[c] + (b[c] - a[c]) * t;
          contrast = Math.max(contrast, Math.abs(rgba[offset + c] - base));
        }
        const side = smoothWeight(Math.min(x, width - 1 - x), 1, 36);
        const tint = Math.abs((rgba[offset] - rgba[offset + 2]) -
          ((1 - t) * (a[0] - a[2]) + t * (b[0] - b[2])));
        const opacity = smoothWeight(Math.max(contrast, tint * 1.7), 9, 22);
        rgba[offset + 3] = Math.round(255 * opacity * side * vertical);
      }
    }
    const count = width * height;
    const visited = new Uint8Array(count);
    const queue = new Uint32Array(count);
    let first = 0;
    let last = 0;
    function visit(i) {
      if (i < 0 || i >= count || visited[i]) return;
      visited[i] = 1;
      if (rgba[i * 4 + 3] < 240) queue[last++] = i;
    }
    for (let i = 0; i < count; i += width) visit(i);
    while (first < last) {
      const i = queue[first++];
      visit(i - 1);
      visit(i + 1);
      visit(i - width);
      visit(i + width);
    }
    for (let i = 0; i < count; i++) {
      if (!visited[i] && (i < width * height * 0.22 || rgba[i * 4 + 3] > 12)) rgba[i * 4 + 3] = 255;
    }
    ctx.putImageData(pixels, 0, 0);
    const scale = 600 / (bottom - top);
    canvas.style.cssText = [
      "position:absolute",
      "width:" + width * scale / 320 * 100 + "%",
      "height:" + height * scale / 660 * 100 + "%",
      "left:" + (160 - (left + right) * scale / 2) / 320 * 100 + "%",
      "top:" + (30 - top * scale) / 660 * 100 + "%",
      "max-width:none"
    ].join(";");
    canvas.setAttribute("aria-hidden", "true");
    stage.replaceChildren(canvas);
    stage.classList.add("ready");
  } catch {
    stage.classList.add("fallback");
    studioSheets.delete(file);
  }
}

function modelImage(file, frame) {
  const [w, h, boxes] = modelBounds[file];
  const [left, top, right, bottom] = boxes[frame];
  const scale = 600 / (bottom - top);
  const col = frame % 4,
    row = Math.floor(frame / 4);
  const x = Math.round((col * w) / 4),
    y = (row * h) / 2;
  const width = Math.round(((col + 1) * w) / 4) - x;
  return `<svg width="100%" height="100%" viewBox="0 0 320 660" aria-hidden="true"><svg x="${160 - ((left + right) * scale) / 2}" y="${30 - top * scale}" width="${width * scale}" height="${(h * scale) / 2}" viewBox="${x} ${y} ${width} ${h / 2}" overflow="hidden"><image href="images/products/${file}.png" width="${w}" height="${h}"/></svg></svg>`;
}
function createShoppingLook(selection) {
  const { occasion, style, budget } = selection;
  const filter = [mode, occasion, style].join("|");
  if (filter !== lastSelection) {
    secondLook = false;
    lastSelection = filter;
  }
  const index = Number(secondLook);
  const slot = Object.keys(SHOP_STYLES).indexOf(style) * 2 + index;
  let file = occasion,
    frame = slot,
    selected = LOOKS[occasion][style][index];
  if (mode === "men" || mode === "unisex") {
    const n =
      mode === "men"
        ? mensFrames[occasion][slot]
        : 32 + 2 * Object.keys(SHOP_OCCASIONS).indexOf(occasion) + index;
    const [title, ...ids] = looks[n];
    file = ["men", "mens-a", "mens-b", "mens-c", "unisex"][Math.floor(n / 8)];
    frame = n % 8;
    selected = {
      title,
      items: ids.map((i) => (typeof i === "number" ? "m" + i : i)),
    };
  }
  const thumbs = [13, 2, 9, 16, 12, 3, 8, 17, 14, 7, 10, 5, 15, 18]
    .map((i) => extra[i])
    .concat(tailoring[1], tailoring[0]);
  return {
    title: selected.title,
    frame,
    file,
    occasion: SHOP_OCCASIONS[occasion],
    style: {
      name:
        mode === "unisex"
          ? "Unisex"
          : (mode === "men" ? "Men · " : "Women · ") + SHOP_STYLES[style].name,
    },
    budget: SHOP_BUDGETS[budget],
    products: selected.items.map((id, i) => {
      const thumb = /^m[0-9]+$/.test(id)
        ? picture(thumbs[Number(id.slice(1))])
        : `<img src="images/products/${id}.png" alt="${escapeHTML(PIECES[id])}">`;
      return { key: id, category: SHOP_CATEGORIES[i], name: PIECES[id], thumb };
    }),
  };
}

function shoppingLookHTML(look) {
  const { frame, file } = look;

  return `
 <article class="shop-look">
 <div class="shop-look-heading">
 <p class="eyebrow">${look.occasion.name} / ${look.style.name} / ${look.budget.name}</p>
 <h3 aria-live="polite">${escapeHTML(look.title)}</h3>
 <div class="look-switch">
 <span>Look ${secondLook ? 2 : 1} of 2</span>
 <button type="button" data-next-look>${secondLook ? "← Back to first look" : "Try another look →"}</button>
 </div>
 </div>
 <div class="sl-canvas">
 <div class="wear" role="img" aria-label="${escapeHTML(look.products.map((p) => p.name).join(", "))}">${modelImage(file, frame)}</div>
 <small>AI styling preview · Products may vary</small>
 </div>
 <div class="sl-shopping">
 <p class="sl-shopping-intro"></p>
 ${look.products
   .map(
     (p, i) => `
 <div class="sl-row">
 <div class="sl-thumb">${p.thumb || "0" + (i + 1)}</div>
 <div class="sl-info"><span>0${i + 1} / ${p.category}</span><h4>${escapeHTML(p.name)}</h4><p></p></div>
 <div class="sl-actions"></div>
 </div>`,
   )
   .join("")}
 </div>
 <div class="sl-budget"><div><span></span><p>${look.budget.name}</p></div><strong></strong></div>
 <p class="sl-note"></p>
 </article>`;
}
function change(value) {
  mode = value;
  try {
    localStorage.setItem(key, mode);
  } catch {}
  picks.forEach((s) => (s.value = mode));
  const men = mode === "men";
  section.lastChild.value = mode === "all" ? "women" : mode;
  $("shop").classList.toggle("neutral", mode === "unisex");
  $("shop").classList.toggle("mens", men);
  secondLook = false;
  resetResults();
  drawWardrobe();
  generateShop();
}

(() => {
  const api = "https://stylelab-stock.yyzyy200677.workers.dev";

  const data = `
m0 N190:su990282/v44418:The_North_Face H76:1293308003
m1 N30:sv071151/y38209 H32.99:1300648004
m2 N27:su816498/396045:Jack_&_Jones H34.99:0979945069
m3 N110:su577367/440054:Nike H27.99:1119476004 N45:su357655/b34358:Adidas
m4 N50:su765802/w63554 N149:sv339106/216607:AllSaints
m5 N16:st958848/m75036 H12.99:1232194015
m6 N20:st844602/h98713 H37.99:1299862002
m7 N79:su359009/e33526:KG_Kurt_Geiger H44.99:1261259004
m8 N249:su944130/w06565:FatFace H279.99:1327794001
m9 N33:sv328023/211817:River_Island H55:1264072001
m10 N35:st061867/831934 H44.99:1207894001
m11 N28:su620384/f29963
m12 N199:su300146/b54987 H169.99:1246905002
m13 N170:su664269/f71178:Dr._Martens N140:sv358065/943907:Jones_Bootmaker
m14 N42:su232015/695185 H49.99:0551200001
m15 N64:su035906/q76885 H84.99:1207871001
university-hoodie H19.99:1257834007 N40:sv131351/v57893:Gap M129:pure-cashmere-zip-up-hoodie/p/clp60690619?color=LIGHTGREY:Autograph A0:asos-design/asos-design-supersoft-zip-through-raglan-sleeve-oversized-hoodie-in-grey-marl/prd/208829465
university-tshirt H4.99:1270848002 N16:sv131780/g91967:Gap M27:pure-cotton-crew-neck-slim-fit-t-shirt/p/clp23058205?color=WHITE:HUSH U0:E468503-000/00?colorDisplayCode=00
university-jeans H12:1297530009 M69:mid-rise-wide-leg-jeans/p/clp22600228?color=MEDBLUEDENIM:White_Stuff M139:high-waisted-wide-leg-jeans/p/clp23090388?color=BLUE:Baukjen P264:agolde/clothing/wide-leg/arc-mid-rise-wide-leg-jeans/46376663163046410:AGOLDE
university-trainers H27.99:1245730001 N32:su818927/y23262 M89:leather-lace-up-trainers/p/clp23060762?color=WHITE:Dune P460:mcqueen/shoes/low-top/suede-trimmed-leather-exaggerated-sole-sneakers/1647597287719664:McQueen A0:asos-design/asos-design-lace-up-trainers-in-white/prd/208879855
date-cardigan M30:air-yarn-collared-relaxed-cropped-cardigan/p/clp61226121?color=IVORY N28:su885844/v19004:Monsoon P885:proenza-schouler/clothing/cardigans/frida-cropped-merino-wool-blend-boucle-cardigan/46376663163212206:Proenza_Schouler
date-cami H17.99:1323131001 N35:sv053850/y77590:Mint_Velvet N7:su551280/am7668 A0:superdry/superdry-lace-trim-satin-cami-top-in-pink/prd/204923119:Superdry
date-skirt M45:satin-textured-midi-slip-skirt/p/clp61279661 N32:su516168/w88961
date-heels H19.55:1281501001 M40:stiletto-heel-peep-toe-slingback-sandals/p/clp61265382?color=BLACK N0:su067193/c36410:Linzi P990:alaia/shoes/high-heel/110-patent-leather-sandals/46376663162946876:Alaia
work-blazer H165:1207317001 U69.9:E460904-000/00 N0:st166086/u68667 P666:ralph-lauren-collection/clothing/blazers/kent-double-breasted-checked-wool-blazer/46376663162909969:Ralph_Lauren
work-blouse H39:1290502001 U29.9:E479071-000/00?colorDisplayCode=00 N0:ls461860/e30247:Lipsy
work-trousers H24.99:0546729002 U34.9:E487959-000/00?colorDisplayCode=09 N0:st274236/c35780
work-loafers H95:0876490001 M60:leather-penny-loafers/p/clp61225132?color=BLACK N0:su798997/w81363 P450:studio-nicholson/shoes/loafers/donovan-leather-loafers/46376663163138004:Studio_Nicholson
formal-blazer H36.55:1290880002 M85:tailored-fit-longline-blazer/p/clp23112258:Sosandar N0:ls359011/e22357:Lipsy P1195:dries-van-noten/clothing/blazers/wool-felt-blazer/46376663163129091:Dries_Van_Noten
formal-blouse H75:1056657003 M28:satin-collared-button-through-shirt/p/clp61229705?color=IVORY N0:ls442257/e28134
formal-trousers H19.99:1138064001 M189:wool-blend-high-waisted-wide-leg-trousers/p/clp23113334?color=BLACK:Jigsaw N0:st166107/c43337
formal-heels M99:leather-pointed-toe-slim-heel-court-shoes/p/clp23113712:Jones_Bootmaker N0:st747176/103177
trench H74.99:1282706001 N0:ls447223/e88181:Gap P279:polo-ralph-lauren/clothing/trench-coats/double-breasted-cotton-gabardine-trench-coat/46376663163050184:Polo_Ralph_Lauren
stripe H19.99:1291546004 N20:su820983/h86287:Friends_Like_These
pleat H57:1294627001 N17.5:su850591/h99750:Cotton_On
flats H22.99:1274476002 N0:su088165/837576
berry H18:1309895001 N98:su742399/h44721:Reiss A0:asos-design/asos-design-faux-leather-bomber-jacket-in-burgundy/prd/208759516
knit N14:su216505/434687 H45:1246098001
silver H45:1084514002 N75:su545160/aw5971:Boden A0:threadbare/threadbare-satin-maxi-skirt-in-silver/prd/204887686:Threadbare
denim H34.99:0523559001 N65:su684863/f93644:Sosandar N31:sv057019/h09832:Yours_Curve
tweed H34.99:1096710009 N0:ls418166/q77479:Lipsy
navy N128:su909878/y32419:Reiss H135:1036821004 A0:asos-design/asos-design-double-breasted-cinch-blazer-in-navy/prd/209454303
sage H87:1261378003 N28:su273006/n28975:FatFace A0:reclaimed-vintage/reclaimed-vintage-knitted-wrap-cardigan-in-sage-green/prd/209803997
rose M42.5:tie-neck-blouse/p/clp23075481?color=PINK:RO_and_ZO N0:su741671/ag5994:Lipsy A0:asos-luxe/asos-luxe-cotton-poplin-blouse-with-pussybow-in-pink/prd/206460932
cream H19.99:1251580004 N0:su936903/y32769 P478:dima-ayad/clothing/wide-leg/plisse-satin-wide-leg-pants/46376663162985743:Dima_Ayad
cargo H79:1169222001 N38:sv117926/g42506 A0:asos-design/asos-design-00s-cargo-trousers-in-washed-khaki/prd/202672867
boots M60:leather-block-heel-ankle-boots/p/clp61226839?color=BROWN N90:su053263/753844:Ravel N60:su356685/e30895:Lotus
ruby H22.99:1291726004 N52:sv020783/y37584 A0:public-desire/public-desire-tatti-slingback-court-heel-in-burgundy/prd/210620722:Public_Desire
  `;

  const shops = {
    H: ["H&M", "www2.hm.com/en_gb/productpage."],
    M: ["M&S", "www.marksandspencer.com/"],
    U: ["UNIQLO", "www.uniqlo.com/uk/en/products/"],
    P: ["NET-A-PORTER", "www.net-a-porter.com/en-gb/shop/product/"],
    N: ["Next", "www.next.co.uk/style/"],
    A: ["ASOS", "www.asos.com/"],
  };

  const catalog = new Map();

  for (const row of data.trim().split("\n")) {
    const [key, ...codes] = row.trim().split(/\s+/);

    catalog.set(
      key,
      codes.map((code) => {
        const [tag, path, brand] = code.split(":");
        const [shop, base] = shops[tag[0]];

        const name = brand ? brand.replaceAll("_", " ") + " · " + shop : shop;

        const url = "https://" + base + path + (tag[0] === "H" ? ".html" : "");

        return {
          name,
          shop,
          url,
          price: Math.round(Number(tag.slice(1)) * 100),
        };
      }),
    );
  }

  const dialog = createRetailerDialog();
  const root = $("shopResults");

  const cash = (amount) => (amount ? money(amount / 100) : "Price unverified");

  const versions = new Map();

  let locks = {};
  let last = "";
  let chosen = [];
  let openKey = "";
  let keys = [];

  function status(product) {
    const labels = {
      yes: "Some stock reported",
      no: "Sold out",
      gone: "Page unavailable",
      unknown: "Stock unverified",
    };

    return (
      (labels[product.state] || labels.unknown) +
      (product.time ? " · " + product.time : "")
    );
  }

  function usable(product) {
    return product.price > 0 && !["no", "gone"].includes(product.state);
  }

  function best(itemKeys, forced, range = shopSelections().budget) {
    const limits = {
      under100: [0, 10000],
      "100to250": [10000, 25000],
      "250to500": [25000, 50000],
      over500: [50000, Infinity],
    };

    const [low, high] = limits[range];

    let combinations = [[]];

    for (const key of itemKeys) {
      const options = (
        forced[key] ? [forced[key]] : catalog.get(key) || []
      ).filter(usable);

      combinations = combinations.flatMap((combination) =>
        options.map((product) => [...combination, product]),
      );
    }

    return combinations
      .map((set) => {
        const total = set.reduce((sum, item) => sum + item.price, 0);

        const diversity = new Set(set.map((item) => item.shop)).size;

        const confirmed = set.filter((item) => item.state === "yes").length;

        const score = confirmed * 10 + diversity;

        return {
          set,
          total,
          score,
        };
      })
      .filter((result) => result.total >= low && result.total < high)
      .sort((a, b) => b.score - a.score || a.total - b.total)[0];
  }

  const oldShoppingLook = shoppingLookHTML;

  shoppingLookHTML = function (look) {
    keys = look.products.map((product) => product.key);

    const id = keys.join() + shopSelections().budget;

    if (last !== id) {
      locks = {};
      last = id;
    }

    let match = best(keys, locks);

    if (!match) {
      locks = {};
      match = best(keys, {});
    }

    chosen = match?.set || [];

    const box = document.createElement("div");

    box.innerHTML = oldShoppingLook(look);

    const get = (selector) => box.querySelector(selector);

    $("shopResultType").textContent = match
      ? "Matched by reference prices"
      : "No complete match";

    get(".sl-budget span").textContent = "Reference total · four pieces";

    get(".sl-budget strong").textContent = match
      ? cash(match.total)
      : "No match in this range";

    if (!match) get(".sl-shopping-intro").classList.add("notice");
    get(".sl-shopping-intro").textContent = match
      ? "Choose a brand to update your outfit within your budget."
      : "Try another look or budget. You can still browse individual products.";

    if (!match) {
      const available = Object.keys(SHOP_BUDGETS).filter((id) =>
        best(keys, {}, id),
      );
      if (available.length) {
        const node = get(".sl-shopping-intro");
        node.textContent = "This look is available at these reference budgets ";
        for (const id of available) {
          const button = document.createElement("button");
          button.type = "button";
          button.dataset.range = id;
          button.textContent = SHOP_BUDGETS[id].name + " →";
          node.append(button);
        }
      }
    }
    get(".sl-note").textContent =
      (mode === "unisex"
        ? "Unisex styling uses pieces from different collections. Check each retailer’s size guide. "
        : "") +
      "Illustrations show similar styles. UK reference prices exclude delivery. Stock can vary by size. " +
      (api
        ? "Stock is requested when you open the brand list."
        : "Online stock checks are currently offline.");

    for (const selector of [".sl-piece", ".sl-thumb"]) {
      box.querySelectorAll(selector).forEach((element, index) => {
        const button = document.createElement("button");

        button.type = "button";
        button.className = element.className;
        button.dataset.choose = index;

        button.setAttribute(
          "aria-label",
          "Choose brand for " + PIECES[keys[index]],
        );

        button.innerHTML = element.innerHTML;
        element.replaceWith(button);
      });
    }

    box.querySelectorAll(".sl-row").forEach((row, index) => {
      const product = chosen[index];

      row.querySelector(".sl-info p").textContent = product
        ? product.name + " · " + cash(product.price) + " · " + status(product)
        : "Choose a brand to see prices";

      row.querySelector(".sl-actions").innerHTML = `
          <button
            class="sl-primary"
            type="button"
            data-choose="${index}"
          >
            Choose Brand ↗
          </button>

          ${
            product
              ? `
                <a
                  class="sl-secondary"
                  href="${escapeHTML(product.url)}"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View Product ↗
                </a>
              `
              : ""
          }
        `;
    });

    return box.innerHTML;
  };

  function show(index, busy = false, error = false) {
    const key = keys[index];

    openKey = key;

    const selection = shopSelections();

    dialog.innerHTML = `
        <div class="retailer-dialog-inner">

          <div class="retailer-dialog-header">
            <span class="retailer-eyebrow">
              STYLELAB / SHOPPING EDIT
            </span>

            <button
              type="button"
              data-retailer-close
              class="retailer-close"
              aria-label="Close"
            >
              ×
            </button>
          </div>

          <h2
            id="retailerChoiceTitle"
            class="retailer-title"
          >
            Choose Your Brand
          </h2>

          <p class="retailer-description">
            ${escapeHTML(PIECES[key])}
          </p>

          <div class="retailer-selection">
            <span>
              ${escapeHTML(SHOP_OCCASIONS[selection.occasion].name)}
            </span>

            <span>
              ${escapeHTML(mode === "unisex" ? "Unisex" : (mode === "men" ? "Men · " : "Women · ") + SHOP_STYLES[selection.style].name)}
            </span>

            <span>
              ${escapeHTML(SHOP_BUDGETS[selection.budget].name)}
            </span>
          </div>

          <p role="status">
            ${
              busy
                ? "Checking prices and stock…"
                : error
                  ? "Check failed. Showing reference information."
                  : api
                    ? "Select a brand or visit a product."
                    : "Reference prices · stock not connected"
            }
          </p>

          <div class="retailer-options">
            ${catalog
              .get(key)
              .map((product, position) => {
                const plan = best(keys, {
                  ...locks,
                  [key]: product,
                });

                const selected = product === chosen[index];

                const sold = ["no", "gone"].includes(product.state);

                return `
                <div class="retailer-option ${selected ? "retailer-best" : ""}">

                  ${
                    selected
                      ? `
                        <span class="retailer-best-label">
                          CURRENT SELECTION
                        </span>
                        <br>
                      `
                      : ""
                  }

                  <strong>
                    ${escapeHTML(product.name)}
                    ·
                    ${cash(product.price)}
                  </strong>

                  <p class="retailer-description">
                    <span class="${
                      product.state === "yes"
                        ? "sl-stock-yes"
                        : sold
                          ? "sl-stock-no"
                          : ""
                    }">
                      ${escapeHTML(status(product))}
                    </span>
                    ·
                    ${product.live ? "Checked price" : "Reference only"}
                  </p>

                  <p class="retailer-match">
                    ${
                      sold
                        ? "Currently unavailable"
                        : !product.price
                          ? "Price needs verification"
                          : plan
                            ? "Outfit total " + cash(plan.total)
                            : "No matching total with current selections"
                    }
                  </p>

                  ${
                    plan && !busy
                      ? `
                        <button
                          type="button"
                          data-pick="${position}"
                        >
                          ${selected ? "Keep selection" : "Select brand"}
                        </button>
                      `
                      : ""
                  }

                  ${
                    product.state !== "gone"
                      ? `
                        <a
                          href="${escapeHTML(product.url)}"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          View Product ↗
                        </a>
                      `
                      : ""
                  }

                </div>
              `;
              })
              .join("")}
          </div>

          <button type="button" data-reset-brands>
            Reset brand choices
          </button>

          <p class="retailer-footer">
            Product images are styling illustrations.
            Changing your brand may update other unlocked
            items to keep your outfit within budget.
            Confirm sizes and availability before purchasing.
          </p>

        </div>
      `;

    if (!dialog.open) {
      dialog.showModal();
    }
  }

  async function open(index) {
    const key = keys[index];
    const token = Symbol();

    versions.set(key, token);

    show(index, Boolean(api));

    if (!api) return;

    let failed = false;

    const list = catalog.get(key);

    try {
      const response = await fetch(api + "?item=" + encodeURIComponent(key), {
        cache: "no-store",
        signal: AbortSignal.timeout(11000),
      });

      const values = await response.json();

      if (
        !response.ok ||
        !Array.isArray(values) ||
        values.length !== list.length
      ) {
        throw new Error("Invalid stock response");
      }

      if (versions.get(key) !== token) return;

      list.forEach((product, position) => {
        const value = values[position];

        product.live = Number.isSafeInteger(value.price) && value.price > 0;

        if (product.live) {
          product.price = value.price;
        }

        product.state = ["yes", "no", "gone"].includes(value.state)
          ? value.state
          : "unknown";

        product.time = new Date().toLocaleTimeString();
      });
    } catch {
      if (versions.get(key) !== token) return;

      failed = true;

      list.forEach((product) => {
        product.live = false;
        product.time = "";

        if (product.state === "yes") {
          product.state = "unknown";
        }
      });
    }

    if (versions.get(key) !== token || !keys.includes(key)) {
      return;
    }

    generateShop();

    if (dialog.open && openKey === key) {
      show(keys.indexOf(key), false, failed);
    }
  }

  root.addEventListener("click", (event) => {
    const range = event.target.closest("[data-range]");
    if (range) {
      const select = bar.querySelectorAll("select")[2];
      select.value = range.dataset.range;
      select.onchange();
      return;
    }
    const button = event.target.closest("[data-choose]");

    if (button) {
      open(Number(button.dataset.choose));
    }
  });

  dialog.addEventListener("click", (event) => {
    const button = event.target.closest("[data-pick]");

    if (button) {
      locks[openKey] = catalog.get(openKey)[Number(button.dataset.pick)];
    } else if (event.target.closest("[data-reset-brands]")) {
      locks = {};
    } else {
      return;
    }

    dialog.close();
    generateShop();
  });
})();
try {
  if (localStorage.getItem(KEY) === null && !items.length) {
    items = DEMO.map((x) => ({ ...x }));
    store(KEY, items);
  }
} catch {}
change(mode);
drawSaved();
page("home");
