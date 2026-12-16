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
  if (root.querySelector(".reuse"))
    root.querySelector(".reuse").open = !!expanded;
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
      el.querySelector(".match133")?.remove();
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
  const slot = choices.findIndex((a) => a.length);
  const example = slot < 0 ? "" : x.products[slot].name;
  const remaining = x.products.filter((p, i) => !used[i]).map((p) => p.name);
  let message = "Add clothes to your wardrobe to replace items in this look.";
  if (slot >= 0) {
    message = demo
      ? "Already own something similar?"
      : "Use your own clothes to lower the total.";
    if (match && !count)
      message +=
        " Skip the " + example + " and save " + cash(chosen[slot].price) + ".";
  }
  if (count && match)
    message =
      (demo ? "Example · " : "") +
      count +
      " of 4 replaced · " +
      money(amount / 100) +
      " less · " +
      money(due / 100) +
      " left to buy";
  if (!match)
    message =
      "Compare clothes you own with this look. Choose a priced outfit to see savings.";
  const action = demo ? "Try a sample swap" : "Choose my clothes";
  box.querySelector(".shop-look").insertAdjacentHTML(
    "beforebegin",
    `
    <details class="reuse rewear132">
      <summary>
        <div class="reCopy"><strong>Wear more, buy less</strong><small aria-live="polite">${esc(message)}</small></div>
        <div class="reAction"><b class="reOpen">${count ? "Review swaps" : action}</b><b class="reClose">Close</b></div>
      </summary>
      <p>${demo ? "Sample wardrobe only. Add your own clothes to update the actual shopping total." : "Select an item below to remove its price from the total. The model shows the original look."}</p>
      <div class="math132" role="status">${match ? `<div><small>Full outfit</small><b>${cash(match.total)}</b></div><div><small>${demo ? "Sample reduction" : "Items replaced"} · ${count}</small><b>−${money(amount / 100)}</b></div><div><small>${demo ? "Example spend" : "Left to buy"} · ${4 - count}</small><b>${money(due / 100)}</b></div>` : "Choose a budget with a priced outfit to calculate your total."}</div>
      ${count ? `<p>${demo ? "Example · " : ""}${remaining.length ? "Still to buy · " + esc(remaining.join(", ")) : "All four pieces covered."}</p>` : ""}
      <div class="offers132">${cards}</div>
      <div class="reFooter">
        <button class="more132" data-action="add">＋ Add my clothes</button>
        ${count ? '<button class="more132" data-clear132>Reset swaps</button>' : ""}
        <button class="more132" data-view-look>View outfit ↓</button>
      </div>
    </details>`,
  );
}
function swap132(i, y) {
  reuse[currentLook.id + i] = y?.id;
  paint96();
  const area = root.querySelector(".rewear132");
  area.open = true;
  area.querySelector(`[data-use132="${i}"]`)?.focus({ preventScroll: true });
  notify(area.querySelector(".reCopy small").textContent);
}
root.addEventListener("click", (e) => {
  const d = e.target.closest("button")?.dataset;
  if (!d) return;
  if ("viewLook" in d) {
    const area = root.querySelector(".rewear132");
    area.open = false;
    area.querySelector("summary").focus({ preventScroll: true });
    const top =
      area.getBoundingClientRect().top +
      window.scrollY -
      q(".site-header").offsetHeight -
      10;
    window.scrollTo({ top, behavior: "instant" });
    return;
  }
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
const homePhoto =
  "data:image/webp;base64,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";
const homeSheet = new Image();
function cover133(value) {
  const index = ["women", "men", "unisex"].indexOf(value);
  const art = $("art133");
  const original = q(".cover img");
  original.hidden = false;
  art.replaceChildren();
  if (index < 0 || !homeSheet.naturalWidth) return;
  art.innerHTML = `<svg viewBox="${index * 512} 0 512 1024" preserveAspectRatio="xMidYMin slice"><image width="1536" height="1024" href="${homePhoto}"/></svg>`;
  original.hidden = true;
}
homeSheet.onload = () => cover133(mode);
homeSheet.src = homePhoto;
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
q("#about .method > div:last-child").innerHTML = `
  <p>03 / Shop the Look</p>
  <h3>Use what you own.</h3>
  Already have jeans or a jacket that works? Choose a piece from your wardrobe
  in Shop the Look to see what you still need to buy and how much it costs.
`;
const reuseStyles = document.createElement("style");
reuseStyles.textContent = `
#shop #shopResults .reuse.rewear132 {
  background: #f2ece3;
  border: 1px solid #dfd2bf;
  margin: 0 0 18px;
  padding: 18px clamp(16px, 2vw, 32px);
}
#shop .rewear132 summary {
  display: flex;
  gap: 12px 24px;
  align-items: center;
  justify-content: space-between;
}
#shop .rewear132 summary::after {display:none}
#shop .rewear132 .reCopy {flex:1 1 280px;min-width:0}
#shop .rewear132 .reCopy strong {
  font: 500 clamp(23px, 2vw, 31px)/1.17 var(--serif);
  color:#2e251c;
  display:block
}
#shop .rewear132 .reCopy small {
  display:block;margin-top:6px;
  font: 400 14px/1.5 var(--sans);color:#574b3f
}
#shop .rewear132 summary .reAction {
  display:inline-flex;align-items:center;justify-content:center;
  padding:12px 20px;min-height:46px;background:#292520;
  color:white;font:500 14px/1.4 var(--sans);gap:14px
}
#shop .rewear132 summary .reAction::after {content:"+";font-size:18px}
#shop .rewear132[open] summary .reAction::after {content:"−"}
#shop .rewear132 summary .reClose,
#shop .rewear132[open] summary .reOpen {display:none}
#shop .rewear132[open] summary .reClose {display:inline}
#shop .rewear132 .math132 {margin:14px 0;padding:12px 0 0}
#shop .rewear132 .offers132 button {min-height:44px}
#shop .rewear132 .offers132 .option132:only-child {max-width:300px}
#shop .rewear132 .reFooter {display:flex;gap:14px;align-items:center;flex-wrap:wrap;margin-top:12px}
#shop .rewear132 .reFooter button {min-height:44px}
@media(max-width:620px){
  #shop .rewear132 summary .reAction {width:100%}
  #shop .rewear132 .offers132 {grid-template-columns:repeat(2,minmax(0,1fr))}
  #shop .rewear132 .offers132 .option132:only-child {grid-column:1/-1}
  #shop .rewear132 .offers132 button.primary132 {font-size:13px;padding:10px 4px}
}
`;
document.head.append(reuseStyles);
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
