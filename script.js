
const KEY = "stylelab_items_2026";
const SAVED_KEY = "stylelab_looks_2026";
const $ = id => document.getElementById(id);

const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g,c => ({
  "&":"&amp;",
  "<":"&lt;",
  ">":"&gt;",
  '"':"&quot;",
  "'":"&#39;"
})[c]);

const colours = {
  black:"#343331",
  white:"#ede9e1",
  cream:"#e9dfcf",
  beige:"#c9b39c",
  brown:"#795b46",
  grey:"#97969a",
  blue:"#7d9bbd",
  navy:"#3d506b",
  pink:"#e3b4bf",
  red:"#b75a59",
  green:"#708b75",
  yellow:"#dfc469"
};

const neutral = new Set(["black","white","cream","beige","brown","grey","navy"]);
const warm = new Set(["cream","beige","brown","pink","red","yellow"]);
const cool = new Set(["white","grey","blue","navy","green"]);

const DEMO = [
  ["Ivory Cashmere Knit","top","cream","winter","minimal",4,2],
  ["White Poplin Shirt","top","white","all-season","classic",2,4],
  ["Black Cotton Tee","top","black","summer","minimal",1,2],
  ["Blue Striped Shirt","top","blue","spring","classic",2,3],
  ["Blush Silk Blouse","top","pink","spring","romantic",2,4],
  ["Chocolate Cardigan","top","brown","autumn","romantic",3,2],
  ["Black Tailored Trousers","bottom","black","all-season","classic",3,4],
  ["Straight-Leg Denim","bottom","blue","all-season","streetwear",3,2],
  ["Beige Wide-Leg Trousers","bottom","beige","spring","minimal",2,3],
  ["Grey Wool Skirt","bottom","grey","winter","romantic",4,3],
  ["Black Satin Skirt","bottom","black","all-season","romantic",2,4],
  ["Black Slip Dress","dress","black","summer","minimal",1,4],
  ["Navy Shirt Dress","dress","navy","spring","classic",2,3],
  ["Camel Wool Coat","outerwear","beige","winter","classic",5,4],
  ["Black Tailored Blazer","outerwear","black","all-season","classic",3,5],
  ["Cream Trench Coat","outerwear","cream","autumn","minimal",3,4],
  ["White Leather Trainers","shoes","white","all-season","streetwear",2,1],
  ["Black Leather Loafers","shoes","black","all-season","classic",2,4],
  ["Brown Ankle Boots","shoes","brown","winter","classic",4,3],
  ["Black Evening Heels","shoes","black","all-season","romantic",2,5]
].map((row,i) => ({
  id:`demo-${i}`,
  name:row[0],
  category:row[1],
  color:row[2],
  season:row[3],
  style:row[4],
  warmth:row[5],
  formality:row[6],
  image:"",
  demo:true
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

function store(key,data) {
  try {
    localStorage.setItem(key,JSON.stringify(data));
    return true;
  } catch {
    notify("Browser storage is full. Please use smaller photos.");
    return false;
  }
}

function notify(message) {
  const element = $("toast");
  element.textContent = message;
  element.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => element.classList.remove("show"),3000);
}

function page(name) {
  if (!$(name)) return;

  document.querySelectorAll(".page").forEach(section => {
    section.hidden = section.id !== name;
  });

  document.querySelectorAll(".nav-link").forEach(link => {
    link.classList.toggle("active",link.dataset.page === name);
  });

  if (name === "wardrobe") drawWardrobe();
  if (name === "saved") drawSaved();

  window.scrollTo({top:0,behavior:"smooth"});
}

function textile(item) {
  const color = colours[item.color] || "#bdb2a8";

  return `
    <div class="garment" style="--garment:${color}">
      <div class="garment-shape ${escapeHTML(item.category)}"></div>
      <span class="garment-label">${escapeHTML(item.category)}</span>
    </div>
  `;
}

function picture(item) {
  if (item.image && item.image.startsWith("data:image/")) {
    return `<img src="${item.image}" alt="${escapeHTML(item.name)}">`;
  }

  return textile(item);
}

function drawWardrobe() {
  const text = $("wardrobeSearch").value.trim().toLowerCase();
  const category = $("categoryFilter").value;
  const season = $("seasonFilter").value;

  const filtered = items.filter(item => {
    const matchesText = `${item.name} ${item.color} ${item.style}`
      .toLowerCase().includes(text);

    const matchesCategory =
      category === "all" || item.category === category;

    const matchesSeason =
      season === "all" ||
      item.season === season ||
      item.season === "all-season";

    return matchesText && matchesCategory && matchesSeason;
  });

  $("itemCount").textContent = items.length;
  $("wardrobeEmpty").hidden = items.length > 0;

  $("wardrobeGrid").innerHTML = filtered.map(item => `
    <article class="wardrobe-card">
      <div class="wardrobe-photo">${picture(item)}</div>
      <div class="wardrobe-info">
        <h3>${escapeHTML(item.name)}</h3>
        <p>${escapeHTML(item.color)} · ${escapeHTML(item.category)} · ${escapeHTML(item.style)}</p>
        <div class="card-actions">
          <button data-edit="${escapeHTML(item.id)}">Edit</button>
          <button data-delete="${escapeHTML(item.id)}">Remove</button>
        </div>
      </div>
    </article>
  `).join("");

  if (items.length && filtered.length === 0) {
    $("wardrobeGrid").innerHTML = `
      <div class="empty-state">
        <h3>No matching clothing</h3>
        <p>Try another search or category.</p>
      </div>
    `;
  }
}

function detectDetails(text) {
  const value = text.toLowerCase().replace(/[_-]/g," ");
  const match = regex => regex.test(value);

  const categoryRules = [
    ["outerwear",/\b(blazer|coat|jacket|trench|puffer|parka|overcoat)\b|西装|外套|大衣|羽绒服|夹克/],
    ["dress",/\b(dress|gown|sundress)\b|连衣裙|长裙连身/],
    ["shoes",/\b(shoe|sneaker|trainer|heel|loafer|boot|sandal|flat|pump)\b|鞋|靴/],
    ["bottom",/\b(trouser|pant|jean|denim|skirt|shorts|legging)\b|裤|半身裙|牛仔/],
    ["top",/\b(shirt|blouse|tee|tshirt|t shirt|sweater|knit|cardigan|hoodie|top|jumper|vest)\b|衬衫|毛衣|上衣|针织|卫衣|背心|短袖/]
  ];

  let category = null;

  for (const [type,regex] of categoryRules) {
    if (match(regex)) {
      category = type;
      break;
    }
  }

  const colorRules = [
    ["black",/\bblack\b|黑/],
    ["white",/\bwhite\b|白/],
    ["cream",/\b(cream|ivory|off white)\b|奶油|米白|象牙/],
    ["beige",/\b(beige|camel|khaki|tan)\b|卡其|驼色|米色/],
    ["brown",/\b(brown|chocolate|coffee)\b|棕|褐|咖啡色/],
    ["grey",/\b(grey|gray|silver)\b|灰|银/],
    ["navy",/\bnavy\b|藏青|深蓝/],
    ["blue",/\bblue\b|蓝/],
    ["pink",/\b(pink|blush|rose)\b|粉/],
    ["red",/\bred\b|红/],
    ["green",/\bgreen\b|绿/],
    ["yellow",/\b(yellow|gold)\b|黄/]
  ];

  let color = null;

  for (const [name,regex] of colorRules) {
    if (match(regex)) {
      color = name;
      break;
    }
  }

  let season = "all-season";

  if (match(/\b(winter|wool|cashmere|puffer|down)\b|冬|羊毛|羊绒|羽绒/)) {
    season = "winter";
  } else if (match(/\b(summer|linen|sundress|shorts)\b|夏|亚麻|短裤/)) {
    season = "summer";
  } else if (match(/\b(autumn|fall|trench)\b|秋|风衣/)) {
    season = "autumn";
  } else if (match(/\bspring\b|春/)) {
    season = "spring";
  }

  let style = "minimal";

  if (match(/\b(blazer|tailored|loafer|shirt|trench|formal)\b|西装|正装|衬衫/)) {
    style = "classic";
  } else if (match(/\b(hoodie|denim|jean|sneaker|street)\b|卫衣|牛仔|运动鞋/)) {
    style = "streetwear";
  } else if (match(/\b(dress|silk|satin|blouse|floral)\b|丝绸|缎面|碎花/)) {
    style = "romantic";
  }

  const warmthByCategory = {
    top:2,
    bottom:3,
    dress:2,
    outerwear:4,
    shoes:2
  };

  let warmth = warmthByCategory[category] || 3;

  if (match(/\b(wool|cashmere|puffer|down|thermal)\b|羊毛|羊绒|羽绒|加绒/)) {
    warmth = 5;
  } else if (match(/\b(linen|silk|cotton tee|shorts)\b|亚麻|真丝|短袖|薄款/)) {
    warmth = 1;
  }

  let formality = 3;

  if (match(/\b(blazer|formal|evening|heels|suit)\b|西装|礼服|高跟鞋/)) {
    formality = 5;
  } else if (match(/\b(shirt|trench|loafer|tailored)\b|衬衫|风衣|乐福鞋/)) {
    formality = 4;
  } else if (match(/\b(tee|hoodie|sneaker|jeans|shorts)\b|短袖|卫衣|运动鞋|牛仔/)) {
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

  const input = $("itemName").value.trim();
  const text = `${input} ${sourceFilename}`;

  if (!text.trim()) {
    $("autoDetectionText").textContent =
      "Enter a name or select a photo to suggest clothing details.";
    return;
  }

  const details = detectDetails(text);

  $("itemCategory").value = details.category || "top";
  $("itemColor").value = details.color || "black";
  $("itemSeason").value = details.season;
  $("itemStyle").value = details.style;
  $("itemWarmth").value = String(details.warmth);
  $("itemFormality").value = String(details.formality);

  if (!details.category || !details.color) {
    $("autoDetectionText").textContent =
      "Some details could not be identified from the name or filename. Please review Advanced Settings before saving.";
    return;
  }

  $("autoDetectionText").textContent =
    `Suggested: ${details.color} ${details.category} · ${details.season} · ${details.style}. You can change these under Advanced Settings.`;
}

function modal(item = null) {
  $("itemForm").reset();
  $("advancedDetails").open = false;
  $("editingItemId").value = item?.id || "";
  $("modalTitle").textContent = item ? "Edit Clothing" : "Add Clothing";

  editing = Boolean(item);
  sourceFilename = "";
  photo = item?.image || "";

  if (item) {
    const fields = {
      Name:item.name,
      Category:item.category,
      Color:item.color,
      Season:item.season,
      Style:item.style,
      Warmth:item.warmth,
      Formality:item.formality
    };

    for (const [field,value] of Object.entries(fields)) {
      $("item" + field).value = value;
    }

    $("autoDetectionText").textContent =
      "Existing clothing details are preserved. Open Advanced Settings to edit them.";
  } else {
    $("autoDetectionText").textContent =
      "Enter a clothing name or select a photo to suggest its details.";
  }

  $("imagePreview").src = photo;
  $("imagePreview").hidden = !photo;
  $("itemModal").hidden = false;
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
  return new Promise((resolve,reject) => {
    if (!["image/jpeg","image/png","image/webp"].includes(file.type)) {
      reject(Error("Please choose a JPG, PNG or WebP photo."));
      return;
    }

    if (file.size > 12000000) {
      reject(Error("Please choose a photo smaller than 12 MB."));
      return;
    }

    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(url);

      const scale = Math.min(1,600/img.width,720/img.height);
      const canvas = document.createElement("canvas");

      canvas.width = Math.max(1,Math.round(img.width*scale));
      canvas.height = Math.max(1,Math.round(img.height*scale));

      canvas.getContext("2d").drawImage(
        img,0,0,canvas.width,canvas.height
      );

      let result = canvas.toDataURL("image/jpeg",.7);

      if (result.length > 350000) {
        const smaller = document.createElement("canvas");
        smaller.width = Math.max(1,Math.round(canvas.width*.65));
        smaller.height = Math.max(1,Math.round(canvas.height*.65));
        smaller.getContext("2d").drawImage(
          canvas,0,0,smaller.width,smaller.height
        );
        result = smaller.toDataURL("image/jpeg",.55);
      }

      if (result.length > 350000) {
        reject(Error("The image is too large after compression."));
      } else {
        resolve(result);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(Error("The image could not be opened."));
    };

    img.src = url;
  });
}

function saveItem(event) {
  event.preventDefault();

  const id = $("editingItemId").value ||
    `item-${Date.now()}-${Math.random().toString(36).slice(2,6)}`;

  const name = $("itemName").value.trim();

  if (!name) {
    notify("Please enter a clothing name.");
    return;
  }

  const item = {
    id,
    name,
    category:$("itemCategory").value,
    color:$("itemColor").value,
    season:$("itemSeason").value,
    style:$("itemStyle").value,
    warmth:Number($("itemWarmth").value),
    formality:Number($("itemFormality").value),
    image:photo,
    demo:false
  };

  const before = items.slice();
  const index = items.findIndex(existing => existing.id === id);

  if (index >= 0) {
    items[index] = item;
  } else {
    items.push(item);
  }

  if (!store(KEY,items)) {
    items = before;
    return;
  }

  closeModal();
  drawWardrobe();
  updateSavedCount();
  notify(index >= 0 ? "Clothing updated." : "Clothing added.");

  page("wardrobe");
}

function removeItem(id) {
  const item = items.find(existing => existing.id === id);

  if (!item || !confirm(`Remove ${item.name}?`)) return;

  const before = items.slice();
  items = items.filter(existing => existing.id !== id);

  if (!store(KEY,items)) {
    items = before;
    return;
  }

  saved = saved.filter(look =>
    look.itemIds.every(itemId =>
      items.some(existing => existing.id === itemId)
    )
  );

  store(SAVED_KEY,saved);
  drawWardrobe();
  drawSaved();
  notify("Clothing removed.");
}

function addDemo() {
  const existing = new Set(items.map(item => item.id));
  const additions = DEMO.filter(item => !existing.has(item.id));

  if (additions.length) {
    const before = items.slice();
    items = [...items,...additions];

    if (!store(KEY,items)) {
      items = before;
      return;
    }
  }

  notify(additions.length ? `${additions.length} demo pieces added.` : "Demo wardrobe is already loaded.");
  page("wardrobe");
}

function harmony(a,b) {
  if (a.color === b.color) return 92;
  if (neutral.has(a.color) && neutral.has(b.color)) return 95;
  if (neutral.has(a.color) || neutral.has(b.color)) return 84;
  if (warm.has(a.color) && warm.has(b.color)) return 79;
  if (cool.has(a.color) && cool.has(b.color)) return 79;
  return 48;
}

function targetWarmth(temp) {
  if (temp <= 4) return 5;
  if (temp <= 12) return 4;
  if (temp <= 19) return 3;
  if (temp <= 26) return 2;
  return 1;
}

function scoreSet(set,preferences) {
  const pairs = [];

  for (let i=0;i<set.length;i++) {
    for (let j=i+1;j<set.length;j++) {
      pairs.push(harmony(set[i],set[j]));
    }
  }

  const colour = pairs.length
    ? pairs.reduce((a,b)=>a+b,0)/pairs.length
    : 75;

  const clothing = set.filter(item => item.category !== "shoes");

  const warmth =
    clothing.reduce((sum,item)=>sum+item.warmth,0)/clothing.length +
    (clothing.some(item => item.category === "outerwear") ? .7 : 0);

  const weather = Math.max(
    0,100-Math.abs(warmth-targetWarmth(preferences.temperature))*24
  );

  const targetFormality = {
    casual:2,
    university:2,
    work:4,
    formal:5,
    evening:4
  }[preferences.occasion];

  const occasion = set.reduce(
    (sum,item) => sum + Math.max(
      0,100-Math.abs(item.formality-targetFormality)*22
    ),0
  )/set.length;

  const style = preferences.style === "any"
    ? 80
    : set.reduce(
        (sum,item) => sum+(item.style === preferences.style ? 100 : 45),
        0
      )/set.length;

  const presets = {
    balanced:[.24,.28,.25,.23],
    comfort:[.12,.54,.23,.11],
    style:[.30,.12,.23,.35],
    explore:[.16,.29,.26,.29]
  };

  const weights = presets[preferences.mode] || presets.balanced;

  const colourWeight = Math.max(
    .05,weights[0]+(preferences.colourWeight-50)/500
  );

  const weightTotal =
    colourWeight+weights[1]+weights[2]+weights[3];

  const novelty = preferences.mode === "explore"
    ? Math.max(0,100-style)*.18
    : 0;

  const total = Math.round(
    Math.min(100,
      (colour*colourWeight +
       weather*weights[1] +
       occasion*weights[2] +
       style*weights[3])/weightTotal + novelty
    )
  );

  return {
    total,
    colour:Math.round(colour),
    weather:Math.round(weather),
    occasion:Math.round(occasion),
    style:Math.round(style)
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
      bases.push([top,bottom]);
    }
  }

  for (const dress of dresses) {
    bases.push([dress]);
  }

  const outerwear = preferences.temperature < 13 && coats.length
    ? coats
    : [null,...coats];

  const footwear = shoes.length ? shoes : [null];
  const options = [];

  for (const base of bases) {
    for (const coat of outerwear) {
      for (const shoe of footwear) {
        const group = [...base,coat,shoe].filter(Boolean);

        options.push({
          id:group.map(item=>item.id).sort().join("|"),
          itemIds:group.map(item=>item.id),
          ...scoreSet(group,preferences)
        });
      }
    }
  }

  options.sort((a,b) =>
    b.total-a.total || a.id.localeCompare(b.id)
  );

  const chosen = [];
  const used = new Set();

  for (const option of options) {
    const newItems = option.itemIds.filter(id=>!used.has(id)).length;

    if (!chosen.length || newItems >= Math.min(2,option.itemIds.length)) {
      chosen.push(option);
      option.itemIds.forEach(id=>used.add(id));
    }

    if (chosen.length === 6) break;
  }

  for (const option of options) {
    if (chosen.length >= 6) break;

    if (!chosen.some(existing=>existing.id === option.id)) {
      chosen.push(option);
    }
  }

  return chosen;
}

function isSaved(id) {
  return saved.some(look=>look.id === id);
}

function outfitHTML(outfit) {
  const clothes = outfit.itemIds
    .map(id=>items.find(item=>item.id === id))
    .filter(Boolean);

  if (!clothes.length) return "";

  const title = clothes.slice(0,2)
    .map(item=>item.name)
    .join(" + ");

  const selected = isSaved(outfit.id);

  return `
    <article class="outfit-card">
      <div class="outfit-board">
        ${clothes.map(item=>`
          <div class="outfit-piece">${picture(item)}</div>
        `).join("")}
      </div>
      <div class="outfit-info">
        <div class="outfit-score">${outfit.total}<small>/100</small></div>
        <h3>${escapeHTML(title)}</h3>
        <p>${clothes.map(item=>escapeHTML(item.name)).join(" · ")}</p>
        <details class="score-details">
          <summary>Why this outfit?</summary>
          <div>Weather suitability: ${outfit.weather}/100</div>
          <div>Occasion suitability: ${outfit.occasion}/100</div>
          <div>Colour harmony: ${outfit.colour}/100</div>
          <div>Style preference: ${outfit.style}/100</div>
          <p>Scores are experimental and do not represent objective fashion judgements.</p>
        </details>
        <div class="outfit-actions">
          <button
            class="${selected ? "is-saved" : ""}"
            data-toggle-save="${escapeHTML(outfit.id)}"
            aria-pressed="${selected}"
          >
            <span class="heart-icon">${selected ? "♥" : "♡"}</span>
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
        <p>Add a dress, or a top and bottom, to receive recommendations.</p>
        <button class="btn dark" data-page="wardrobe">Open Wardrobe</button>
      </div>
    `;
}

function generate() {
  const preferences = {
    temperature:Number($("temperatureInput").value),
    occasion:$("occasionInput").value,
    style:$("styleInput").value,
    mode:$("recommendationMode").value,
    colourWeight:Number($("colourWeight").value)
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

  notify(results.length ? "Your outfits are ready." : "More clothing is needed.");
}

function updateSavedCount() {
  $("savedCount").textContent = saved.length ? `(${saved.length})` : "";
}

function toggleSaved(id) {
  const outfit = results.find(look=>look.id === id) ||
    saved.find(look=>look.id === id);

  if (!outfit) return;

  const before = saved.slice();
  const selected = isSaved(id);

  if (selected) {
    saved = saved.filter(look=>look.id !== id);
  } else {
    saved.push({...outfit});
  }

  if (!store(SAVED_KEY,saved)) {
    saved = before;
    return;
  }

  updateSavedCount();
  renderResults();
  drawSaved();

  notify(selected ? "Look removed from saved." : "Look saved.");
}

function drawSaved() {
  const valid = saved.filter(look =>
    look.itemIds.every(id =>
      items.some(item=>item.id === id)
    )
  );

  if (valid.length !== saved.length) {
    saved = valid;
    store(SAVED_KEY,saved);
  }

  updateSavedCount();
  $("savedEmpty").hidden = valid.length > 0;
  $("savedLooksGrid").innerHTML = valid.map(outfitHTML).join("");
}

document.addEventListener("click",event => {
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
    const item = items.find(existing=>existing.id === edit.dataset.edit);
    if (item) modal(item);
    return;
  }

  const remove = event.target.closest("[data-delete]");

  if (remove) {
    removeItem(remove.dataset.delete);
    return;
  }

  const toggle = event.target.closest("[data-toggle-save]");

  if (toggle) {
    toggleSaved(toggle.dataset.toggleSave);
  }
});

$("itemName").addEventListener("input",applyDetection);

$("itemImage").addEventListener("change",async event => {
  const file = event.target.files[0];
  if (!file) return;

  const request = ++imageRequest;
  sourceFilename = file.name.replace(/\.[^.]+$/,"");

  if (!editing && !$("itemName").value.trim()) {
    const suggestedName = sourceFilename
      .replace(/[_-]+/g," ")
      .replace(/\s+/g," ")
      .trim();

    if (/[a-zA-Z\u4e00-\u9fff]/.test(suggestedName) &&
        !/^(img|image|photo|dsc|screenshot|截屏)\s*\d*$/i.test(suggestedName)) {
      $("itemName").value = suggestedName;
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
  } catch(error) {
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

$("itemForm").addEventListener("submit",saveItem);
$("closeModalBtn").addEventListener("click",closeModal);
$("cancelModalBtn").addEventListener("click",closeModal);

$("itemModal").addEventListener("click",event => {
  if (event.target === $("itemModal")) closeModal();
});

document.addEventListener("keydown",event => {
  if (event.key === "Escape" && !$("itemModal").hidden) {
    closeModal();
  }
});

$("loadDemoBtn").addEventListener("click",addDemo);
$("wardrobeDemoBtn").addEventListener("click",addDemo);

["wardrobeSearch","categoryFilter","seasonFilter"].forEach(id => {
  $(id).addEventListener(
    id === "wardrobeSearch" ? "input" : "change",
    drawWardrobe
  );
});

$("colourWeight").addEventListener("input",event => {
  $("colourWeightValue").textContent = `${event.target.value}%`;
});

$("generateBtn").addEventListener("click",generate);

drawWardrobe();
drawSaved();
page("home");
