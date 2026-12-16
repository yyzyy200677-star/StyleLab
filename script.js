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
  purple: "#9066aa",
  orange: "#d98337",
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
let shopIndex = 0,
  currentLook,
  shopSaved = read("sl_shopping"),
  pinned = new Set(),
  batch = [],
  detected = null,
  originalPhoto = "",
  clearPhoto = "",
  round = 0;
const shopKey = "sl_shopping";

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
  menu133(false);
  $("guide").close();
  pop.close();
  if (name === "stylist" && !results.length) syncStudio();

  document.querySelectorAll(".page").forEach((section) => {
    section.hidden = section.id !== name;
  });

  document.querySelectorAll(".nav-link").forEach((link) => {
    link.classList.toggle("active", link.dataset.page === name);
  });

  if (name === "wardrobe") drawWardrobe();
  if (name === "saved") drawSaved();
  if (name === "shop") generateShop();
  else clearTimeout(timer96);

  window.scrollTo({
    top: 0,
    behavior: "instant",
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
    if (
      ($("origin130").value === "mine" && item.demo) ||
      ($("origin130").value === "demo" && !item.demo)
    )
      return false;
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
  $("noPieces").hidden = !items.length || !!filtered.length;

  const order = $("sort133").value;
  filtered.sort((a, b) =>
    order === "name"
      ? a.name.localeCompare(b.name)
      : order === "colour"
        ? a.color.localeCompare(b.color)
        : Number(!!a.demo) - Number(!!b.demo),
  );
  if (order === "new")
    filtered.splice(
      0,
      filtered.length,
      ...filtered.filter((y) => !y.demo).reverse(),
      ...filtered.filter((y) => y.demo),
    );
  $("more133").hidden = filtered.length <= limit133;
  $("more133").textContent =
    "Show more · " + Math.max(0, filtered.length - limit133) + " left";
  $("mix133").textContent =
    filtered.filter((y) => !y.demo).length +
    " personal · " +
    filtered.filter((y) => y.demo).length +
    " sample";
  $("wardrobeGrid").innerHTML = filtered
    .slice(0, limit133)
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

        <button class="styleOne" data-single="${escapeHTML(item.id)}">Style This Item ↗</button><div class="card-actions">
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
      /\b(blazer|coat|jacket|trench|puffer|parka|bomber|berry)\b|西装|外套|大衣|羽绒服|夹克/,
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
    ["purple", /purple|lilac|紫/],
    ["orange", /orange|橙/],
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
      /\b(hoodie|denim|jeans?|sneakers?|street|cargo|bomber|berry)\b|卫衣|牛仔|运动鞋/,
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

  if (!text.trim() && !detected) {
    $("autoDetectionText").textContent =
      "Enter a clothing name to suggest its details.";
    return;
  }

  const data = detectDetails(text);
  data.color ||= detected?.color;
  data.category ||= detected?.category;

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
  pop.close();
  menu133(false);
  $("itemForm").reset();
  batch = [];
  detected = null;
  originalPhoto = clearPhoto = "";
  $("batch").textContent = "";
  $("itemImage").multiple = !item;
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

  if (photo) $("imagePreview").src = photo;
  else $("imagePreview").removeAttribute("src");
  $("imagePreview").hidden = !photo;
  returnFocus = document.activeElement;
  $("itemModal").hidden = false;
  q(".modal-card").scrollTop = 0;
  $("closeModalBtn").focus();
  $("saveItemBtn").disabled = false;

  document.body.style.overflow = "hidden";
}

function closeModal() {
  $("itemModal").hidden = true;
  returnFocus?.focus();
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
  previousSwap = null;

  pinned.clear();
  displayPins();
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
    demo: !!findPiece(id)?.demo && !photo,
  };

  if (
    items.some(
      (y) =>
        y.id !== id &&
        !y.demo &&
        ((photo && photo === y.image) ||
          name.toLowerCase() === y.name.toLowerCase()),
    ) &&
    !confirm("A similar piece exists. Save another copy?")
  )
    return;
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

  $("origin130").value = "all";
  const remaining = batch.slice();
  closeModal();
  resetResults();
  $("wardrobeSearch").value = "";
  $("categoryFilter").value = $("seasonFilter").value = "all";
  if (
    mode !== "all" &&
    item.collection !== "unisex" &&
    item.collection !== mode
  )
    change(item.collection);
  if (remaining.length) {
    drawWardrobe();
    modal();
    editField.lastChild.value = item.collection;
    batch = remaining;
    nextPhoto();
    return;
  }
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

  undoRemoval = [item, saved.filter((x) => x.itemIds.includes(id))];
  $("restoreOne").hidden = false;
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
  undoRemoval = null;
  $("restoreOne").hidden = true;
  $("origin130").value = "all";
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

  const baseWeather = Math.max(
    0,
    100 -
      Math.abs(
        warmth -
          targetWarmth(
            preferences.temperature -
              (preferences.condition === "snow"
                ? 5
                : preferences.condition === "rain"
                  ? 2
                  : 0),
          ),
      ) *
        24,
  );

  const weather = Math.max(0, baseWeather - climate133(set, preferences));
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
  const items = shortlist(
    visibleItems()
      .filter(allowed)
      .filter((x) => {
        const locked = windowPins().find((y) => y.category === x.category);
        return !locked || x.id === locked.id;
      }),
    preferences,
  );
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
    $("layer").value === "no"
      ? [null]
      : $("layer").value === "yes" ||
          windowPins().some((x) => x.category === "outerwear")
        ? coats
        : (preferences.temperature < 13 ||
              ["rain", "snow"].includes(preferences.condition)) &&
            coats.length
          ? coats
          : [null, ...coats];
  const footwear = shoes.length ? shoes : [null];

  const options = [];

  for (const base of bases) {
    for (const coat of outerwear) {
      for (const shoe of footwear) {
        const group = [...base, coat, shoe].filter(Boolean);

        if (![...pinned].every((id) => group.some((x) => x.id === id)))
          continue;
        options.push({
          prefs: preferences,
          collection: mode,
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

  const previous = new Set(results.map((x) => x.id));
  const bias = learning(preferences);
  const rank = (x) =>
    x.total +
    bias(x) -
    (previous.has(x.id) ? 14 : 0) +
    (round ? Math.random() * (preferences.style === "any" ? 11 : 3) : 0);
  options.forEach((x) => (x.rank = rank(x)));
  options.sort((a, b) => b.rank - a.rank);

  const chosen = [];
  const frequency = new Map();
  while (chosen.length < 6 && chosen.length < options.length) {
    let pick,
      highest = -Infinity;
    for (const option of options) {
      if (chosen.includes(option)) continue;
      const rating =
        option.rank -
        option.itemIds.reduce(
          (n, k) => n + (pinned.has(k) ? 0 : 9) * (frequency.get(k) || 0),
          0,
        );
      if (rating > highest) {
        highest = rating;
        pick = option;
      }
    }
    if (!pick) break;
    chosen.push(pick);
    for (const k of pick.itemIds) frequency.set(k, (frequency.get(k) || 0) + 1);
  }
  return chosen;
}

function isSaved(id) {
  return saved.some((look) => look.id === id);
}

function renderResults() {
  updateBar();
  $("outfitResults").innerHTML = results.length
    ? results.map(outfitHTML).join("")
    : `
      <div class="empty-state inside">
        <h3>No matching outfit yet.</h3>

        <p>
          Try releasing a lock or adjusting outerwear. You need a dress or a top and bottom.
        </p>

        <button class="btn dark" data-page="wardrobe">
          Open Wardrobe
        </button>
      </div>
    `;
}

function preferencesNow() {
  return {
    temperature: Number($("temperatureInput").value),
    condition: $("weather").value,
    occasion: $("occasionInput").value,
    style: $("styleInput").value,
    mode: $("recommendationMode").value,
    colourWeight: Number($("colourWeight").value),
  };
}
function generate(quiet = false) {
  const preferences = preferencesNow();
  if (
    $("temperatureInput").value.trim() === "" ||
    !Number.isFinite(preferences.temperature) ||
    preferences.temperature < -20 ||
    preferences.temperature > 50
  ) {
    results = [];
    renderResults();
    notify("Enter a temperature between -20 and 50°C.");
    return;
  }

  clearTimeout(waitInput);
  previousSwap = null;
  round++;
  results = assemble(preferences);
  recent133 = [
    ...new Map(
      [...results.slice(0, 2), ...recent133].map((x) => [x.id, x]),
    ).values(),
  ].slice(0, 10);

  $("resultsCount").textContent = `${results.length} suggested looks`;

  renderResults();
  if (quiet === true) return;
  if (matchMedia("(max-width:800px)").matches)
    requestAnimationFrame(() =>
      q(".studio-main").scrollIntoView({ block: "start" }),
    );

  notify(
    results.length ? "Your outfits are ready." : "More clothing is needed.",
  );
}

function updateSavedCount() {
  const n = saved.length + shopSaved.length + new Set(memo.list || []).size;
  $("savedCount").textContent = n ? "(" + n + ")" : "";
}

function toggleSaved(id) {
  const outfit =
    results.find((look) => look.id === id) ||
    saved.find((look) => look.id === id) ||
    recent133.find((x) => x.id === id);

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

  $("savedEmpty").hidden = valid.length + shopSaved.length > 0;

  $("savedLooksGrid").innerHTML = valid.map(outfitHTML).join("");
  filterSaved();
  planner();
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

let customCap = 0;
const SHOP_BUDGETS = {
  custom: {
    get name() {
      return "Up to " + money(customCap);
    },
  },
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
  capField.hidden = selection.budget !== "custom";
  budgetSelect.querySelector('[value="custom"]').textContent = capField.hidden
    ? "Custom amount…"
    : SHOP_BUDGETS.custom.name;
  const look = createShoppingLook(selection);

  $("shopResultType").textContent = look.featured
    ? "Featured product selection"
    : "Personalised styling plan";

  $("shopResults").innerHTML = shoppingLookHTML(look);
  displayStudioModel(look.file, look.frame);
  requestStock();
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
    menu133(false);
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
    shopIndex =
      (shopIndex +
        currentLook.count +
        (nextLook.hasAttribute("data-prev") ? -1 : 1)) %
      currentLook.count;
    focusLook = "";

    generateShop();

    $("shopResults")
      .querySelector("[data-next-look]")
      ?.focus({ preventScroll: true });

    return;
  }
});
$("itemName").addEventListener("input", applyDetection);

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
$("itemName").closest("label").before(editField);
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
const section = field("Shop collection", labels);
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
  mix1: [
    1254,
    1254,
    [
      [63, 13, 251, 601],
      [71, 24, 240, 601],
      [63, 10, 252, 601],
      [84, 24, 241, 601],
      [60, 14, 253, 607],
      [68, 20, 246, 606],
      [60, 15, 257, 607],
      [68, 28, 249, 607],
    ],
  ],
  mix2: [
    1254,
    1254,
    [
      [70, 13, 251, 605],
      [72, 25, 238, 605],
      [67, 14, 249, 605],
      [71, 23, 250, 605],
      [66, 17, 252, 608],
      [82, 17, 238, 608],
      [65, 16, 249, 608],
      [68, 27, 249, 607],
    ],
  ],
  mix3: [
    1254,
    1254,
    [
      [64, 12, 251, 609],
      [76, 21, 238, 608],
      [66, 14, 246, 607],
      [67, 21, 255, 606],
      [68, 9, 249, 611],
      [73, 15, 245, 611],
      [61, 10, 251, 613],
      [74, 16, 237, 611],
    ],
  ],
  "mens-d": [
    1254,
    1254,
    [
      [65, 7, 253, 597],
      [66, 9, 249, 596],
      [66, 7, 246, 596],
      [63, 7, 253, 596],
      [64, 5, 241, 610],
      [66, 9, 249, 609],
      [61, 5, 254, 610],
      [66, 7, 252, 609],
    ],
  ],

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
    const start = Math.round((col * w) / 4);
    const width = Math.round(((col + 1) * w) / 4) - start;
    const height = h / 2;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(
      sheet,
      start,
      Math.floor(frame / 4) * height,
      width,
      height,
      0,
      0,
      width,
      height,
    );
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
        const tint = Math.abs(
          rgba[offset] -
            rgba[offset + 2] -
            ((1 - t) * (a[0] - a[2]) + t * (b[0] - b[2])),
        );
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
      if (!visited[i] && (i < width * height * 0.22 || rgba[i * 4 + 3] > 12))
        rgba[i * 4 + 3] = 255;
    }
    ctx.putImageData(pixels, 0, 0);
    const scale = 600 / (bottom - top);
    canvas.style.cssText = [
      "position:absolute",
      "width:" + ((width * scale) / 320) * 100 + "%",
      "height:" + ((height * scale) / 660) * 100 + "%",
      "left:" + ((160 - ((left + right) * scale) / 2) / 320) * 100 + "%",
      "top:" + ((30 - top * scale) / 660) * 100 + "%",
      "max-width:none",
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
names.push(
  ..."Olive Field Jacket|Brown Leather Jacket|White Dress Shirt|Burgundy Shirt|Grey Trousers|Blue Jeans|Cream Knit|Brown Chelsea Boots|Forest Sweatshirt|Navy Polo|Breton Stripe|Cargo Shorts|Navy Canvas Trainers|Burgundy Quarter Zip|Beige Trench|White Trainers".split(
    "|",
  ),
);
names.forEach((name, i) => (PIECES["m" + i] = name));
const additional = [
  [16, 5, 2, 31],
  [15, 11, 6, 31],
  [8, 5, 21, 7],
  ["date-cardigan", 11, 2, 31],
  ["berry", 5, 2, 13],
  [17, 9, 21, 31],
  [0, 24, 21, 31],
  [4, 1, 6, 3],
  [12, 9, 10, 14],
  [15, 5, 20, 14],
  [30, 11, 10, 7],
  [12, 18, 20, 23],
  [8, 19, 6, 7],
  ["date-cardigan", 18, 10, 7],
  [15, 9, 2, 31],
  [16, 11, 6, 3],
  [12, 18, 10, 14],
  [15, 9, 20, 14],
  [15, 18, 10, 14],
  [12, 11, 20, 14],
  [15, 19, 20, 7],
  [8, 18, 10, 23],
  [12, 5, 2, 13],
  [15, 5, 10, 3],
  [16, 24, 27, 28],
  [4, 25, 21, 31],
  [17, 22, 21, 23],
  [12, 29, 20, 14],
  [30, 26, 10, 31],
  [15, 19, 20, 23],
  [12, 18, 10, 14],
  [15, 18, 20, 14],
];
const titles =
  "Field Notes|The Common Room|Café Suede|Soft Light|Red Room|Night Walk|Winter Green|Sand & Sky|Graphite|New Office|First Meeting|Light & Shade|Merlot|Ivory Layers|After Hours|Open Studio|Gallery Night|Quiet Structure|Dress Circle|Blue Hour|Red Velvet|Last Light|Black Box|Midnight Blue|Fresh Air|A Sunday Away|Leather & Cream|Winter Wine|Coastline|Garnet|The Recital|Navy & Stone".split(
    "|",
  );
additional.forEach((a, i) => looks.push([titles[i], ...a]));
const uni = {
  university: [32, 40, 41, 42, 43, 33, 46, 47],
  date: [34, 53, 51, 50, 44, 45, 35, 55],
  work: [37, 48, 49, 52, 54, 36, 38, 39],
  formal: [56, 57, 58, 59, 60, 61, 62, 63],
};
const gallery = [];
for (const occ in mensFrames)
  for (const [s, style] of Object.keys(SHOP_STYLES).entries())
    for (let i = 0; i < 2; i++)
      for (const group of ["women", "men", "unisex"]) {
        let frame = s * 2 + i,
          file = occ,
          { title, items } = LOOKS[occ][style][i];
        if (group !== "women") {
          let n = (group === "men" ? mensFrames : uni)[occ][frame];
          const r = [11, 17, 15, 19, 23, 27, 29, 31].indexOf(n);
          if (r >= 0) n = 64 + r;
          else n = { 48: 19, 56: 27, 63: 31 }[n] ?? n;
          title = looks[n][0];
          items = looks[n]
            .slice(1)
            .map((x) => (typeof x === "number" ? "m" + x : x));
          file = [
            "men",
            "mens-a",
            "mens-b",
            "mens-c",
            "unisex",
            "mix1",
            "mix2",
            "mix3",
            "mens-d",
          ][Math.floor(n / 8)];
          frame = n % 8;
        }
        gallery.push({
          id: file + "-" + frame,
          group,
          occ,
          style,
          title,
          items,
          file,
          frame,
        });
      }
const thumbs = [13, 2, 9, 16, 12, 3, 8, 17, 14, 7, 10, 5, 15, 18]
  .map((i) => extra[i])
  .concat(
    tailoring[1],
    tailoring[0],
    ...tailoring.slice(2),
    ...[0, 1, 6, 11, 19, 4].map((i) => extra[i]),
  );
function createShoppingLook({ occasion, style, budget }) {
  const filter = [mode, occasion, style, budget].join("|");
  if (lastSelection !== filter) {
    shopIndex = 0;
    lastSelection = filter;
    focusLook = "";
    locks = {};
  }
  const pool = gallery.filter(
    (x) => x.occ === occasion && (mode === "all" || mode === x.group),
  );
  const exact = pool.filter((x) => x.style === style);
  if (occasion === "formal") exact.sort((a, b) => formal133(b) - formal133(a));
  const good = exact.filter((x) => best(x.items, {}));
  let list = good.length
    ? [...good, ...exact.filter((x) => !good.includes(x))]
    : [...pool.filter((x) => x.style !== style && best(x.items, {})), ...exact];
  const preferred = pool.find((y) => y.id === focusLook);
  if (preferred && !list.includes(preferred)) list.push(preferred);
  if (focusLook && list.some((x) => x.id === focusLook))
    shopIndex = list.findIndex((x) => x.id === focusLook);
  const x = list[shopIndex % list.length];
  focusLook = x.id;
  if (currentLook?.id !== x.id) locks = {};
  currentLook = {
    ...x,
    count: list.length,
    position: "Look " + (list.indexOf(x) + 1) + " of " + list.length,
    alternative: x.style !== style,
    occasion: SHOP_OCCASIONS[occasion],
    style: { name: labels[x.group] + " · " + SHOP_STYLES[x.style].name },
    budget: SHOP_BUDGETS[budget],
    products: x.items.map((id, i) => {
      const t = thumbs[Number(id.slice(1))];
      const png = { m30: "trench", m31: "university-trainers" }[id] || id;
      return {
        key: id,
        name: PIECES[id],
        category: SHOP_CATEGORIES[i],
        thumb:
          /^m\d+$/.test(id) && t
            ? picture(t)
            : `<img src="images/products/${png}.png" alt="${escapeHTML(PIECES[id])}">`,
      };
    }),
  };
  return currentLook;
}
function shoppingLookHTML(look) {
  const { frame, file } = look;

  return `
 <article class="shop-look">
 <div class="shop-look-heading">
 <p class="eyebrow">${look.occasion.name} / ${look.style.name} / ${look.budget.name}</p>
 <h3 aria-live="polite">${escapeHTML(look.title)}</h3>
 <div class="look-switch">
 <span>${look.position} <button data-bookmark>${shopSaved.some((x) => x.id === look.id) ? "♥ Saved" : "♡ Save"}</button></span>
 <button type="button" data-next-look data-prev>← Previous</button><button type="button" data-next-look>Next look →</button>
 </div>
 </div>
 <div class="sl-canvas">
 <div class="wear" role="img" aria-label="${escapeHTML(look.products.map((p) => p.name).join(", "))}">${modelImage(file, frame)}</div>
 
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
  limit133 = 24;
  cover133(value);
  try {
    localStorage.setItem(key, mode);
  } catch {}
  picks.forEach((s) => (s.value = mode));
  const men = mode === "men";
  section.lastChild.value = mode;
  pinned.clear();
  displayPins();
  shopIndex = 0;

  $("shop").classList.toggle("mens", men);

  resetResults();
  drawWardrobe();
  if (!$("shop").hidden) generateShop();
}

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

for (const [key, name, price, url] of [
  [
    "m17",
    "Trendy Jacket",
    13200,
    "https://www.trendyjacket.co.uk/products/mens-chocolate-brown-leather-jacket",
  ],
  [
    "m17",
    "House of Leather",
    12900,
    "https://houseofleatheruk.com/collections/mens-leather-outerwear/products/mens-classic-leather-biker-style-jacket-ethan-brown?oldvariant=31925923971190&variant=31925924003958",
  ],
  [
    "m18",
    "Tailor Store",
    9295,
    "https://www.tailorstore.com/uk/en/our-dress-shirts/all-shirts/white-formal-shirt",
  ],
  ["m20", "Tu · Argos", 1120, "https://www.argos.co.uk/product/tuc144564809"],
  [
    "m20",
    "Charles Tyrwhitt",
    19000,
    "https://www.charlestyrwhitt.com/uk/italian-suit-trousers-%E2%80%93-grey/SUL0412GRY.html",
  ],
  [
    "m22",
    "Sartorial",
    1999,
    "https://sartorialshoes.com/collections/mens-crew-neck-jumpers/products/men-s-pure-cotton-cream-crew-neck-jumper",
  ],
  [
    "m22",
    "River Island",
    1400,
    "https://www.riverisland.com/p/cream-slim-fit-textured-embroidered-jumper-373630",
  ],
  [
    "m23",
    "Sartorial",
    10999,
    "https://sartorialshoes.com/collections/chelsea/products/men-s-brown-grain-leather-lightweight-chunky-sole-chelsea-boots",
  ],
  [
    "m23",
    "Threadbare",
    6000,
    "https://threadbare.com/products/threadbare-mens-brown-chelsea-boots-tbmj11563b",
  ],
  [
    "m24",
    "Finisterre",
    10000,
    "https://finisterre.com/products/mens-organic-cotton-warran-heavy-weight-sweatshirt-forest-green",
  ],
  [
    "m26",
    "Far Afield",
    8000,
    "https://farafieldclothing.com/products/fundamentals-breton-stripe-tshirt-sand",
  ],
  ["m26", "FatFace", 2950, "https://www.fatface.com/style/su655866/k90372"],
  [
    "m27",
    "JACK1T",
    2760,
    "https://jack1t.com/collections/mens-sale/products/mens-olive-cargo-shorts-nova-dusty-olive",
  ],
  [
    "m27",
    "Weird Fish",
    6000,
    "https://www.weirdfish.co.uk/p/offers/mens-offers/i/rigney-cargo-shorts-dark-olive-202723",
  ],
  [
    "knit",
    "YAS · ASOS",
    2400,
    "https://www.asos.com/yas/yas-sleeveless-cami-knit-top-in-black-black/prd/206634052",
  ],
  [
    "knit",
    "TK Maxx",
    1699,
    "https://www.tkmaxx.com/uk/en/women/clothing/tops/black-racer-back-knit-top/p/53060049",
  ],
  [
    "berry",
    "3rd Street",
    5000,
    "https://3rdstreetuk.com/collections/womens-bomber-jackets/products/womens-leather-oversized-funnel-neck-bomber-jacket-saskia-burgundy",
  ],
  [
    "m11",
    "Tailor Store",
    7900,
    "https://www.tailorstore.com/uk/en/our-dress-shirts/all-shirts/light-blue-oxford-shirt",
  ],
  [
    "m15",
    "Harrington Oxford",
    7195,
    "https://harringtonoxford.co.uk/collections/jackets/products/tailored-smart-blazer-men-navy",
  ],
  [
    "m14",
    "Charles Tyrwhitt",
    14900,
    "https://www.charlestyrwhitt.com/uk/leather-oxford-shoes---black/SHC0246BLK10R.html?marketing=true&marketingCode=gbpdefault",
  ],
  [
    "silver",
    "4th & Reckless",
    3800,
    "https://4thandreckless.com/products/silver-satin-maxi-skirt-dara?variant=41378127216753",
  ],
  [
    "silver",
    "Needs No Label",
    5000,
    "https://www.needsnolabel.com/collections/skirts/products/silver-satin-maxi-skirt",
  ],
  [
    "formal-heels",
    "Dune London",
    7100,
    "https://www.dunelondon.com/charming-embellished-court-shoes-black-0094503940029786.html?geCountry=GB",
  ],
  [
    "m31",
    "Reebok",
    9000,
    "https://www.reebok.eu/en-gb/products/classic-leathleteer-mens-trainers-100279150-279150?variant=58180157800796",
  ],
  [
    "formal-trousers",
    "River Island",
    3600,
    "https://www.riverisland.com/p/black-soft-touch-wide-leg-trousers-952452",
  ],
  [
    "formal-trousers",
    "River Island",
    4600,
    "https://www.riverisland.com/p/black-belted-wide-leg-trousers-947189",
  ],
  [
    "flats",
    "schuh",
    2499,
    "https://www.schuh.co.uk/womens/schuh-lisbeth-crochet-ballerina-pale-pink-flat-shoes/1364773370/",
  ],
  [
    "formal-heels",
    "Clarks",
    6500,
    "https://www.clarks.com/en-gb/zarey-bella/26327285-p",
  ],
  [
    "m30",
    "Giesto (mac coat) · Debenhams",
    7036,
    "https://www.debenhams.com/product/giesto-men-s-single-breasted-mac-coat_p-35eaa574-4ce7-4c6c-b042-70cd1bcf6766",
  ],
  [
    "m0",
    "Primark",
    3500,
    "https://www.primark.com/en-gb/p/thermolite-puffer-jacket-black-991144751804",
  ],
  [
    "m3",
    "Primark",
    1800,
    "https://www.primark.com/en-gb/p/slip-on-low-top-trainers-grey-991169180706",
  ],
  [
    "m4",
    "Primark",
    3000,
    "https://www.primark.com/en-gb/p/borg-collar-denim-jacket-mid-blue-991185919510",
  ],
  [
    "m5",
    "Primark",
    250,
    "https://www.primark.com/en-gb/p/regular-fit-t-shirt-white-991091299002",
  ],
  [
    "m8",
    "Primark",
    4000,
    "https://www.primark.com/en-gb/p/faux-suede-flight-jacket-brown-991182872616",
  ],
  [
    "m10",
    "Primark",
    1200,
    "https://www.primark.com/en-gb/p/slim-fit-chino-trousers-navy-991190415528",
  ],
  [
    "m11",
    "Primark",
    1000,
    "https://cdn-tiapef.primark.com/en-gb/p/pure-cotton-regular-fit-oxford-shirt-light-blue-991183046504",
  ],
  [
    "m13",
    "Primark",
    2200,
    "https://www.primark.com/en-gb/p/cordura-lace-up-hiking-boots-black-991182625804",
  ],
  [
    "m14",
    "Primark",
    1800,
    "https://cdn-tiapef.primark.com/en-gb/p/lace-up-oxford-shoes-black-991162964804",
  ],
  [
    "m15",
    "Primark",
    3500,
    "https://www.primark.com/en-gb/p/pinstripe-single-breasted-suit-jacket-navy-991188703528",
  ],
  [
    "m18",
    "Primark",
    1400,
    "https://www.primark.com/en-gb/p/2pk-regular-fit-formal-shirts-white-991172086002",
  ],
  [
    "m19",
    "Primark",
    1400,
    "https://www.primark.com/en-gb/p/pure-cotton-check-shirt-burgundy-991186887368",
  ],
  [
    "m20",
    "Primark",
    1400,
    "https://www.primark.com/en-gb/p/formal-twill-trousers-grey-991007107706",
  ],
  [
    "m21",
    "Primark",
    1400,
    "https://www.primark.com/en-gb/p/mid-rise-straight-leg-jeans-indigo-991191962526",
  ],
  [
    "m22",
    "Primark",
    1400,
    "https://cdn-tiapef.primark.com/en-gb/p/crew-neck-knit-jumper-ecru-991185530108",
  ],
  [
    "m23",
    "Primark",
    1800,
    "https://cdn-tiapef.primark.com/en-gb/p/chelsea-boots-brown-991181227616",
  ],
  [
    "m25",
    "Primark",
    1400,
    "https://www.primark.com/en-gb/p/the-edit-textured-zip-polo-shirt-navy-991182041528",
  ],
  [
    "m26",
    "Primark",
    1000,
    "https://www.primark.com/en-gb/p/pure-cotton-striped-long-sleeve-t-shirt-blue-991200051505",
  ],
  [
    "m31",
    "Primark",
    1800,
    "https://www.primark.com/en-gb/p/contrast-stitch-low-top-trainers-white-991181851002",
  ],
  ["m2", "Next", 1000, "https://www.next.co.uk/style/su695694/d87208"],
  ["m7", "Next", 2700, "https://www.next.co.uk/style/sv170055/835858"],
  ["m6", "Next", 1750, "https://www.next.co.uk/style/sv389002/f93779"],
  ["m16", "Next", 1250, "https://www.next.co.uk/style/su789920/w75747"],
  ["m19", "Next", 1850, "https://www.next.co.uk/style/su436887/ac8824"],
  ["m27", "Next", 1100, "https://www.next.co.uk/style/sv074330/g26002"],
  ["m29", "Next", 1400, "https://www.next.co.uk/style/su224413/227403"],
  ["m25", "Next", 900, "https://www.next.co.uk/style/su623505/f34472"],
  ["m6", "H&M", 2600, "https://www2.hm.com/en_gb/productpage.1299862002.html"],
  ["m24", "H&M", 1000, "https://www2.hm.com/en_gb/productpage.1308076008.html"],
  ["m25", "H&M", 2799, "https://www2.hm.com/en_gb/productpage.1311086009.html"],
  ["m19", "H&M", 1799, "https://www2.hm.com/en_gb/productpage.0497787012.html"],
  ["m12", "H&M", 5499, "https://www2.hm.com/en_gb/productpage.1225636005.html"],
  ["m7", "H&M", 3825, "https://www2.hm.com/en_gb/productpage.1261259004.html"],
  ["m9", "H&M", 5500, "https://www2.hm.com/en_gb/productpage.1264072001.html"],
  ["m15", "H&M", 7499, "https://www2.hm.com/en_gb/productpage.1099963001.html"],
  ["m4", "H&M", 5499, "https://www2.hm.com/en_gb/productpage.1283781001.html"],
  ["m28", "H&M", 2799, "https://www2.hm.com/en_gb/productpage.1332799002.html"],
  ["m30", "H&M", 7499, "https://www2.hm.com/en_gb/productpage.1267636002.html"],
  ["m29", "H&M", 3799, "https://www2.hm.com/en_gb/productpage.1300434003.html"],
  [
    "m9",
    "Onfire · MandM",
    1299,
    "https://www.mandmdirect.com/gb/en/product/of35354/onfire-mens-roll-neck-sweater-black",
  ],
  [
    "m4",
    "Onfire · MandM",
    2199,
    "https://www.mandmdirect.com/gb/en/product/of41366/onfire-mens-denim-jacket-dark-blue",
  ],
  [
    "m11",
    "OFFICINE GENERALE · MR PORTER",
    5400,
    "https://www.mrporter.com/en-gb/mens/product/officine-generale/clothing/plain-shirts/slim-fit-cotton-oxford-shirt/4068790126532917",
  ],
  [
    "m12",
    "HERNO · MR PORTER",
    47800,
    "https://www.mrporter.com/en-gb/mens/product/herno/clothing/winter-coats/wool-blend-overcoat/46376663162875009",
  ],
  [
    "m15",
    "MR P · MR PORTER",
    29000,
    "https://www.mrporter.com/en-gb/mens/product/mr-p/clothing/suit-jackets/slim-fit-super-150s-wool-twill-suit-jacket/46376663162889332",
  ],
  [
    "m8",
    "MR P · MR PORTER",
    29800,
    "https://www.mrporter.com/en-gb/mens/product/mr-p/clothing/leather-jackets/suede-coach-jacket/46376663162904141",
  ],
  [
    "m14",
    "MR P · MR PORTER",
    39500,
    "https://www.mrporter.com/en-gb/mens/product/mr-p/shoes/derby-shoes/leather-oxford-shoes/46376663163066145",
  ],
  [
    "m10",
    "CONNOLLY · MR PORTER",
    35000,
    "https://www.mrporter.com/en-gb/mens/product/connolly/clothing/casual-trousers/straight-leg-cotton-blend-twill-trousers/46376663163256044",
  ],
  [
    "m2",
    "CANALI · MR PORTER",
    29400,
    "https://www.mrporter.com/en-gb/mens/product/canali/clothing/straight-jeans/straight-leg-jeans/46376663163067454",
  ],
  [
    "m7",
    "MR P · MR PORTER",
    32500,
    "https://www.mrporter.com/en-gb/mens/product/mr-p/shoes/loafers/venetian-leather-loafers/46376663163066140",
  ],
  [
    "m5",
    "MR P · MR PORTER",
    9500,
    "https://www.mrporter.com/en-gb/mens/product/mr-p/clothing/long-sleeve-t-shirts/cotton-jersey-t-shirt/46376663162890135",
  ],
  [
    "m17",
    "424 · MR PORTER",
    94000,
    "https://www.mrporter.com/en-gb/mens/product/424/clothing/leather-jackets/leather-jacket/46376663163004570",
  ],
  [
    "m16",
    "MR P · MR PORTER",
    11900,
    "https://www.mrporter.com/en-gb/mens/product/mr-p/clothing/lightweight-waterproof-jackets/recycled-shell-field-jacket/1647597358253692",
  ],
  [
    "m9",
    "MR P · MR PORTER",
    19500,
    "https://www.mrporter.com/en-gb/mens/product/mr-p/clothing/rollnecks/regular-fit-merino-wool-rollneck-sweater/1647597320209261",
  ],
  [
    "m21",
    "FRAME · MR PORTER",
    28000,
    "https://www.mrporter.com/en-gb/mens/product/frame/clothing/straight-jeans/the-classic-straight-leg-jeans/46376663163164150",
  ],
  [
    "work-trousers",
    "Primark",
    1400,
    "https://www.primark.com/en-gb/p/ponte-wide-leg-trousers-black-991181526804",
  ],
  [
    "date-heels",
    "Primark",
    600,
    "https://www.primark.com/en-gb/p/strappy-block-heel-sandals-black-991169064804",
  ],
  [
    "date-cardigan",
    "Primark",
    800,
    "https://www.primark.com/en-gb/p/crew-neck-cardigan-ivory-991133505006",
  ],
  [
    "work-blazer",
    "Primark",
    3000,
    "https://cdn-tiapef.primark.com/en-gb/p/structured-high-neck-blazer-grey-991193471706",
  ],
  [
    "university-hoodie",
    "Primark",
    800,
    "https://www.primark.com/en-gb/p/essential-zip-through-hoodie-grey-marl-991136396720",
  ],
  [
    "university-trainers",
    "Primark",
    1000,
    "https://www.primark.com/en-gb/p/classic-low-top-trainers-white-991195898002",
  ],
  [
    "work-loafers",
    "Primark",
    1000,
    "https://www.primark.com/en-gb/p/formal-loafers-black-991124056804",
  ],
  [
    "formal-blazer",
    "Primark",
    2800,
    "https://www.primark.com/en-gb/p/cropped-high-neck-blazer-black-991193159804",
  ],
  [
    "boots",
    "Primark",
    2800,
    "https://www.primark.com/en-gb/p/slouchy-diamante-ankle-boots-chocolate-991191779622",
  ],
  [
    "ruby",
    "Primark",
    1800,
    "https://www.primark.com/en-gb/p/glossy-toe-cap-slingback-court-heels-burgundy-991191620368",
  ],
  [
    "cargo",
    "Primark",
    1600,
    "https://cdn-tiapef.primark.com/en-gb/p/barrel-leg-cargo-trousers-khaki-991179660416",
  ],
  [
    "university-tshirt",
    "Primark",
    700,
    "https://www.primark.com/en-gb/p/ultimate-cotton-crew-neck-tee-white-991170602002",
  ],
  [
    "silver",
    "Matalan",
    3800,
    "https://www.matalan.co.uk/p/clothing/gini-london-silver-satin-maxi-skirt/16809847/",
  ],
  [
    "m1",
    "MR P · MR PORTER",
    5800,
    "https://www.mrporter.com/en-gb/mens/product/mr-p/clothing/hoodies/cotton-jersey-hoodie/1647597343232350",
  ],
  [
    "m22",
    "WILLIAM LOCKIE · MR PORTER",
    17500,
    "https://www.mrporter.com/en-gb/mens/product/william-lockie/clothing/crew-necks/cable-knit-wool-sweater/46376663163148288",
  ],
  [
    "m24",
    "MR P · MR PORTER",
    6600,
    "https://www.mrporter.com/en-gb/mens/product/mr-p/clothing/sweatshirts/cotton-jersey-sweatshirt/1647597356885510",
  ],
  [
    "m23",
    "MR P · MR PORTER",
    34500,
    "https://www.mrporter.com/en-gb/mens/product/mr-p/shoes/chelsea-boots/leather-chelsea-boots/46376663163123012",
  ],
  [
    "m29",
    "RRL · MR PORTER",
    71000,
    "https://www.mrporter.com/en-gb/mens/product/rrl/clothing/knitted-zip-throughs/embroidered-wool-half-zip-sweater/46376663163121490",
  ],
  [
    "m18",
    "CHARVET · MR PORTER",
    56000,
    "https://www.mrporter.com/en-gb/mens/product/charvet/clothing/formal-shirts/classic-collar-slim-fit-cotton-shirt/3024088872826521",
  ],
  [
    "m25",
    "MR P · MR PORTER",
    5000,
    "https://www.mrporter.com/en-gb/mens/product/mr-p/clothing/short-sleeve-polo-shirts/cotton-polo-shirt/1647597307269458",
  ],
  [
    "m6",
    "MR P · MR PORTER",
    14500,
    "https://www.mrporter.com/en-gb/mens/product/mr-p/clothing/casual-trousers/samuel-straight-leg-organic-cotton-blend-twill-chinos/46376663162901264",
  ],
  ["m1", "self. · Next", 1250, "https://www.next.co.uk/style/su172984/w65619"],
  ["m17", "Next", 1300, "https://www.next.co.uk/style/su272269/647409"],
  ["m16", "Gap · Next", 1800, "https://www.next.co.uk/style/ls447799/e89335"],
  ["m7", "Next", 1900, "https://www.next.co.uk/style/su935894/al1367"],
  ["m9", "Next", 1400, "https://www.next.co.uk/style/su825642/f08698"],
  [
    "m0",
    "Gym King · Next",
    7000,
    "https://www.next.co.uk/style/su926292/g50403",
  ],
  ["m4", "Next", 2900, "https://www.next.co.uk/style/su765813/w63534"],
  [
    "date-skirt",
    "Yumi · Next",
    1800,
    "https://www.next.co.uk/style/su880398/e92887",
  ],
  ["navy", "Next", 1300, "https://www.next.co.uk/style/su177385/q98085"],
  [
    "sage",
    "Reiss · Next",
    5400,
    "https://www.next.co.uk/style/su528079/au9701",
  ],
  [
    "tweed",
    "Gina Bacconi · Next",
    8000,
    "https://www.next.co.uk/style/su951932/w10276",
  ],
  [
    "cream",
    "Friends Like These · Next",
    1350,
    "https://www.next.co.uk/style/su554104/am8818",
  ],
  ["knit", "Next", 400, "https://www.next.co.uk/style/su276035/b06711"],
  ["date-cami", "Next", 1400, "https://www.next.co.uk/style/su984321/v44140"],
  [
    "university-jeans",
    "Next",
    1250,
    "https://www.next.co.uk/style/su177321/362355",
  ],
  [
    "date-heels",
    "Linzi · Next",
    1800,
    "https://www.next.co.uk/style/su067193/c36410",
  ],
  [
    "formal-blazer",
    "Sosandar · Next",
    3800,
    "https://www.next.co.uk/style/su882530/v17740",
  ],
  [
    "work-blouse",
    "Joe Browns · Next",
    2800,
    "https://www.next.co.uk/style/sv054859/v72022",
  ],
  [
    "boots",
    "Lotus · Next",
    1950,
    "https://www.next.co.uk/style/su356402/e30881",
  ],
  [
    "work-loafers",
    "Next",
    2000,
    "https://www.next.co.uk/style/su471897/aj0411",
  ],
  ["m3", "Next", 3800, "https://www.next.co.uk/style/su167437/ac0451"],
  ["m20", "H&M", 2799, "https://www2.hm.com/en_gb/productpage.1259368002.html"],
  ["m27", "H&M", 4900, "https://www2.hm.com/en_gb/productpage.1293794002.html"],
  ["m31", "H&M", 2799, "https://www2.hm.com/en_gb/productpage.1289931001.html"],
  [
    "flats",
    "Primark",
    700,
    "https://www.primark.com/en-gb/p/cut-out-ballet-flats-pink-991163270306",
  ],
  ["m30", "H&M", 7650, "https://www2.hm.com/en_gb/productpage.1262242001.html"],
  [
    "m28",
    "Converse · Next",
    6000,
    "https://www.next.co.uk/style/st023775/412459",
  ],
  [
    "formal-blouse",
    "Friends Like These · Next",
    1500,
    "https://www.next.co.uk/style/su518596/at9127",
  ],
  [
    "pleat",
    "Reiss · Next",
    15800,
    "https://www.next.co.uk/style/su663411/h09462",
  ],
  ["m11", "H&M", 1899, "https://www2.hm.com/en_gb/productpage.1013956003.html"],
  ["m26", "Reiss · Next", 7800, "https://www.next.co.uk/style/su548342/am5555"],
  ["m28", "Next", 1350, "https://www.next.co.uk/style/sv384726/y03772"],
  [
    "trench",
    "Gap · Next",
    5200,
    "https://www.next.co.uk/style/ls447223/e88181",
  ],
  [
    "trench",
    "Love & Roses · Next",
    3100,
    "https://www.next.co.uk/style/su825050/w95699",
  ],
  ["rose", "M&Co · Next", 1750, "https://www.next.co.uk/style/sv112098/y68701"],
  [
    "rose",
    "Evans · Next",
    1950,
    "https://www.next.co.uk/style/su374394/e53278",
  ],
  ["tweed", "Next", 700, "https://www.next.co.uk/style/su421324/e33956"],
  [
    "stripe",
    "Yours Curve · Next",
    1450,
    "https://www.next.co.uk/style/sv402616/y83660",
  ],
  [
    "formal-heels",
    "Next",
    4800,
    "https://www.next.co.uk/style/su029164/999399",
  ],
  [
    "formal-heels",
    "Next",
    1300,
    "https://www.next.co.uk/style/st470409/d86662",
  ],
  [
    "work-trousers",
    "Next",
    300,
    "https://www.next.co.uk/style/st274236/c35780",
  ],
  [
    "m5",
    "COLLUSION Unisex · ASOS",
    699,
    "https://www.asos.com/collusion/collusion-unisex-white-t-shirt/prd/208940053",
  ],
  [
    "m1",
    "ASOS DESIGN Unisex · ASOS",
    2150,
    "https://www.asos.com/asos-design/asos-design-unisex-oversized-hoodie-in-washed-grey/prd/205607554",
  ],
  [
    "m2",
    "Weekday Unisex · ASOS",
    3299,
    "https://www.asos.com/weekday/weekday-orbit-unisex-mid-waist-straight-leg-jeans-in-black/prd/209570415",
  ],
  [
    "m2",
    "Cheap Monday Unisex · ASOS",
    2000,
    "https://www.asos.com/cheap-monday/cheap-monday-anti-unisex-straight-leg-jeans-in-washed-black/prd/209330578",
  ],
  [
    "m15",
    "COLLUSION Unisex · ASOS",
    3250,
    "https://www.asos.com/collusion/collusion-unisex-oversized-blazer-co-ord-in-navy/prd/207038472",
  ],
  [
    "m3",
    "New Balance Unisex · ASOS",
    5400,
    "https://www.asos.com/new-balance/new-balance-471-unisex-trainers-in-grey/prd/207471143",
  ],
  [
    "m31",
    "Fred Perry Unisex · ASOS",
    8100,
    "https://www.asos.com/fred-perry/fred-perry-unisex-spencer-leather-trainers-in-white/prd/209735616",
  ],
  [
    "m4",
    "COLLUSION Unisex · ASOS",
    1800,
    "https://www.asos.com/collusion/collusion-unisex-oversized-denim-jacket-in-medium-blue/prd/204417443",
  ],
  [
    "m0",
    "COLLUSION Unisex · ASOS",
    3599,
    "https://www.asos.com/collusion/collusion-unisex-puffer-jacket-in-black/prd/208170891",
  ],
  [
    "m13",
    "CAT Unisex · ASOS",
    8750,
    "https://www.asos.com/cat-footwear/cat-unisex-hardwear-hi-lace-up-boots-in-black/prd/205154047",
  ],
  [
    "m13",
    "Dr Martens Unisex · ASOS",
    12000,
    "https://www.asos.com/dr-martens/dr-martens-unisex-jadon-boots-in-black-pisa-leather/prd/206025353",
  ],
  [
    "m12",
    "Reclaimed Vintage Unisex · ASOS",
    3499,
    "https://www.asos.com/reclaimed-vintage/reclaimed-vintage-unisex-oversized-duster-coat-in-grey/prd/205169425",
  ],
  [
    "m21",
    "COLLUSION Unisex · ASOS",
    1300,
    "https://www.asos.com/collusion/collusion-x000-unisex-90s-straight-leg-jeans-in-mid-wash-blue/prd/21846938",
  ],
]) {
  if (!catalog.has(key)) catalog.set(key, []);
  const list = catalog.get(key);
  const old = list.find((x) => x.url === url);
  if (old) {
    old.price ||= price;
    continue;
  }
  list.push({ name, price, url, shop: name.split(" · ").pop() });
}
const dialog = createRetailerDialog();
const root = $("shopResults");

const cash = (amount) => (amount ? money(amount / 100) : "Price unverified");

const versions = new Map();

let locks = {};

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
  return (
    (!avoid133 || brand133(product) !== avoid133) &&
    (!strict.checked || product.state === "yes") &&
    product.price > 0 &&
    !["no", "gone"].includes(product.state)
  );
}

function best(itemKeys, forced, range = shopSelections().budget) {
  const limits = {
    custom: [0, Infinity],
    under100: [0, 10000],
    "100to250": [10000, 25000],
    "250to500": [25000, 50000],
    over500: [50000, Infinity],
  };

  const [low, high] = limits[range];
  const cap = range === "custom" ? Math.round(customCap * 100) : Infinity;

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

      const score =
        confirmed * 20 +
        set.filter((v) => brand133(v) === prefer133).length * 4 +
        diversity +
        (currentLook?.group === "unisex"
          ? set.filter((p) => p.name.includes("Unisex")).length * 3
          : 0);

      return {
        set,
        total,
        score,
      };
    })
    .filter(
      (result) =>
        result.total >= low &&
        result.total < high &&
        result.total <= Math.round(cap),
    )
    .sort((a, b) => b.score - a.score || a.total - b.total)[0];
}

let focusLook = "",
  timer96;
const options96 = document.createElement("div");
options96.className = "tools96";
options96.innerHTML =
  '<label><input type="checkbox" id="verified"> Only confirmed stock</label><button id="refresh96">Check again ↻</button><span id="feedback96" role="status"></span>';
bar.after(options96);
const strict = $("verified");
strict.onchange = () => {
  focusLook = "";
  locks = {};
  shopIndex = 0;
  generateShop();
};
const originalShop = shoppingLookHTML;
const link96 = (p) =>
  '<a href="' +
  escapeHTML(p.url) +
  '" target="_blank" rel="noopener noreferrer">View product ↗</a>';

const visitTimes = new Map();
function requestStock(force = false) {
  clearTimeout(timer96);
  const selected = currentLook;
  const ids = selected.items.filter(
    (k) => force || Date.now() - (visitTimes.get(k) || 0) > 300000,
  );
  if (!ids.length) {
    $("feedback96").textContent = selected.items.some((k) =>
      catalog.get(k).some((p) => p.time),
    )
      ? "Recent checks · See brands for details"
      : "Retailer checks unavailable";
    return;
  }
  $("feedback96").textContent = "Checking retailers…";
  timer96 = setTimeout(async () => {
    await Promise.all(
      ids.map(async (k) => {
        const list = catalog.get(k);
        const ticket = (versions.get(k) || 0) + 1;
        versions.set(k, ticket);
        let data = [];
        try {
          const res = await fetch(
            api +
              "/?item=" +
              encodeURIComponent(k) +
              (force ? "&refresh=" + Date.now() : ""),
            { signal: AbortSignal.timeout(12000) },
          );
          const results = await res.json();
          if (Array.isArray(results)) data = results;
        } catch {}
        if (versions.get(k) !== ticket) return;
        for (const p of list) {
          const record = data.find((x) => x.url === p.url);
          p.base ??= p.price;
          p.price =
            Number.isSafeInteger(record?.price) && record.price > 0
              ? record.price
              : p.base;
          p.live = !!record?.price;
          p.state = record?.state || "unknown";
          p.sizes = record?.sizes || [];
          p.time = record
            ? new Date(record.time || Date.now()).toLocaleTimeString("en-GB")
            : "";
        }
        visitTimes.set(k, Date.now());
      }),
    );
    if (currentLook.id !== selected.id || $("shop").hidden) return;
    paint96();
    if (dialog.open) {
      const v = $("filterBrands").value,
        top = dialog.scrollTop,
        f = document.activeElement === $("filterBrands");
      brands(openKey);
      $("filterBrands").value = v;
      $("filterBrands").oninput();
      if (f) $("filterBrands").focus();
      dialog.scrollTop = top;
    }
    $("feedback96").textContent = selected.items.some((k) =>
      catalog.get(k).some((p) => p.time),
    )
      ? "Checks completed · See individual status"
      : "Retailer checks unavailable";
  }, 380);
}
$("refresh96").onclick = () => requestStock(true);
function paint96() {
  const expanded = root.querySelector(".reuse")?.open;
  const stage = root.querySelector(".sl-canvas");
  root.innerHTML = shoppingLookHTML(currentLook);
  if (expanded && root.querySelector(".reuse"))
    root.querySelector(".reuse").open = true;
  if (stage?.querySelector(".ready"))
    root.querySelector(".sl-canvas").replaceWith(stage);
  else displayStudioModel(currentLook.file, currentLook.frame);
}
shoppingLookHTML = function (x) {
  keys = x.items;
  const box = document.createElement("div");
  box.innerHTML = originalShop(x);
  const get = (s) => box.querySelector(s);
  let match = best(keys, locks);
  if (!match) {
    for (const k of keys) if (locks[k] && !usable(locks[k])) delete locks[k];
    match = best(keys, locks);
    if (!match) {
      locks = {};
      match = best(keys, {});
    }
  }
  chosen = match?.set || [];
  const note = get(".sl-shopping-intro");
  if (x.alternative)
    note.textContent =
      "Budget alternative · " +
      x.style.name +
      ". Continue for your original style. ";
  if (!match) {
    const other = gallery.find(
      (y) =>
        y.id !== x.id &&
        y.occ === x.occ &&
        (mode === "all" || y.group === x.group) &&
        best(y.items, {}),
    );
    const cheapest = keys
      .map((k) =>
        Math.min(
          ...catalog
            .get(k)
            .filter(usable)
            .map((p) => p.price),
        ),
      )
      .reduce((a, b) => a + b, 0);
    if (Number.isFinite(cheapest))
      note.append("Lowest available reference total " + cash(cheapest) + ". ");
    if (other)
      note.insertAdjacentHTML(
        "beforeend",
        '<button data-suggest="' +
          other.id +
          '">View a matched look ↗</button>',
      );
    const ranges = Object.keys(SHOP_BUDGETS).filter(
      (k) => k !== "custom" && best(keys, {}, k),
    );
    note.append(
      ranges.length
        ? "Available totals in "
        : strict.checked
          ? "No complete outfit with confirmed stock. Turn off Only confirmed stock to see reference prices."
          : "No complete priced set yet. Check brands or try another look.",
    );
    ranges.forEach((k) =>
      note.insertAdjacentHTML(
        "beforeend",
        `<button data-range="${k}">${SHOP_BUDGETS[k].name} ↗</button>`,
      ),
    );
  }
  if (note.textContent) note.classList.add("notice");
  get(".sl-budget span").textContent = match
    ? "Four pieces · " +
      (chosen.every((p) => p.live) ? "Checked prices" : "Reference total")
    : "Budget";
  get(".sl-budget strong").textContent = match ? cash(match.total) : "—";
  get(".sl-note").innerHTML =
    "Similar styles. UK prices exclude delivery. Check sizing and final price with the retailer." +
    (x.group === "unisex" ? " Mixed departments. Check the cut." : "");
  box.querySelectorAll(".sl-row").forEach((el, i) => {
    const p = chosen[i];
    el.querySelector(".sl-info p").textContent = p
      ? p.name + " · " + cash(p.price) + " · " + status(p).split(" · ")[0]
      : "Compare buying options";
    el.querySelector(".sl-actions").innerHTML =
      `<button class="btn dark" data-offers="${keys[i]}">Choose brand</button>` +
      (p ? link96(p) : "");
  });
  box
    .querySelectorAll(".sl-info")
    .forEach((el, i) =>
      el.insertAdjacentHTML(
        "beforeend",
        `<button class="match133" data-fit133="${i}">Style with my clothes</button>`,
      ),
    );
  reusePanel(box, x, match);
  return box.innerHTML;
};
function brands(k) {
  openKey = k;
  dialog.classList.add("compact96");
  dialog.innerHTML = `<button class="dismiss" data-retailer-close aria-label="Close">×</button><p class="eyebrow">COMPARE BRANDS</p><h2 id="retailerChoiceTitle">${escapeHTML(PIECES[k])}</h2><p>Only this item changes. Save any option to your shopping list.</p>`;
  catalog.get(k).forEach((p, i) => {
    if (!p.price || ["no", "gone"].includes(p.state)) return;
    const exact = chosen.length
      ? chosen.map((a, j) => (keys[j] === k ? p : a))
      : [];
    const same =
      exact.length &&
      usable(p) &&
      best(keys, Object.fromEntries(keys.map((v, j) => [v, exact[j]])));
    const match = chosen.length ? same : best(keys, { ...locks, [k]: p });
    const sizes = [
      ...new Set(
        (p.sizes || []).map(
          (s) => s.size + (s.price ? " " + cash(s.price) : ""),
        ),
      ),
    ].join(", ");
    dialog.insertAdjacentHTML(
      "beforeend",
      `<section><div><b>${escapeHTML(p.name)} · ${cash(p.price)}</b><small>${escapeHTML(status(p))} · ${p.live ? "Checked price" : "Reference"}</small><small>${sizes ? "Reported sizes " + escapeHTML(sizes) : "Size availability unknown"}</small>${match ? "<small>Outfit " + cash(match.total) + "</small>" : chosen.length && p.price ? "<small>Outfit " + cash(chosen.reduce((t, v, j) => t + (keys[j] === k ? p.price : v.price), 0)) + "</small>" : ""}</div><div><button data-pick="${i}" ${match ? "" : "disabled"}>${chosen.includes(p) ? "Selected" : match ? "Select" : usable(p) ? "Outside budget" : "Filtered out"}</button>${link96(p)}<button data-shortlist="${esc(p.url)}">${memo.list?.includes(p.url) ? "✓ On shopping list" : "+ Shopping list"}</button></div></section>`,
    );
  });
  brandFilter();
  if (!dialog.open) {
    dialog.showModal();
    dialog.scrollTop = 0;
  }
}
dialog.addEventListener("click", (e) => {
  const i = e.target.dataset.pick;
  if (i == null) return;
  const p = catalog.get(openKey)[i];
  if (!usable(p)) return;
  locks[openKey] = p;
  if (chosen.length) {
    const all = Object.fromEntries(
      keys.map((k, j) => [k, k === openKey ? p : chosen[j]]),
    );
    if (best(keys, all)) {
      locks = all;
      paint96();
    } else paint96();
  } else paint96();
  dialog.close();
});
function saveShop(id) {
  const next = shopSaved.some((x) => x.id === id)
    ? shopSaved.filter((x) => x.id !== id)
    : [
        ...shopSaved,
        {
          id,
          budget: shopSelections().budget,
          cap: customCap,
          urls: chosen.map((p) => p.url),
        },
      ];
  if (store(shopKey, next)) shopSaved = next;
  drawSaved();
}
function resumeShop(id) {
  const x = gallery.find((x) => x.id === id),
    b = shopSaved.find((x) => x.id === id);
  if (!x || !b) return;
  if (b.budget === "custom") customCap = b.cap;
  change(x.group);
  const values = [x.occ, b.budget, x.style];
  groups.forEach((el, i) => {
    el.querySelector('input[value="' + values[i] + '"]').checked = true;
    bar.querySelectorAll("select")[i + 1].value = values[i];
  });
  lastSelection = [mode, x.occ, x.style, b.budget].join("|");
  focusLook = id;
  currentLook = x;
  locks = {};
  x.items.forEach((k, i) => {
    const p = catalog.get(k).find((p) => p.url === b.urls?.[i]);
    if (p) locks[k] = p;
  });
  page("shop");
}
root.onclick = (e) => {
  const d = e.target.closest("button")?.dataset || e.target.dataset;
  if (d.suggest) {
    const x = gallery.find((x) => x.id === d.suggest);
    bar.querySelectorAll("select")[3].value = x.style;
    groups[2].querySelector('input[value="' + x.style + '"]').checked = true;
    lastSelection = [mode, x.occ, x.style, shopSelections().budget].join("|");
    focusLook = x.id;
    generateShop();
  }
  if (d.offers) brands(d.offers);
  if (d.range) {
    bar.querySelectorAll("select")[2].value = d.range;
    groups[1].querySelector('input[value="' + d.range + '"]').click();
  }
  if ("bookmark" in d) {
    saveShop(currentLook.id);
    paint96();
  }
  if ("credits" in d) {
    page("about");
    $("aiNote").open = true;
    setTimeout(() => $("aiNote").scrollIntoView({ block: "center" }), 400);
  }
};

function windowPins() {
  return items.filter((x) => pinned.has(x.id));
}
function displayPins() {
  $("pins").innerHTML = windowPins()
    .map((x) => `<button data-pin="${x.id}">× ${escapeHTML(x.name)}</button>`)
    .join("");
  $("generateBtn").textContent = pinned.size
    ? "Regenerate look ↻"
    : "Find my looks ↗";
}
function reason(x, set) {
  if (!x.prefs) return "Open the scores below for more details.";
  const p = x.prefs,
    coat = set.find((y) => y.category === "outerwear");
  if (set.length === 1)
    return "A single piece. Add more for a fuller comparison.";
  return escapeHTML(
    `${climate133(set, p) ? "Check coverage for this temperature. " : ""}At ${p.temperature}°C (${p.condition || "dry"}), ${coat ? coat.name + " adds warmth" : "no outer layer is included"}. ${x.weather < 65 ? "Consider adjusting the layers. " : ""}${set[0].color} and ${set[1]?.color || "similar tones"} contribute to a colour score of ${x.colour}/100. ${x.occasion >= 80 ? "A close" : "A looser"} match for ${p.occasion}.`,
  );
}
document.addEventListener("click", (e) => {
  const d = e.target.closest("button")?.dataset || e.target.dataset;
  if (d.resume) resumeShop(d.resume);
  if (d.forget) saveShop(d.forget);
  if (d.pin || d.single) {
    const item = items.find((x) => x.id === (d.pin || d.single));
    if (!item) return;
    if (!visibleItems().includes(item)) change(group(item));
    if (d.single) {
      pop.close();
      previousSwap = null;

      results = [];
      if (item.demo) $("personal").checked = false;
      panel.querySelectorAll("[data-skip]").forEach((c) => (c.checked = false));
      pinned.clear();
      $("layer").value = "auto";
    }
    if (pinned.has(item.id)) pinned.delete(item.id);
    else {
      for (const other of windowPins())
        if (
          other.category === item.category ||
          (["dress", "bottom", "top"].includes(other.category) &&
            ["dress", "bottom", "top"].includes(item.category) &&
            [item.category, other.category].includes("dress"))
        )
          pinned.delete(other.id);
      pinned.add(item.id);
      if (item.category === "outerwear") $("layer").value = "yes";
    }
    displayPins();
    if (d.single || !$("saved").hidden) {
      const needsGeneration = results.length > 0;
      page("stylist");
      if (needsGeneration) generate();
    } else {
      renderResults();
      if (pinned.size)
        notify("Locked for the next round. Select Regenerate look.");
    }
  }
  if (d.swap) {
    const x = results.find((x) => x.id === d.set);
    if (!x || pinned.has(d.swap)) return;
    const prev = items.find((y) => y.id === d.swap);
    const alternatives = visibleItems()
      .filter(
        (y) => allowed(y) && y.category === prev.category && y.id !== prev.id,
      )
      .map((y) => {
        const itemIds = x.itemIds.map((id) => (id === prev.id ? y.id : id));
        const id = [...itemIds].sort().join("|");
        return {
          ...x,
          itemIds,
          id,
          ...scoreSet(
            itemIds.map((id) => items.find((z) => z.id === id)),
            x.prefs,
          ),
        };
      })
      .filter((a) => !results.some((y) => y.id === a.id))
      .sort((a, b) => b.total - a.total);
    if (!alternatives.length)
      return notify("No other pieces available in this category.");
    const base = results.indexOf(x);
    show(
      "Replace " + prev.name,
      '<button id="lucky">Surprise me ↻</button><div class="choices130">' +
        alternatives
          .map((a, i) => {
            const y = findPiece(a.itemIds[x.itemIds.indexOf(prev.id)]);
            return `<button data-option="${i}"> <div>${picture(y)}</div>${esc(y.name)} · ${a.total}/100</button>`;
          })
          .join("") +
        "</div>",
    );
    const pick = (n) => {
      previousSwap = results.slice();
      results[base] = alternatives[n];
      pop.close();
      renderResults();
      notify("Piece changed.");
      const undo = document.createElement("button");
      undo.textContent = "Undo swap";
      undo.onclick = () => {
        if (previousSwap) {
          results = previousSwap;
          previousSwap = null;
          renderResults();
          notify("Original piece restored.");
        }
      };
      $("toast").append(undo);
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => $("toast").classList.remove("show"), 6500);
    };
    $("lucky").onclick = () =>
      pick(Math.floor(Math.random() * alternatives.length));
    pop
      .querySelectorAll("[data-option]")
      .forEach((b) => (b.onclick = () => pick(+b.dataset.option)));
  }
});
$("layer").onchange = () => {
  if ($("layer").value === "no")
    for (const x of windowPins())
      if (x.category === "outerwear") pinned.delete(x.id);
  displayPins();
};
$("guideBtn").onclick = () => $("guide").showModal();
$("locate").onclick = () => {
  const sky = $("sky");
  const fail = () =>
    (sky.textContent =
      "Weather unavailable. Set temperature and conditions manually.");
  if (!navigator.geolocation) return fail();
  sky.textContent = "Looking up the forecast…";
  navigator.geolocation.getCurrentPosition(
    async ({ coords }) => {
      try {
        const r = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${coords.latitude.toFixed(2)}&longitude=${coords.longitude.toFixed(2)}&current=temperature_2m,weather_code`,
          { signal: AbortSignal.timeout(9000) },
        );
        const { temperature_2m: t, weather_code: c } = (await r.json()).current;
        if (!Number.isFinite(t) || !Number.isFinite(c)) return fail();
        $("temperatureInput").value = Math.round(t);
        $("weather").value =
          (c >= 71 && c <= 77) || c === 85 || c === 86
            ? "snow"
            : c >= 51
              ? "rain"
              : c >= 2
                ? "cloud"
                : "dry";
        syncStudio();
        sky.innerHTML =
          'Updated · <a href="https://open-meteo.com/" target="_blank" rel="noopener">Weather by Open-Meteo</a>';
      } catch {
        fail();
      }
    },
    fail,
    { timeout: 10000 },
  );
};
function filterSaved() {
  const term = $("findSaved").value.trim().toLowerCase(),
    source = $("source").value,
    g = $("savedGroup").value;
  let n = 0;
  Array.from($("savedLooksGrid").children).forEach((el, i) => {
    const x = saved[i];
    el.hidden =
      source === "shop" ||
      !el.textContent.toLowerCase().includes(term) ||
      (g !== "all" &&
        x.collection !== g &&
        !x.itemIds.some((id) => group(items.find((y) => y.id === id)) === g));
    if (!el.hidden) n++;
  });
  $("shopLibrary").innerHTML = shopSaved
    .map((b) => {
      const x = gallery.find((x) => x.id === b.id);
      if (
        !x ||
        source === "studio" ||
        (g !== "all" && g !== x.group) ||
        ![x.title, x.group, x.style, x.occ, ...x.items.map((k) => PIECES[k])]
          .join(" ")
          .toLowerCase()
          .includes(term)
      )
        return "";
      n++;
      return `<article><div>${modelImage(x.file, x.frame)}</div><section><small>${labels[x.group]} / ${b.budget === "custom" ? "Up to " + money(b.cap) : SHOP_BUDGETS[b.budget].name}</small><h3>${escapeHTML(x.title)}</h3><button data-resume="${x.id}">View look ↗</button><button data-forget="${x.id}">Remove</button></section></article>`;
    })
    .join("");
  $("noSaved").hidden = n > 0 || (!saved.length && !shopSaved.length);
  if (tab133 === "list") $("noSaved").hidden = true;
}
for (const k of ["findSaved", "source", "savedGroup"])
  $(k).oninput = filterSaved;
