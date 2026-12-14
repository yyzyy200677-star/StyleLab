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

const SHOP_OCCASIONS = {
  university: {
    name: "University",
    description: "Comfortable, practical styling for lectures, campus and everyday movement."
  },
  date: {
    name: "Date Night",
    description: "Considered evening styling with expressive details and a confident silhouette."
  },
  work: {
    name: "Work",
    description: "Polished pieces suitable for internships, offices and smart-casual working environments."
  },
  formal: {
    name: "Formal Event",
    description: "An elevated look for celebrations, ceremonies and special occasions."
  }
};

const SHOP_STYLES = {
  minimal: {
    name: "Minimal",
    title: "The Modern Edit",
    explanation: "Clean silhouettes and a restrained colour palette create an understated look."
  },
  classic: {
    name: "Classic",
    title: "The Timeless Edit",
    explanation: "Structured shapes and considered details bring an enduring sense of elegance."
  },
  romantic: {
    name: "Romantic",
    title: "The Soft Edit",
    explanation: "Gentle textures and flowing pieces create a soft, expressive aesthetic."
  },
  streetwear: {
    name: "Streetwear",
    title: "The Urban Edit",
    explanation: "Relaxed proportions and contemporary essentials combine style with practicality."
  }
};

const SHOP_TEMPLATES = {
  university: {
    minimal: [
      "Relaxed neutral jacket",
      "Fine cotton top",
      "Straight-leg trousers",
      "Clean everyday trainers"
    ],
    classic: [
      "Cotton cardigan",
      "Striped poplin shirt",
      "Tailored straight jeans",
      "Leather loafers"
    ],
    romantic: [
      "Soft cropped cardigan",
      "Delicate blouse",
      "Flowing midi skirt",
      "Ballet flats"
    ],
    streetwear: [
      "Oversized bomber jacket",
      "Boxy cotton tee",
      "Wide-leg denim",
      "Retro trainers"
    ]
  },
  date: {
    minimal: [
      "Structured evening jacket",
      "Silky sleeveless top",
      "Tailored black trousers",
      "Minimal leather heels"
    ],
    classic: [
      "Elegant fitted blazer",
      "Satin blouse",
      "Straight tailored trousers",
      "Pointed leather shoes"
    ],
    romantic: [
      "Soft tailored cardigan",
      "Delicate feminine top",
      "Flowing satin skirt",
      "Strappy evening heels"
    ],
    streetwear: [
      "Modern cropped jacket",
      "Statement fitted top",
      "Dark wide-leg jeans",
      "Chunky leather boots"
    ]
  },
  work: {
    minimal: [
      "Dark grey tailored blazer",
      "White rayon blouse",
      "Black smart trousers",
      "Black leather loafers"
    ],
    classic: [
      "Structured navy blazer",
      "White office shirt",
      "Pleated tailored trousers",
      "Classic leather loafers"
    ],
    romantic: [
      "Soft neutral blazer",
      "Draped satin blouse",
      "Elegant midi skirt",
      "Low block heels"
    ],
    streetwear: [
      "Relaxed tailored blazer",
      "Premium neutral knit",
      "Wide-leg smart trousers",
      "Minimal leather trainers"
    ]
  },
  formal: {
    minimal: [
      "Clean tailored jacket",
      "Refined silk top",
      "Elegant wide-leg trousers",
      "Minimal evening heels"
    ],
    classic: [
      "Evening tailored blazer",
      "Silk formal blouse",
      "High-waisted formal trousers",
      "Leather evening shoes"
    ],
    romantic: [
      "Elegant cropped jacket",
      "Delicate occasion top",
      "Flowing long skirt",
      "Refined strappy heels"
    ],
    streetwear: [
      "Architectural tailored blazer",
      "Modern structured top",
      "Statement wide-leg trousers",
      "Sleek leather boots"
    ]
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

const WORK_PRODUCTS = [
  {
    name: "Tailored Jacket",
    brand: "UNIQLO",
    category: "Outerwear",
    price: 69.90,
    image: "images/products/work-blazer.png",
    url: "https://www.uniqlo.com/uk/en/products/E460904-000/00",
    availability: "sold-out",
    search: "women dark grey tailored blazer"
  },
  {
    name: "Rayon Blouse",
    brand: "UNIQLO",
    category: "Top",
    price: 29.90,
    image: "images/products/work-blouse.png",
    url: "https://www.uniqlo.com/uk/en/products/E479071-000/00?colorDisplayCode=00",
    availability: "unverified",
    search: "women white formal blouse"
  },
  {
    name: "Smart Easy Trousers",
    brand: "UNIQLO",
    category: "Bottom",
    price: 34.90,
    image: "images/products/work-trousers.png",
    url: "https://www.uniqlo.com/uk/en/products/E487959-000/00?colorDisplayCode=09",
    availability: "unverified",
    search: "women black tailored trousers"
  },
  {
    name: "Leather Loafers",
    brand: "M&S",
    category: "Shoes",
    price: 56,
    image: "images/products/work-loafers.png",
    url: "https://www.marksandspencer.com/leather-slip-on-flat-loafers/p/clp60715956",
    availability: "sold-out",
    search: "women black leather flat loafers"
  }
];

const RETAILER_BROWSE = [
  "https://www.uniqlo.com/uk/en/women",
  "https://www.uniqlo.com/uk/en/women",
  "https://www.uniqlo.com/uk/en/women",
  "https://www.marksandspencer.com/l/women"
];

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

  if (name === "wardrobe") {
    drawWardrobe();
  }

  if (name === "saved") {
    drawSaved();
  }

  if (name === "shop") {
    generateShop();
  }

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
      /\b(blazer|coat|jacket|trench|puffer|parka)\b|西装|外套|大衣|羽绒服|夹克/
    ],
    [
      "dress",
      /\b(dress|gown|sundress)\b|连衣裙/
    ],
    [
      "shoes",
      /\b(shoes?|sneakers?|trainers?|heels?|loafers?|boots?|sandals?)\b|鞋|靴/
    ],
    [
      "bottom",
      /\b(trousers?|pants?|jeans?|denim|skirts?|shorts?)\b|裤|半身裙|牛仔/
    ],
    [
      "top",
      /\b(shirt|blouse|tee|tshirt|sweater|knit|cardigan|hoodie|top|jumper|vest)\b|衬衫|毛衣|上衣|针织|卫衣|背心|短袖/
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
    ["blue", /\bblue\b|蓝/],
    ["pink", /\b(pink|blush|rose)\b|粉/],
    ["red", /\bred\b|红/],
    ["green", /\bgreen\b|绿/],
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

  if (match(/\b(blazer|tailored|loafers?|shirt|trench|formal)\b|西装|正装|衬衫/)) {
    style = "classic";
  } else if (match(/\b(hoodie|denim|jeans?|sneakers?|street)\b|卫衣|牛仔|运动鞋/)) {
    style = "streetwear";
  } else if (match(/\b(dress|silk|satin|blouse|floral)\b|丝绸|缎面|碎花/)) {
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

  if (!data.category || !data.color) {
    $("autoDetectionText").textContent =
      "Some information is uncertain. Please review Advanced Settings.";
    return;
  }

  $("autoDetectionText").textContent =
    `Suggested: ${data.color} ${data.category} · ${data.season} · ${data.style}.`;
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

      canvas.getContext("2d").drawImage(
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
    look.itemIds.every(itemId =>
      items.some(existing => existing.id === itemId)
    )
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
    evening: 4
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

function createShoppingLook(selection) {
  const occasion = SHOP_OCCASIONS[selection.occasion];
  const style = SHOP_STYLES[selection.style];
  const budget = SHOP_BUDGETS[selection.budget];

  const featured =
    selection.occasion === "work" &&
    selection.style === "minimal" &&
    selection.budget === "100to250";

  let products;

  if (featured) {
    products = WORK_PRODUCTS.map(product => ({
      ...product,
      direct: true
    }));
  } else {
    const names =
      SHOP_TEMPLATES[selection.occasion][selection.style];

    products = names.map((name, index) => ({
      name,
      brand: "StyleLab Styling Suggestion",
      category: [
        "Outerwear",
        "Top",
        "Bottom",
        "Shoes"
      ][index],
      price: budget.prices[index],
      image: "",
      url: RETAILER_BROWSE[index],
      direct: false,
      availability: "suggestion",
      search: `women ${name}`
    }));
  }

  const total = products.reduce(
    (sum, product) => sum + product.price,
    0
  );

  const unavailable = products.filter(
    product => product.availability === "sold-out"
  ).length;

  return {
    occasion,
    style,
    budget,
    products,
    total,
    featured,
    unavailable,
    title: `${style.title} — ${occasion.name}`,
    explanation: `${style.explanation} ${occasion.description}`
  };
}

function alternativeURL(product) {
  const query = product.search || product.name;

  return `https://www.asos.com/search/?q=${encodeURIComponent(query)}`;
}

function availabilityHTML(product) {
  if (!product.direct) return "";

  const soldOut = product.availability === "sold-out";

  const label = soldOut
    ? "Out of Stock"
    : "Availability Not Verified";

  const className = soldOut
    ? "stock-unavailable"
    : "stock-unverified";

  return `
    <span class="stock-label ${className}">
      <span class="stock-dot" aria-hidden="true"></span>
      ${label}
    </span>
  `;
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
            <span>${escapeHTML(product.category)}</span>

            <strong>${escapeHTML(product.name)}</strong>

            <small>${escapeHTML(product.brand)}</small>
          </div>
        </article>
      `).join("")}
    </div>
  `;
}

function shoppingInspirationHTML(products) {
  return `
    <div class="shop-inspiration-list">
      ${products.map((product, index) => `
        <div class="shop-inspiration-piece">
          <span>
            0${index + 1} / ${escapeHTML(product.category)}
          </span>

          <strong>${escapeHTML(product.name)}</strong>
        </div>
      `).join("")}
    </div>
  `;
}

function shoppingProductHTML(product, featured) {
  const soldOut = product.availability === "sold-out";

  const linkLabel = product.direct
    ? soldOut
      ? "Original Product ↗"
      : "View Product ↗"
    : "Browse Retailer ↗";

  const alternativeLabel = featured
    ? "Find Alternatives ↗"
    : "Search Similar Items ↗";

  return `
    <div class="shop-product">
      <div class="shop-product-information">
        <h4>${escapeHTML(product.name)}</h4>

        <p>${escapeHTML(product.brand)}</p>

        <p>${escapeHTML(product.category)}</p>

        ${featured
          ? availabilityHTML(product)
          : `<p>Suggested spending allocation</p>`}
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
            aria-label="${escapeHTML(linkLabel)} ${escapeHTML(product.name)}"
          >
            ${linkLabel}
          </a>

          <a
            href="${escapeHTML(alternativeURL(product))}"
            target="_blank"
            rel="noopener noreferrer"
            class="shop-alternative-link"
            aria-label="Search ASOS for ${escapeHTML(product.name)} alternatives"
          >
            ${alternativeLabel}
          </a>
        </div>
      </div>
    </div>
  `;
}

function shoppingNoticeHTML(look) {
  if (!look.featured) return "";

  if (look.unavailable > 0) {
    return `
      <div class="shop-stock-notice">
        <div class="stock-notice-icon" aria-hidden="true">
          i
        </div>

        <div>
          <strong>
            ${look.unavailable}
            ${look.unavailable === 1 ? "item was" : "items were"}
            out of stock at the last check.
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
      <div class="stock-notice-icon" aria-hidden="true">
        i
      </div>

      <div>
        <strong>Check availability before purchasing.</strong>

        <p>
          Product availability and prices may change.
        </p>
      </div>
    </div>
  `;
}

function shoppingLookHTML(look) {
  const disclosure = look.featured
    ? `
      Styling images are illustrative and actual products may differ.
      Prices are reference figures and include unavailable items.
      Stock labels reflect previous manual checks.
      StyleLab does not monitor live retailer inventory.
      Alternative links open relevant searches on ASOS.
      Please confirm colours, sizes, prices and availability
      directly with each retailer.
    `
    : `
      This styling plan uses suggested spending allocations.
      Product names describe recommended clothing styles.
      Retailer links and search results are provided for inspiration.
      Actual prices and availability may vary.
    `;

  const headingType = look.featured
    ? "FEATURED PRODUCT EDIT"
    : "PERSONALISED STYLE INSPIRATION";

  const visual = look.featured
    ? shoppingPhotosHTML(look.products)
    : shoppingInspirationHTML(look.products);

  return `
    <article class="shop-look">
      <div class="shop-look-heading">
        <p class="eyebrow">
          ${escapeHTML(look.occasion.name)} /
          ${escapeHTML(look.style.name)} /
          ${escapeHTML(look.budget.name)}
        </p>

        <span class="shop-badge">
          ${headingType}
        </span>

        <h3>${escapeHTML(look.title)}</h3>

        <p>${escapeHTML(look.explanation)}</p>
      </div>

      ${visual}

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

        <strong>${money(look.total)}</strong>
      </div>

      ${shoppingNoticeHTML(look)}

      <div class="shop-product-list">
        ${look.products.map(product =>
          shoppingProductHTML(product, look.featured)
        ).join("")}
      </div>

      <p class="shop-reason">
        ${escapeHTML(look.style.explanation)}
      </p>

      <div class="shop-disclosure">
        <p>${disclosure}</p>
      </div>
    </article>
  `;
}

function generateShop() {
  const selection = shopSelections();
  const look = createShoppingLook(selection);

  $("shopResultType").textContent = look.featured
    ? "Featured product selection"
    : "Illustrative styling plan";

  $("shopResults").innerHTML = shoppingLookHTML(look);
}

function installShoppingStyles() {
  if ($("stylelab-shopping-styles")) return;

  const style = document.createElement("style");

  style.id = "stylelab-shopping-styles";

  style.textContent = `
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
      letter-spacing: 0.15px;
      margin-top: 10px;
      text-transform: none;
      box-sizing: border-box;
    }

    .shop-product .stock-unavailable {
      background: #f3e6e3;
      color: #874b43;
    }

    .shop-product .stock-unverified {
      background: #eeeae3;
      color: #665e52;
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

    .shop-product .shop-product-side .shop-original-link:hover {
      color: #181714;
    }

    .shop-product .shop-product-side .shop-alternative-link {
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
      letter-spacing: 0.15px;
      text-decoration: none;
      text-transform: none;
      text-align: center;
      transition:
        background 0.25s ease,
        color 0.25s ease,
        transform 0.25s ease;
    }

    .shop-product .shop-product-side .shop-alternative-link:hover {
      background: #f5f1eb;
      color: #34332f;
      transform: translateY(-2px);
    }

    .shop-purchase-actions a:focus-visible {
      outline: 2px solid #806b54;
      outline-offset: 5px;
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

    .shop-stock-notice .stock-notice-icon {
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
      font-family: inherit;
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

      .shop-product .shop-product-side .shop-alternative-link {
        font-size: 11px;
        padding: 10px 14px;
      }
    }
  `;

  document.head.appendChild(style);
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
  }
});

$("itemName").addEventListener("input", applyDetection);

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
drawWardrobe();
drawSaved();
generateShop();
page("home");