$("backup").onclick = () => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob(
      [JSON.stringify({ version: 1, items, saved, shopSaved, mode, memo })],
      {
        type: "application/json",
      },
    ),
  );
  a.download = "StyleLab-" + new Date().toISOString().slice(0, 10) + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
};
$("restore").onclick = () => $("restoreFile").click();
$("restoreFile").onchange = async (e) => {
  const file = e.target.files[0];
  e.target.value = "";
  if (!file) return;
  try {
    if (file.size > 12000000) throw Error();
    const data = JSON.parse(await file.text());
    if (!Array.isArray(data.saved) || !Array.isArray(data.shopSaved))
      throw Error();
    const ids = new Set();
    if (
      data.version !== 1 ||
      !Array.isArray(data.items) ||
      !Object.hasOwn(labels, data.mode)
    )
      throw Error();
    for (const t of data.items) {
      if (typeof t.warmth !== "number" || typeof t.formality !== "number")
        throw Error();
      if (
        typeof t.id !== "string" ||
        !/^[\w-]+$/.test(t.id) ||
        ids.has(t.id) ||
        typeof t.name !== "string" ||
        (t.image &&
          !/^data:image\/(jpeg|png|webp);base64,[a-zA-Z0-9+/=]+$/.test(
            t.image,
          )) ||
        !["men", "women", "unisex"].includes(group(t))
      )
        throw Error();
      for (const prop of [
        "Category",
        "Color",
        "Style",
        "Season",
        "Warmth",
        "Formality",
      ])
        if (
          !Array.from($("item" + prop).options).some(
            (x) => x.value === String(t[prop.toLowerCase()]),
          )
        )
          throw Error();
      ids.add(t.id);
    }
    for (const x of data.saved) {
      if (
        typeof x.id !== "string" ||
        !Array.isArray(x.itemIds) ||
        x.itemIds.length < 2 ||
        !x.itemIds.every((id) => ids.has(id)) ||
        x.itemIds.slice().sort().join("|") !== x.id ||
        !["total", "colour", "weather", "occasion", "style"].every((k) =>
          Number.isFinite(x[k]),
        )
      )
        throw Error();
    }
    for (const b of data.shopSaved)
      if (
        typeof b.budget !== "string" ||
        !gallery.some((x) => x.id === b.id) ||
        !Object.hasOwn(SHOP_BUDGETS, b.budget) ||
        (b.budget === "custom" && (!Number.isFinite(b.cap) || b.cap <= 0))
      )
        throw Error();
    if (
      !confirm(
        "Replace this wardrobe and saved looks with " +
          ids.size +
          " pieces from your backup? Export first to keep your current data.",
      )
    )
      return;
    const safeMemo = {
      list: Array.isArray(data.memo?.list)
        ? data.memo.list.filter((x) => shopPool().some((p) => p.url === x))
        : [],
      votes: Object.fromEntries(
        Object.entries(data.memo?.votes || {}).filter(
          ([k, v]) => typeof v === "string",
        ),
      ),
      week: data.memo?.week || {},
    };
    const keys = [KEY, SAVED_KEY, shopKey, memoKey],
      before = keys.map((k) => localStorage.getItem(k));
    try {
      [data.items, data.saved, data.shopSaved, [safeMemo]].forEach((v, i) =>
        localStorage.setItem(keys[i], JSON.stringify(v)),
      );
    } catch {
      keys.forEach((k) => localStorage.removeItem(k));
      before.forEach((v, i) => {
        if (v !== null) localStorage.setItem(keys[i], v);
      });
      return notify("Not enough browser storage.");
    }
    items = data.items;
    memo = safeMemo;
    recent133 = [];
    reuse = {};
    undoRemoval = null;
    $("restoreOne").hidden = true;
    saved = data.saved;
    shopSaved = data.shopSaved;
    change(data.mode);
    drawSaved();
    notify("Backup restored.");
  } catch {
    notify("Please choose a valid StyleLab backup.");
  }
};
function analyze(img) {
  const canvas = document.createElement("canvas"),
    w = (canvas.width = img.width),
    h = (canvas.height = img.height),
    n = w * h;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(img, 0, 0);
  const pixels = ctx.getImageData(0, 0, w, h),
    a = pixels.data;
  const rgb = (i) => [a[i * 4], a[i * 4 + 1], a[i * 4 + 2]];
  const dist = (x, y) => x.reduce((s, v, i) => s + (v - y[i]) ** 2, 0);
  const corners = [0, w - 1, n - w, n - 1].map(rgb);
  const bg = corners.find(
    (c) => corners.filter((y) => dist(y, c) < 900).length >= 3,
  );
  const seen = new Uint8Array(n),
    queue = [];
  function visit(i) {
    if (i >= 0 && i < n && !seen[i] && bg && dist(rgb(i), bg) < 1250) {
      seen[i] = 1;
      queue.push(i);
    }
  }
  for (let i = 0; i < w; i++) {
    visit(i);
    visit(n - 1 - i);
  }
  for (let i = 0; i < n; i += w) {
    visit(i);
    visit(i + w - 1);
  }
  for (let j = 0; j < queue.length; j++) {
    const i = queue[j];
    if (i % w) visit(i - 1);
    if (i % w < w - 1) visit(i + 1);
    visit(i - w);
    visit(i + w);
  }
  const cut = queue.length > n * 0.09 && queue.length < n * 0.95;
  const palette = Object.entries(colours).map(([key, hex]) => [
    key,
    hex
      .slice(1)
      .match(/../g)
      .map((x) => parseInt(x, 16)),
  ]);
  const counts = {};
  let l = w,
    r = 0,
    t = h,
    b = 0;
  for (let i = 0; i < n; i++) {
    if (cut && seen[i]) {
      a[4 * i + 3] = 0;
      continue;
    }
    const x = i % w,
      y = Math.floor(i / w);
    if (!cut && (x < w * 0.28 || x > w * 0.72 || y < h * 0.2 || y > h * 0.75))
      continue;
    l = Math.min(l, x);
    r = Math.max(r, x);
    t = Math.min(t, y);
    b = Math.max(b, y);
    if (i % 7) continue;
    const px = rgb(i);
    let best = Infinity,
      color;
    for (const [k, c] of palette) {
      const d = dist(c, px);
      if (d < best) {
        best = d;
        color = k;
      }
    }
    if (
      px[0] > px[1] * 1.45 &&
      px[0] > px[2] * 1.2 &&
      px[2] > px[1] * 0.85 &&
      px[0] > 54
    )
      color = "red";
    counts[color] = (counts[color] || 0) + 1;
  }
  ctx.putImageData(pixels, 0, 0);
  const ratio = (b - t) / Math.max(1, r - l);
  const width = (y) => {
    let count = 0;
    for (let x = l; x <= r; x++)
      if (!seen[Math.floor(t + (b - t) * y) * w + x]) count++;
    return count;
  };
  const category = !cut
    ? ""
    : ratio < 0.64
      ? "shoes"
      : ratio > 1.38
        ? width(0.83) > 1.28 * width(0.3)
          ? "dress"
          : "bottom"
        : width(0.8) > 0.88 * width(0.28)
          ? "outerwear"
          : "top";
  detected = {
    category,
    color: Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0],
  };
  clearPhoto = cut ? canvas.toDataURL("image/webp", 0.77) : originalPhoto;
  $("cutout").disabled = !cut;
}
$("cutout").onchange = () => {
  photo = $("cutout").checked ? clearPhoto : originalPhoto;
  $("imagePreview").src = photo;
};
$("itemImage").onchange = (e) => {
  batch = Array.from(e.target.files);
  nextPhoto();
};
async function nextPhoto() {
  const file = batch.shift();
  if (!file) return;
  const ticket = ++imageRequest;
  $("saveItemBtn").disabled = true;
  try {
    const src = await makePhoto(file);
    const img = new Image();
    img.src = src;
    await img.decode();
    if (ticket !== imageRequest) return;
    originalPhoto = src;
    analyze(img);
    sourceFilename = file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");
    if (!editing && !$("itemName").value.trim())
      $("itemName").value = sourceFilename.slice(0, 60);
    $("cutout").onchange();
    $("imagePreview").hidden = false;
    applyDetection();
    $("batch").textContent =
      ($("cutout").disabled
        ? "Original background kept. "
        : "Review the preview. ") +
      (batch.length ? batch.length + " to review after saving." : "");
  } catch (err) {
    if (ticket === imageRequest)
      $("batch").textContent =
        err.message +
        " " +
        (batch.length ? "Choose the remaining files again." : "");
  } finally {
    if (ticket === imageRequest) $("saveItemBtn").disabled = false;
  }
}
const rackNames = [
  "Cherry Cable Jumper",
  "Sage Linen Shirt",
  "Lilac Wrap Blouse",
  "Black Turtleneck",
  "White Long Sleeve Tee",
  "Caramel Knit Vest",
  "Red Striped Tee",
  "Teal Satin Blouse",
  "Charcoal Jeans",
  "Rust Cord Skirt",
  "Blue Straight Jeans",
  "Ivory Wool Trousers",
  "Black Puffer",
  "Red Pea Coat",
  "Olive Raincoat",
  "Camel Wool Coat",
  "Black Snow Boots",
  "Tan Loafers",
  "White Ballet Flats",
  "Navy Trainers",
  "Oat Cable Sweater",
  "Bottle Green Polo",
  "Red Check Flannel Shirt",
  "Brown Turtleneck",
  "Navy Sweatshirt",
  "White Dress Shirt",
  "Grey Thermal Top",
  "Teal Rugby Shirt",
  "Grey Cords",
  "Brown Chinos",
  "Blue Straight Jeans",
  "Black Wool Trousers",
  "Navy Puffer",
  "Charcoal Pea Coat",
  "Olive Raincoat",
  "Camel Trench",
  "Black Snow Boots",
  "Tan Brogues",
  "White Trainers",
  "Brown Chelsea Boots",
  "Apricot Cardigan",
  "Cobalt Silk Shirt",
  "Mustard Hoodie",
  "Burgundy Polo",
  "Rose Sweater",
  "Ivory Tank",
  "Black Shirt",
  "Blue Pullover",
  "Navy Pleated Skirt",
  "Sage Trousers",
  "Stone Shorts",
  "Charcoal Jeans",
  "Brown Shearling Jacket",
  "Grey Coat",
  "Black Parka",
  "Red Track Jacket",
  "Cherry Loafers",
  "Grey Trainers",
  "Tan Hiking Boots",
  "Navy Loafers",
  "Purple Hoodie",
  "Orange Sweatshirt",
  "White Graphic Tee",
  "Grey Rollneck",
  "Black Long Sleeve Tee",
  "Navy Breton Top",
  "Green Fleece",
  "Blue Check Overshirt",
  "Indigo Jeans",
  "Beige Cargos",
  "Black Joggers",
  "Green Shorts",
  "Grey Puffer",
  "Mustard Raincoat",
  "Navy Work Jacket",
  "Brown Quilted Jacket",
  "Brown Hiking Boots",
  "Green Trainers",
  "White High Tops",
  "Black Slip Ons",
];

const tones =
  "red green purple black white brown red blue black brown blue cream black red green beige black beige white navy cream green red brown navy white grey blue grey beige blue black navy grey green beige black beige white brown orange blue yellow red pink cream black blue navy green beige grey brown grey black red red grey beige navy purple orange white grey black navy green blue blue beige black green grey yellow navy brown brown green white black".split(
    " ",
  );
const rack = rackNames.map((name, i) => {
  const j = i % 20,
    category = ["top", "top", "bottom", "outerwear", "shoes"][
      Math.floor(j / 4)
    ];
  const collection =
    i < 20
      ? "women"
      : i < 40
        ? "men"
        : i < 60
          ? i % 4 < 2
            ? "women"
            : "men"
          : "unisex";
  const warmth =
    /puffer|coat|parka|shearling/i.test(name) && !/rain|trench/i.test(name)
      ? 5
      : /boot|thermal|rollneck|jumper|sweater|fleece|turtleneck|wool|quilt|hoodie/i.test(
            name,
          )
        ? 4
        : /shorts|tank|linen|tee/i.test(name)
          ? 1
          : /shirt|polo|blouse|flat|loafer|trainer|brogue|slip/i.test(name)
            ? 2
            : 3;
  const style = /lace|rose|blouse|wrap|cardigan|ballet|pleat|cherry/i.test(name)
    ? "romantic"
    : /trainer|puffer|hoodie|track|graphic|cargo|jogger|high top|sweat|rugby|check/i.test(
          name,
        )
      ? "streetwear"
      : /shirt|coat|trench|loafer|polo|cord|brogue|chinos|breton/i.test(name)
        ? "classic"
        : "minimal";
  return {
    id: "rack-" + i,
    name,
    color: tones[i],
    category,
    collection,
    demo: true,
    image: "",
    warmth,
    style,
    season:
      warmth >= 4
        ? "winter"
        : warmth === 1
          ? "summer"
          : warmth === 3
            ? "autumn"
            : "all-season",
    formality: /silk|satin|brogue|dress shirt|wool|loafer|blouse|coat/i.test(
      name,
    )
      ? 4
      : style === "streetwear"
        ? 1
        : style === "classic"
          ? 3
          : 2,
  };
});
DEMO.push(...rack);
const priorImage = picture;
picture = (x) => {
  if (!/^rack-[0-9]{1,2}$/.test(x.id) || x.image || !rack[+x.id.slice(5)])
    return priorImage(x);
  const i = Number(x.id.slice(5)),
    n = Math.floor(i / 20),
    c = i % 4,
    r = Math.floor((i % 20) / 4);
  const [a, b] = frames[n];
  return `<svg role="img" aria-label="${escapeHTML(x.name)}" viewBox="${a[c]} ${b[r]} ${a[c + 1] - a[c]} ${b[r + 1] - b[r]}" style="width:92%;height:92%;mix-blend-mode:multiply;overflow:hidden"><image href="images/products/rack${n}.webp" width="1000" height="1250" preserveAspectRatio="none"/></svg>`;
};

const frames = [
  [250, 502, 784, 1061],
  [250, 500, 752, 1029],
  [257, 511, 789, 1061],
  [250, 500, 785, 1057],
].map((v) => [
  [0, 250, 500, 750, 1000],
  [0, ...v, 1250],
]);
const esc = escapeHTML,
  findPiece = (id) => items.find((i) => i.id === id);
const pop = document.createElement("dialog");
pop.className = "compact96 pop";
document.body.append(pop);
function show(title, body) {
  pop.innerHTML = `<button class="dismiss" aria-label="Close" data-exit>×</button><h2>${esc(title)}</h2>${body}`;
  if (!pop.open) pop.showModal();
  pop.scrollTop = 0;
  pop.querySelector("button").focus();
}
for (const el of [pop, $("guide")])
  el.onclick = (e) => {
    const b = el.getBoundingClientRect();
    if (
      e.target.closest("[data-exit]") ||
      (e.target === el &&
        (e.clientX < b.left ||
          e.clientX > b.right ||
          e.clientY < b.top ||
          e.clientY > b.bottom))
    )
      el.close();
  };
let returnFocus;
document.addEventListener("keydown", (e) => {
  if ($("itemModal").hidden || e.key !== "Tab") return;
  const nodes = [
    ...$("itemModal").querySelectorAll("button,input,select,summary"),
  ].filter((x) => x.getClientRects().length && !x.disabled);
  if (e.shiftKey && document.activeElement === nodes[0]) {
    e.preventDefault();
    nodes.at(-1).focus();
  } else if (!e.shiftKey && document.activeElement === nodes.at(-1)) {
    e.preventDefault();
    nodes[0].focus();
  }
});
const memoKey = "sl130";
let [memo = {}] = read(memoKey);
function commit() {
  store(memoKey, [memo]);
}
function record(id, v) {
  memo.votes = { ...memo.votes, [id]: v };
  commit();
}
function learning(p) {
  const fav = {},
    bad = {};
  for (const [id, v] of Object.entries(memo.votes || {})) {
    for (const k of id.split("|")) {
      const y = findPiece(k);
      if (!y) continue;
      const weight = v === "Like" ? 1 : -1;
      const feature =
        v === "Colours" ? "color" : v === "Style" ? "style" : "id";
      if (
        (v === "Too formal" && y.formality < 4) ||
        (v === "Too casual" && y.formality > 2)
      )
        continue;
      if (v === "Too warm" || v === "Too light") {
        if (
          (v === "Too warm" && y.warmth < 4) ||
          (v === "Too light" && y.warmth > 2)
        )
          continue;
      }
      const f = feature + y[feature];
      fav[f] = (fav[f] || 0) + weight;
    }
  }
  for (const x of items)
    bad[x.id] = Math.min(
      3,
      Math.max(
        -3,
        ["id", "color", "style"].reduce((a, k) => a + (fav[k + x[k]] || 0), 0),
      ),
    );
  return (x) =>
    x.itemIds.reduce((n, id) => n + bad[id], 0) +
    (memo.votes?.[x.id] ? (memo.votes[x.id] === "Like" ? 4 : -20) : 0);
}
let previousSwap = null,
  undoRemoval;
function updateBar() {
  $("resultsCount").textContent = results.length + " looks";
}
function syncStudio() {
  previousSwap = null;

  results = [];
  generate(true);
}
function allowed(x) {
  return (
    (!$("personal").checked || !x.demo) &&
    ![...document.querySelectorAll("[data-skip]:checked")].some((c) =>
      new RegExp(c.value, "i").test(x.name + " " + x.category),
    )
  );
}
function shortlist(pool, p) {
  const snow = p.condition === "snow",
    cold = snow || p.temperature < 6;
  const out = [];
  for (const kind of ["top", "bottom", "dress", "outerwear", "shoes"]) {
    let a = pool.filter((x) => x.category === kind);
    const warmer = a.filter((x) =>
      kind === "shoes"
        ? /boot/i.test(x.name)
        : kind === "outerwear"
          ? x.warmth >= 4
          : x.warmth >= 3 && !/shorts|tank/i.test(x.name),
    );
    if (cold && warmer.length) a = warmer;
    if (
      cold &&
      kind === "bottom" &&
      a.some((y) => !/skirt|shorts/i.test(y.name))
    )
      a = a.filter((y) => !/skirt|shorts/i.test(y.name));
    if (
      cold &&
      kind === "dress" &&
      !warmer.length &&
      !a.some((x) => pinned.has(x.id)) &&
      out.some((x) => x.category === "bottom") &&
      out.some((x) => x.category === "top")
    )
      a = [];
    if (
      p.condition === "rain" &&
      kind === "shoes" &&
      a.some((x) => /boot/i.test(x.name))
    )
      a = a.filter((x) => /boot/i.test(x.name));
    out.push(
      ...a
        .map((x) => [
          x,
          Math.random() * (p.style === "any" ? 5 : 2) +
            (x.style === p.style ? 2 : 0) -
            Math.abs(x.warmth - targetWarmth(p.temperature)) * 0.6 +
            (p.condition === "rain" && /rain/i.test(x.name) ? 4 : 0),
        ])
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map((v) => v[0]),
    );
  }
  return out;
}
function pieceCard(y, x, active) {
  const locked = pinned.has(y.id);
  return `<div class="outfit-piece"><button class="zoom130" data-zoom="${y.id}" aria-label="Enlarge ${esc(y.name)}">${picture(y)}</button>${active ? `<div class="icons"><button data-pin="${y.id}" title="${locked ? "Unlock" : "Lock"} ${esc(y.name)}" aria-label="Lock ${esc(y.name)}" aria-pressed="${locked}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0${locked ? "v3" : ""}M12 14v3"/></svg></button><button data-swap="${y.id}" data-set="${x.id}" title="Replace ${esc(y.name)}" aria-label="Replace ${esc(y.name)}" ${locked ? "disabled" : ""}>↻</button></div>` : ""}</div>`;
}
function outfitHTML(x, index, arr) {
  const set = x.itemIds.map(findPiece).filter(Boolean);
  if (!set.length) return "";
  const active = arr === results,
    v = memo.votes?.[x.id];
  return `<article class="outfit-card"><div class="outfit-board">${set.map((y) => pieceCard(y, x, active)).join("")}</div>
<div class="outfit-info"><div class="strip"><small>${set.every((y) => y.demo) ? "Sample wardrobe" : set.filter((y) => !y.demo).length + " of " + set.length + " yours"}</small><b>${x.total} / 100</b></div>
<h3>${esc(
    x.title ||
      set
        .slice(0, 2)
        .map((y) => y.name)
        .join(" + "),
  )}</h3>
<p>${esc(
    set
      .slice(2)
      .map((y) => y.name)
      .join(" · "),
  )}</p>
<details class="score-details"><summary>Why this outfit? ${x.prefs ? esc(x.prefs.temperature) + "°C · " + esc(x.prefs.condition) : ""}</summary><p>${reason(x, set)}</p>${["weather", "colour", "occasion", "style"].map((k) => `<label class="meter">${k}<meter min="0" max="100" value="${x[k]}"></meter>${x[k]}</label>`).join("")}<small>Preference scores are estimates. Weather estimates use layers and coverage. Check conditions before heading out.</small></details>
<div class="strip"><button data-toggle-save="${x.id}">${isSaved(x.id) ? "♥ Saved" : "♡ Save look"}</button><button data-rate="${x.id}">${esc(v || "Give feedback")} ↗</button></div></div></article>`;
}
function manual() {
  show(
    "Build your own",
    `<label>Look name<input maxlength="64" id="customTitle" placeholder="Sunday coffee"></label>` +
      ["top", "bottom", "dress", "outerwear", "shoes"]
        .map(
          (k) =>
            `<label>${k}<select data-manual><option value="">None</option>${visibleItems()
              .filter((y) => allowed(y) && y.category === k)
              .map(
                (y) =>
                  `<option value="${y.id}" ${pinned.has(y.id) ? "selected" : ""}>${esc(y.name)}</option>`,
              )
              .join("")}</select></label>`,
        )
        .join("") +
      '<p id="manualError">Choose a dress or a top and bottom.</p><button id="build" class="btn dark">Preview outfit</button>',
  );
  $("build").onclick = () => {
    const [a, b, d, c, s] = [...pop.querySelectorAll("select")].map(
      (y) => y.value,
    );
    if (d ? a || b : !a || !b)
      return ($("manualError").textContent =
        "Choose either a dress alone or both a top and bottom.");
    const itemIds = [a, b, d, c, s].filter(Boolean),
      prefs = preferencesNow(),
      id = [...itemIds].sort().join("|");
    previousSwap = null;
    results = [
      {
        title: $("customTitle").value.trim(),
        itemIds,
        prefs,
        id,
        collection: mode,
        ...scoreSet(itemIds.map(findPiece), prefs),
      },
      ...results.filter((x) => x.id !== id).slice(0, 5),
    ];
    renderResults();
    pop.close();
    $("outfitResults").scrollIntoView();
  };
}
const panel = q("#stylist .studio-panel");
const extraPanel = document.createElement("details");
extraPanel.className = "more130";
extraPanel.innerHTML = "<summary>More preferences</summary>";
$("generateBtn").before(extraPanel);
extraPanel.append(
  $("layer").closest("label"),
  $("recommendationMode").closest("label"),
  q(".range-group"),
);
extraPanel.insertAdjacentHTML(
  "beforeend",
  "<p>Exclude</p>" +
    ["Skirt", "Heel", "Dress", "Shorts", "Sleeveless|Tank"]
      .map(
        (x) =>
          `<label><input type="checkbox" data-skip value="${x}"> ${x.replace("|", " / ")}</label>`,
      )
      .join(""),
);
extraPanel.before(
  Object.assign(document.createElement("div"), {
    innerHTML:
      '<label><input id="personal" type="checkbox"> My own pieces only</label>',
  }),
);
panel.addEventListener("change", (e) => {
  if (e.target.matches("input[type=number],input[type=range]")) return;
  if (e.target === $("personal") || e.target.hasAttribute("data-skip")) {
    for (const y of windowPins()) if (!allowed(y)) pinned.delete(y.id);
    displayPins();
  }
  syncStudio();
});
let waitInput;
panel.addEventListener("input", (e) => {
  if (e.target.matches("input[type=number],input[type=range]")) {
    clearTimeout(waitInput);
    waitInput = setTimeout(syncStudio, 220);
  }
});
$("outfitResults").insertAdjacentHTML(
  "beforebegin",
  '<div class="strip tools130"><button id="manual">Build your own ＋</button></div><p class="hint">Lock a piece for the next round or tap ↻ to choose a replacement.</p>',
);
$("manual").onclick = manual;
updateBar();
document.addEventListener("click", (e) => {
  const d = e.target.closest("button")?.dataset;
  if (!d) return;
  if ("exit" in d) pop.close();
  if (d.zoom) {
    const y = findPiece(d.zoom);
    show(
      y.name,
      `<div class="big130">${picture(y)}</div><button data-single="${y.id}">Style this item ↗</button>`,
    );
  }
  if (d.rate) {
    show(
      "How does it feel?",
      "<p>Feedback changes your next suggestions on this browser. Likes favour these pieces. Other choices reduce similar suggestions.</p>" +
        [
          "Like",
          "Too warm",
          "Too light",
          "Colours",
          "Style",
          "Too repetitive",
          "Too formal",
          "Too casual",
          "Clear",
        ]
          .map(
            (v) =>
              `<button data-vote="${v}">${v === "Colours" ? "Not my colours" : v === "Style" ? "Not my style" : v}</button>`,
          )
          .join(""),
    );
    pop.querySelectorAll("[data-vote]").forEach(
      (b) =>
        (b.onclick = () => {
          record(d.rate, b.dataset.vote === "Clear" ? null : b.dataset.vote);
          pop.close();
          renderResults();
          drawSaved();
          notify("Feedback updated for your next round.");
        }),
    );
  }
});

$("wardrobeGrid").insertAdjacentHTML(
  "beforebegin",
  `<div class="strip tools130"><select id="origin130" aria-label="Piece source"><option value="all">All pieces</option><option value="mine">My pieces</option><option value="demo">Demo only</option></select><button id="insights">Wardrobe insights ↗</button><button id="reset130">Manage data</button><button id="restoreOne" hidden>Undo removal</button></div>`,
);
$("origin130").onchange = drawWardrobe;
const controls = $("origin130").parentElement;
controls.classList.add("aligned");
const files = q("#wardrobe .tools96");
const menu = document.createElement("details");
menu.className = "fileMenu";
menu.innerHTML = "<summary>Backup & settings</summary>";
controls.append(menu);
menu.append(files);
files.append($("reset130"));

$("restoreOne").onclick = () => {
  if (!undoRemoval) return;
  const [y, looks] = undoRemoval;
  if (store(KEY, [y, ...items])) {
    items.unshift(y);
    saved.push(
      ...looks.filter((x) => !isSaved(x.id) && x.itemIds.every(findPiece)),
    );
    store(SAVED_KEY, saved);
    $("restoreOne").hidden = true;
    undoRemoval = null;
    drawWardrobe();
    drawSaved();
  }
};
function tile132(y, action, label) {
  return `<button class="pick132" ${action}><span class="pic132">${picture(y)}</span><b>${esc(y.name)}</b><span>${label}</span></button>`;
}
$("insights").onclick = () => {
  const own = visibleItems().filter((y) => !y.demo);
  const pool = own.length ? own : visibleItems().filter((y) => y.demo);
  const unused = pool.filter(
    (y) => !saved.some((s) => s.itemIds?.includes(y.id)),
  );
  const source = unused.length ? unused : pool;
  const starters = [
    ...new Set(
      [
        ...["top", "bottom", "shoes"].map((c) =>
          source.find((y) => y.category === c),
        ),
        ...source,
      ].filter(Boolean),
    ),
  ].slice(0, 3);
  show(
    "Wardrobe insights",
    `<div class="review132">
${own.length ? `<p>${own.length - unused.length} of your ${own.length} items in this collection appear in saved outfits.</p><progress max="${own.length}" value="${own.length - unused.length}"></progress>` : `<p>You haven’t added clothes to this collection yet. Add an item or try styling one of the samples below.</p>`}
<button class="primary132" data-add132>＋ Add clothing</button>
${
  starters.length
    ? `<h3>${own.length ? (unused.length ? "Not in a saved outfit yet" : "Style a favourite again") : "Try a sample item"}</h3><p>Pick one item to keep. Style Studio will suggest the rest.</p>
<div class="grid132">${starters.map((y) => tile132(y, `data-single="${esc(y.id)}"`, "Style this ↗")).join("")}</div>`
    : ""
}
</div>`,
  );
};
pop.addEventListener("click", (e) => {
  if (e.target.closest("[data-add132]")) {
    pop.close();
    modal();
  }
});
$("reset130").onclick = () => {
  show(
    "Manage this browser",
    '<p>Export a backup before clearing personal data.</p><button id="clearVotes">Reset feedback</button><button id="clearAll">Clear StyleLab data</button>',
  );
  $("clearVotes").onclick = () => {
    memo.votes = {};
    commit();
    pop.close();
    renderResults();
    drawSaved();
  };
  $("clearAll").onclick = () => {
    if (
      confirm(
        "Delete all your StyleLab clothes, saved looks, lists and preferences here? This cannot be undone.",
      )
    ) {
      [KEY, SAVED_KEY, key, shopKey, memoKey].forEach((k) =>
        localStorage.removeItem(k),
      );
      location.reload();
    }
  };
};
const rawPicture = picture;
picture = (y) => {
  const html = rawPicture(y);
  return html.replace(
    /(<svg[^>]*viewBox="([^"]+)"[^>]*>)([\s\S]*?)(<\/svg>)/,
    (_, tag, b, inner, end) => {
      const [x, t, w, h] = b.split(" ");
      return (
        tag +
        `<svg x="${x}" y="${t}" width="${w}" height="${h}" viewBox="${b}" overflow="hidden">${inner}</svg>` +
        end
      );
    },
  );
};
$("wardrobeGrid").addEventListener("click", (e) => {
  const id = e.target
    .closest(".wardrobe-photo")
    ?.parentElement.querySelector("[data-single]")?.dataset.single;
  if (id) {
    const y = findPiece(id);
    show(
      y.name,
      `<div class="big130">${picture(y)}</div><button data-single="${y.id}">Style this item ↗</button>`,
    );
  }
});
const budgetSelect = bar.querySelectorAll("select")[2];
const capField = document.createElement("button");
capField.className = "editAmount";
capField.textContent = "Edit amount";
capField.hidden = true;
budgetSelect.parentElement.after(capField);
options96.prepend(capField);
function pickCap() {
  show(
    "Set your budget",
    `<form id="amountForm"><label>Maximum for the whole outfit (£)<input type="number" inputmode="decimal" id="maxAmount" required min="0.01" max="99999" step="0.01" placeholder="e.g. 160" value="${customCap || ""}"></label><p>Any four-piece look up to this amount, before delivery.</p><button type="submit">Apply budget</button></form>`,
  );
  $("maxAmount").focus();
  $("amountForm").onsubmit = (e) => {
    e.preventDefault();
    customCap = Number($("maxAmount").value);
    pop.close();
    budgetSelect.value = "custom";
    groups[1].querySelector('[value="custom"]').checked = true;
    lastSelection = "";
    generateShop();
  };
}
capField.onclick = pickCap;
budgetSelect.onchange = () => {
  if (budgetSelect.value === "custom") {
    budgetSelect.value = shopSelections().budget;
    pickCap();
  } else
    groups[1]
      .querySelector('input[value="' + budgetSelect.value + '"]')
      .click();
};
let reuse = {};
const shopPool = () => [...catalog.values()].flat();
function personalMatch(x, i, demo = false) {
  const name = x.products[i].name.toLowerCase(),
    category = ["outerwear", "top", "bottom", "shoes"][i];
  const tone = $("itemColor").querySelectorAll("option");
  const color =
    Array.from(tone).find((o) => name.includes(o.value))?.value ||
    Object.entries({
      ivory: "cream",
      burgundy: "red",
      silver: "grey",
      olive: "green",
      sage: "green",
      camel: "beige",
      sand: "beige",
      denim: "blue",
      blush: "pink",
    }).find(([k]) => name.includes(k))?.[1];
  return items
    .filter(
      (y) =>
        !!y.demo === demo &&
        y.category === category &&
        (group(y) === x.group || group(y) === "unisex" || x.group === "unisex"),
    )
    .sort((a, b) => Number(b.color === color) - Number(a.color === color));
}
function alternatives132(x) {
  const own = x.items.map((k, i) => personalMatch(x, i));
  const demo = !own.some((a) => a.length);
  const choices = demo ? x.items.map((k, i) => personalMatch(x, i, true)) : own;
  const used = choices.map((a, i) => a.find((y) => reuse[x.id + i] === y.id));
  return { demo, choices, used };
}
function reusePanel(box, x, match) {
  const { demo, choices, used } = alternatives132(x);
  const amount = chosen.reduce((sum, p, i) => sum + (used[i] ? p.price : 0), 0);
  const count = used.filter(Boolean).length;
  const due = match ? match.total - amount : 0;
  if (match && count && !demo) {
    box.querySelector(".sl-budget strong").textContent = money(due / 100);
    box.querySelector(".sl-budget span").textContent =
      "Estimated spend after reuse";
    box.querySelectorAll(".sl-row").forEach((el, i) => {
      if (!used[i]) return;
      el.querySelector(".sl-thumb").innerHTML = picture(used[i]);
      el.querySelector("h4").textContent = used[i].name;
      el.querySelector(".sl-info p").textContent = "From my wardrobe · £0";
      el.querySelector(".sl-actions").innerHTML =
        `<button data-back130="${i}">Use shop item</button>`;
    });
  }
  const cards = choices
    .map((a, i) => {
      if (!a.length) return "";
      const y = used[i] || a[0];
      return `<article class="option132 ${used[i] ? "active132" : ""}"><small>${esc(x.products[i].category)}</small><span class="pic132">${picture(y)}</span><b>${esc(y.name)}</b><span>${y.name === x.products[i].name ? "Same style in " + (demo ? "sample wardrobe" : "your wardrobe") : "Instead of " + esc(x.products[i].name)}</span>
<button class="primary132" data-use132="${i}" aria-pressed="${!!used[i]}">${used[i] ? "✓ Undo swap" : demo ? "Try sample" : "Use mine"}${match && !used[i] ? " <span>−" + cash(chosen[i].price) + "</span>" : ""}</button>
${a.length > 1 ? `<button class="more132" data-more132="${i}">See ${a.length - 1} more</button>` : ""}</article>`;
    })
    .join("");
  box.querySelector(".sl-budget").insertAdjacentHTML(
    "afterend",
    `
<details class="reuse rewear132" ${count ? "open" : ""}><summary><span>Wear more, buy less</span><span>${demo ? "Try a sample wardrobe" : "Use my clothes"}</span></summary>
<p>${demo ? "Sample clothes only. Try a swap to see how much less you could spend. Your shopping total stays the same." : "Choose clothes you own to take those purchases off your total. The model shows the original outfit."}</p>
<div class="offers132">${cards}</div>
<div class="math132" role="status">${match ? `<div><small>Full outfit</small><b>${cash(match.total)}</b></div><div><small>${demo ? "Sample reduction" : "Items replaced"} · ${count}</small><b>−${money(amount / 100)}</b></div><div><small>${demo ? "Example spend" : "Left to buy"} · ${4 - count}</small><b>${money(due / 100)}</b></div>` : "Choose a budget with a priced outfit to calculate your total."}</div>
${
  match && count
    ? `<p>${
        count === 4
          ? "All four items covered."
          : (demo ? "In this example you’d buy " : "Still to buy · ") +
            x.products
              .filter((p, i) => !used[i])
              .map((p) => esc(p.name))
              .join(", ")
      }</p>`
    : ""
}
<button class="more132" data-action="add">＋ Add my clothes</button>
${count ? '<button class="more132" data-clear132>Reset swaps</button>' : ""}
</details>`,
  );
}
function swap132(i, y) {
  reuse[currentLook.id + i] = y?.id;
  paint96();
  const area = root.querySelector(".rewear132");
  area.open = true;
  area.querySelector(`[data-use132="${i}"]`)?.focus({ preventScroll: true });
  area.querySelector(".math132").scrollIntoView({ block: "nearest" });
}
root.addEventListener("click", (e) => {
  const d = e.target.closest("button")?.dataset;
  if (!d) return;
  if ("clear132" in d) {
    currentLook.items.forEach((k, i) => delete reuse[currentLook.id + i]);
    paint96();
    return;
  }
  if (!("use132" in d || "more132" in d)) return;
  const i = Number(d.use132 ?? d.more132);
  const { choices, used, demo } = alternatives132(currentLook);
  if ("use132" in d) return swap132(i, used[i] ? null : choices[i][0]);
  const selected = used[i] || choices[i][0];
  show(
    "Choose a replacement",
    `<div class="review132"><p>${demo ? "Sample wardrobe" : "Your wardrobe"} · Replace ${esc(currentLook.products[i].name)}. Select a photo to apply it.</p><div class="grid132">${choices[i].map((y, j) => (y === selected ? "" : tile132(y, `data-slot132="${i}" data-item132="${j}"`, "Use this item"))).join("")}</div></div>`,
  );
});
pop.addEventListener("click", (e) => {
  const b = e.target.closest("[data-slot132]");
  if (!b) return;
  const i = Number(b.dataset.slot132);
  const y = alternatives132(currentLook).choices[i][Number(b.dataset.item132)];
  pop.close();
  if (y) swap132(i, y);
});
$("shopLibrary").insertAdjacentHTML(
  "beforebegin",
  '<details class="reuse"><summary id="listTitle">Shopping list</summary><div id="list130"></div></details><details class="reuse"><summary>Plan my week</summary><p>Choose a saved outfit for each day. Your choices stay in this browser until you change them.</p><div id="week130"></div></details>',
);
function planner() {
  const all = [
    ...saved.map((x) => [
      x.id,
      x.title || x.itemIds.map((id) => findPiece(id)?.name).join(" + "),
    ]),
    ...shopSaved.map((x) => [x.id, gallery.find((y) => y.id === x.id)?.title]),
  ];
  $("week130").parentElement.hidden = !all.length;
  $("week130").innerHTML = all.length
    ? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
        .map(
          (day) =>
            `<label>${day}<select data-day="${day}"><option value="">No look</option>${all.map(([id, title]) => `<option value="${id}" ${memo.week?.[day] === id ? "selected" : ""}>${esc(title)}</option>`).join("")}</select></label>`,
        )
        .join("")
    : "Save a look to plan your week.";
  $("week130").onchange = (e) => {
    memo.week = { ...memo.week, [e.target.dataset.day]: e.target.value };
    commit();
  };
  const list = [...new Set(memo.list || [])]
    .map((url) => shopPool().find((p) => p.url === url))
    .filter(Boolean);
  renderList133(list);
}
function refreshList(url) {
  const a = new Set(memo.list || []);
  if (a.has(url)) a.delete(url);
  else a.add(url);
  const before = memo.list;
  memo.list = [...a];
  if (!store(memoKey, [memo])) {
    memo.list = before;
    return;
  }
  planner();
}
document.addEventListener("click", (e) => {
  const d = e.target.dataset;
  if (d.drop) refreshList(d.drop);
  if (d.shortlist) {
    refreshList(d.shortlist);
    listLabel133();
    const note = $("listNotice133");
    if (note)
      note.textContent = memo.list.includes(d.shortlist)
        ? "Added to Saved → Shopping list."
        : "Item is not on your list.";
    e.target.textContent = memo.list.includes(d.shortlist)
      ? "✓ On shopping list"
      : "+ Shopping list";
  }
  if (d.back130) {
    reuse[currentLook.id + (d.slot ?? d.back130)] = d.use;
    paint96();
  }
});
let limit133 = 24,
  tab133 = "all",
  recent133 = [],
  prefer133 = "",
  avoid133 = "",
  sortOffers = "recommended",
  inBudget = false;
const brand133 = (p) => p.name.split(" · ")[0].replace(" (mac coat)", "");
function menu133(on) {
  $("links133").classList.toggle("visible133", on);
  $("nav133").setAttribute("aria-expanded", String(on));
  $("nav133").textContent = on ? "Close" : "Menu";
}
$("nav133").onclick = () =>
  menu133(!$("links133").classList.contains("visible133"));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") menu133(false);
});
function cover133(value) {
  const i = ["women", "men", "unisex"].indexOf(value);
  q(".cover img").hidden = i >= 0;
  $("art133").innerHTML =
    i < 0
      ? ""
      : `<svg viewBox="${512 * i} 0 512 1024" preserveAspectRatio="xMidYMin slice"><image width="1536" height="1024" href="images/edits.png"/></svg>`;
}
$("origin130").insertAdjacentHTML(
  "afterend",
  '<select id="sort133" aria-label="Sort clothes"><option value="new">Newest first</option><option value="name">Name A–Z</option><option value="colour">Colour</option></select><small id="mix133"></small>',
);
$("wardrobeGrid").insertAdjacentHTML(
  "afterend",
  '<div class="foot133"><button id="more133" class="btn dark">Show more</button><button id="top133">Back to top ↑</button></div>',
);
$("more133").onclick = () => {
  limit133 += 24;
  drawWardrobe();
};
$("top133").onclick = () => window.scrollTo({ top: 0 });
$("wardrobe").addEventListener(
  "input",
  (e) => {
    if (e.target.matches("input,select")) limit133 = 24;
  },
  true,
);
$("sort133").onchange = drawWardrobe;
function climate133(set, p) {
  const coat = set.some((y) => y.category === "outerwear");
  const cold = p.temperature < 8 || p.condition === "snow";
  let loss = 0;
  for (const y of set) {
    if (cold && /skirt|shorts|mini dress|sandals|ballet flats/i.test(y.name))
      loss += 45;
    if (
      !coat &&
      p.temperature < 19 &&
      /cami|tank|sleeveless|vest top/i.test(y.name)
    )
      loss += 32;
    if (
      p.temperature > 23 &&
      /parka|puffer|thermal|wool coat|snow boot/i.test(y.name)
    )
      loss += 45;
    if (p.condition === "rain" && /sandals|suede|canvas shoes/i.test(y.name))
      loss += 28;
  }
  return loss + (cold && !coat ? 35 : 0);
}
$("manual").insertAdjacentHTML(
  "afterend",
  '<button id="random133">Surprise me</button><button id="recent133">Recent looks</button><button id="clear133">Reset feedback</button>',
);
$("random133").onclick = () => {
  $("styleInput").value = "any";
  generate();
};
$("clear133").onclick = () => {
  show(
    "Clear feedback?",
    '<p>This removes your ratings from this browser. Your clothes and saved outfits stay.</p><button id="yes133">Clear ratings</button>',
  );
  $("yes133").onclick = () => {
    memo.votes = {};
    commit();
    pop.close();
    renderResults();
    drawSaved();
  };
};
$("recent133").onclick = () => {
  const rows = recent133.filter((x) => x.itemIds.every(findPiece));
  show(
    "Recent looks",
    "<p>Up to ten suggestions from this visit.</p>" +
      rows
        .map(
          (x) =>
            `<div class="row133">${x.itemIds.map((k) => picture(findPiece(k))).join("")}<button data-toggle-save="${esc(x.id)}">${isSaved(x.id) ? "Remove" : "Save look"}</button></div>`,
        )
        .join(""),
  );
  pop
    .querySelectorAll("[data-toggle-save]")
    .forEach((b) => (b.onclick = () => pop.close()));
};
function formal133(x) {
  return x.items.filter((k) =>
    /blazer|trousers|oxford|court shoes|dress shirt/i.test(PIECES[k]),
  ).length;
}
options96.insertAdjacentHTML(
  "beforeend",
  '<button id="prefs133">Brand preferences</button><button data-list133></button>',
);
$("prefs133").onclick = () => {
  const names = [...new Set(shopPool().map(brand133))].sort();
  function select(id, label, v) {
    return `<label>${label}<select id="${id}"><option value="">No preference</option>${names.map((n) => `<option ${v === n ? "selected" : ""}>${esc(n)}</option>`).join("")}</select></label>`;
  }
  show(
    "Brand preferences",
    "<p>For this visit. Applying resets brand choices for the current outfit.</p>" +
      select("favourite133", "Prefer", prefer133) +
      select("exclude133", "Exclude", avoid133) +
      '<button id="apply133">Apply</button>',
  );
  $("apply133").onclick = () => {
    avoid133 = $("exclude133").value;
    prefer133 =
      $("favourite133").value === avoid133 ? "" : $("favourite133").value;
    $("prefs133").textContent =
      "Brand preferences" +
      (prefer133 ? " · " + prefer133 : "") +
      (avoid133 ? " · Skip " + avoid133 : "");
    pop.close();
    strict.onchange();
  };
};
function brandFilter() {
  const rows = [...dialog.querySelectorAll("section")];
  if (!dialog.open) {
    inBudget = false;
  }
  dialog
    .querySelector("h2+p")
    .insertAdjacentHTML(
      "afterend",
      `<div class="bar133"><input id="filterBrands" ${rows.length <= 5 ? "hidden" : ""} placeholder="Search brands" aria-label="Search brands"><select id="order133" aria-label="Order options"><option value="recommended">Selected first</option><option value="low">Lowest price</option><option value="high">Highest price</option><option value="stock">Stock first</option></select><label><input type="checkbox" id="budget133"> Within budget</label><button data-list133></button></div><div id="listNotice133" role="status"></div><p id="nothing133" hidden>No matching options. Try another filter or budget.</p>`,
    );
  listLabel133();
  $("order133").value = sortOffers;
  $("budget133").checked = inBudget;
  const pick = (el) => el.querySelector("[data-pick]");
  const product = (el) => catalog.get(openKey)[pick(el).dataset.pick];
  const rank = (p) =>
    sortOffers === "low"
      ? p.price
      : sortOffers === "high"
        ? -p.price
        : sortOffers === "stock"
          ? Number(p.state !== "yes")
          : Number(!chosen.includes(p));
  $("order133").onchange =
    $("budget133").onchange =
    $("filterBrands").oninput =
      () => {
        sortOffers = $("order133").value;
        inBudget = $("budget133").checked;
        rows
          .sort((a, b) => rank(product(a)) - rank(product(b)))
          .forEach((el) => {
            el.hidden =
              (inBudget && pick(el).disabled) ||
              !product(el)
                .name.toLowerCase()
                .includes($("filterBrands").value.trim().toLowerCase());
            dialog.append(el);
          });
        $("nothing133").hidden = rows.some((el) => !el.hidden);
      };
  $("filterBrands").oninput();
}
function listLabel133() {
  document
    .querySelectorAll("[data-list133]")
    .forEach(
      (b) =>
        (b.textContent =
          "Shopping list (" + new Set(memo.list || []).size + ")"),
    );
  updateSavedCount();
}
const tabs133 = $("findSaved").parentElement;
tabs133.insertAdjacentHTML(
  "beforebegin",
  '<div id="tabs133" class="bar133"></div>',
);
$("source").hidden = true;
function renderList133(list) {
  listLabel133();
  const only = tab133 === "list";
  $("tabs133").innerHTML = [
    ["all", "All looks", saved.length + shopSaved.length],
    ["studio", "Studio", saved.length],
    ["shop", "Shop looks", shopSaved.length],
    ["list", "Shopping list", list.length],
  ]
    .map(
      ([k, t, n]) =>
        `<button data-tab133="${k}" aria-pressed="${tab133 === k}">${t} (${n})</button>`,
    )
    .join("");
  tabs133.hidden = only;
  $("listTitle").parentElement.hidden = !only;
  $("listTitle").parentElement.open = true;
  $("listTitle").hidden = true;
  $("savedEmpty").hidden = only || saved.length + shopSaved.length > 0;
  $("week130").parentElement.hidden =
    only || (!saved.length && !shopSaved.length);
  $("savedLooksGrid").hidden = $("shopLibrary").hidden = only;
  if (only) $("noSaved").hidden = true;
  $("list130").innerHTML = list.length
    ? list
        .map((p) => {
          const k = [...catalog.keys()].find((k) => catalog.get(k).includes(p));
          const t = thumbs[Number(k.slice(1))];
          const img =
            /^m\d+$/.test(k) && t
              ? picture(t)
              : `<img alt="" src="images/products/${{ m30: "trench", m31: "university-trainers" }[k] || k}.png">`;
          return `<article class="buy133">${img}<div><b>${esc(PIECES[k])}</b><br>${esc(p.name)} · ${cash(p.price)}<br><small>${esc(status(p))}</small></div>${link96(p)}<button data-drop="${esc(p.url)}">Remove</button></article>`;
        })
        .join("") +
      `<h3>Estimated total · ${cash(list.reduce((t, p) => t + p.price, 0))}</h3><p>Excludes delivery. Check prices and sizes at the retailer.</p>`
    : '<h3>Your shopping list is empty.</h3><p>Open Choose brand and select + Shopping list to keep an individual product here.</p><button data-page="shop" class="btn dark">Shop the Look</button>';
}
document.addEventListener("click", (e) => {
  const d = e.target.dataset;
  if (d.tab133 || d.list133 !== undefined) {
    dialog.close();
    tab133 = d.tab133 || "list";
    $("source").value = tab133 === "list" ? "all" : tab133;
    $("findSaved").value = "";
    $("savedGroup").value = "all";
    if ($("saved").hidden) page("saved");
    else drawSaved();
  }
  if (d.fit133 !== undefined) fit133(Number(d.fit133));
});
function fit133(i) {
  const x = currentLook;
  const own = x.items.map((_, j) => personalMatch(x, j));
  const required = [1, 2, 3].filter((j) => i !== j);
  const missing = required.filter((j) => !own[j].length);
  const preview = missing.length > 0;
  const pools = preview
    ? x.items.map((_, j) => personalMatch(x, j, true))
    : own;
  const count = required.reduce((a, j) => a * pools[j].length, 1);
  let html = `<p>${preview ? "Sample outfits only. Add your own " + missing.map((j) => ["coat", "top", "bottoms", "shoes"][j]).join(" and ") + " to make this personal." : count + " possible combinations with your clothes, before weather and style filters."}</p>`;
  for (let r = 0; r < Math.min(count, 3); r++) {
    let index = Math.floor((r * count) / Math.min(count, 3));
    const parts = required.map((j) => {
      const arr = pools[j];
      const y = arr[index % arr.length];
      index = Math.floor(index / arr.length);
      return y;
    });
    html += `<div class="row133">${x.products[i].thumb}${parts.map(picture).join("")}</div><p>${parts.map((y) => esc(y.name)).join(" · ")}</p>`;
  }
  if (own[i].length)
    html +=
      '<h3>Try your own instead</h3><div class="grid132">' +
      own[i]
        .slice(0, 3)
        .map((y) => tile132(y, `data-single="${esc(y.id)}"`, "Style this"))
        .join("") +
      "</div>";
  show(
    x.products[i].name,
    html + '<button data-action="add">Add my clothes</button>',
  );
}
q("#about .notes").insertAdjacentHTML(
  "beforebegin",
  '<section class="trial133"><div><p class="eyebrow">TRY THE RULES</p><h2>One shirt, two temperatures.</h2><label>Temperature <output id="degrees133"></output><input id="slide133" type="range" min="0" max="32" value="8"></label><p id="demo133"></p></div><div class="row133" id="pieces133"></div></section>',
);
$("slide133").oninput = () => {
  const temperature = Number($("slide133").value);
  const set = ["top", "bottom", "shoes"].map(
    (k, i) =>
      DEMO.find(
        (y) =>
          y.category === k && [/shirt/i, /jeans/i, /trainer/i][i].test(y.name),
      ) || DEMO.find((y) => y.category === k),
  );
  const layer = DEMO.find((y) => y.category === "outerwear" && y.warmth >= 4);
  const rating = (a) =>
    scoreSet(a, { ...preferencesNow(), temperature, condition: "dry" }).weather;
  const light = rating(set),
    warm = rating([...set, layer]);
  $("degrees133").textContent = temperature + "°C";
  $("demo133").textContent =
    "Warmth match without a coat " +
    light +
    "/100 · With " +
    layer.name +
    " " +
    warm +
    "/100. Your comfort may vary.";
  $("pieces133").innerHTML = (warm > light ? [...set, layer] : set)
    .map(picture)
    .join("");
};
$("slide133").oninput();
q("#about .notes")
  .querySelectorAll("details")
  .forEach((d) => {
    d.open = false;
    d.name = "about133";
  });
function icons133(node) {
  if (node.nodeType === 3) {
    if (
      !/[↗↻]/.test(node.data) ||
      node.parentElement?.closest("script,style,textarea,option,svg")
    )
      return;
    const parts = node.data.split(/([↗↻])/).map((c) => {
      if (c !== "↗" && c !== "↻") return document.createTextNode(c);
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("class", "arrow133");
      svg.setAttribute("viewBox", "0 0 20 20");
      svg.setAttribute("aria-hidden", "true");
      svg.innerHTML =
        c === "↗"
          ? '<path d="M4 16 16 4M5 4h11v11"/>'
          : '<path d="M17 3v6h-6 M17 9a7 7 0 1 0 0 4"/>';
      return svg;
    });
    node.replaceWith(...parts);
  } else if (node.nodeType === 1 && node.tagName !== "svg")
    Array.from(node.childNodes).forEach(icons133);
}
icons133(document.body);
new MutationObserver((ms) =>
  ms.forEach((m) => m.addedNodes.forEach(icons133)),
).observe(document.body, { childList: true, subtree: true });

try {
  if (localStorage.getItem(KEY) === null && !items.length) {
    items = DEMO.map((x) => ({ ...x }));
    store(KEY, items);
  }
} catch {}
change(mode);
drawSaved();
page("home");

try {
  if (!memo.visited) {
    memo.visited = true;
    commit();
    $("guide").showModal();
  }
} catch {}
