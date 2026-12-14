;(() => {
  const api = "https://stylelab-stock.yyzyy200677.workers.dev"

  const data = `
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
  `

  const shops = {
    H: ["H&M", "www2.hm.com/en_gb/productpage."],
    M: ["M&S", "www.marksandspencer.com/"],
    U: ["UNIQLO", "www.uniqlo.com/uk/en/products/"],
    P: ["NET-A-PORTER", "www.net-a-porter.com/en-gb/shop/product/"],
    N: ["Next", "www.next.co.uk/style/"],
    A: ["ASOS", "www.asos.com/"]
  }

  const catalog = new Map()

  for (const row of data.trim().split("\n")) {
    const [key, ...codes] = row.trim().split(/\s+/)

    catalog.set(
      key,
      codes.map(code => {
        const [tag, path, brand] = code.split(":")
        const [shop, base] = shops[tag[0]]

        const name = brand
          ? brand.replaceAll("_", " ") + " · " + shop
          : shop

        const url =
          "https://" +
          base +
          path +
          (tag[0] === "H" ? ".html" : "")

        return {
          name,
          shop,
          url,
          price: Math.round(Number(tag.slice(1)) * 100)
        }
      })
    )
  }

  function parse(html) {
    const offers = []

    function visit(item) {
      if (!item || typeof item !== "object") return

      if (Array.isArray(item)) {
        item.forEach(visit)
        return
      }

      if (item["@type"] === "Product") {
        for (const offer of [item.offers].flat()) {
          if (!offer) continue

          const specification = offer.priceSpecification || {}

          const gbp =
            (offer.priceCurrency || specification.priceCurrency) === "GBP"

          const amount = Number(
            offer.price ?? specification.price
          )

          const state = String(
            offer.availability
          ).split("/").pop()

          offers.push({
            price: gbp && amount > 0
              ? Math.round(amount * 100)
              : 0,
            state
          })
        }
      }

      visit(item["@graph"])
      visit(item.hasVariant)
      visit(item.mainEntity)
    }

    for (const match of html.matchAll(
      /<script\b[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi
    )) {
      try {
        visit(JSON.parse(match[1]))
      } catch {}
    }

    const available = offers.filter(
      offer => offer.state === "InStock"
    )

    const unavailable =
      offers.length > 0 &&
      offers.every(offer =>
        ["OutOfStock", "SoldOut", "Discontinued"].includes(
          offer.state
        )
      )

    const prices = (
      available.length ? available : offers
    ).map(offer => offer.price).filter(Boolean)

    return {
      state: available.length
        ? "yes"
        : unavailable
          ? "no"
          : "unknown",
      price: prices.length ? Math.min(...prices) : 0
    }
  }

  async function check(product) {
    try {
      const response = await fetch(product.url, {
        redirect: "manual",
        signal: AbortSignal.timeout(7000)
      })

      if ([404, 410].includes(response.status)) {
        return { state: "gone" }
      }

      if (response.ok) {
        return parse(await response.text())
      }
    } catch {}

    return { state: "unknown" }
  }

  if (typeof document === "undefined") {
    addEventListener("fetch", event => {
      const url = new URL(event.request.url)
      const key = url.searchParams.get("item")
      const list = catalog.get(key) || []

      event.respondWith(
        Promise.all(list.map(check)).then(items =>
          Response.json(items, {
            headers: {
              "Access-Control-Allow-Origin":
                "https://yyzyy200677-star.github.io",
              "Cache-Control": "no-store"
            }
          })
        )
      )
    })

    return
  }

  const core = document.createElement("script")

  core.src = "./core.js"
  core.onload = start

  core.onerror = () => {
    alert("StyleLab needs core.js beside script.js")
  }

  document.head.append(core)

  function start() {
    const dialog = createRetailerDialog()
    const root = $("shopResults")

    const cash = amount =>
      amount ? money(amount / 100) : "Price unverified"

    const versions = new Map()

    let locks = {}
    let last = ""
    let chosen = []
    let openKey = ""
    let keys = []

    const style = document.createElement("style")

    style.textContent = `
      #shopResults button.sl-piece,
      #shopResults button.sl-thumb {
        padding: 0;
        border: 0;
        cursor: pointer;
      }

      #shopResults .sl-primary {
        cursor: pointer;
        border: 0;
        border-radius: 2px;
        background: #292722;
        color: #fff;
        transition: background .25s ease;
      }

      #shopResults .sl-primary:hover {
        background: #806b54;
      }

      #shopResults .sl-secondary {
        color: #786851;
      }

      #shopResults .sl-budget {
        flex-wrap: wrap;
      }

      #shopResults .sl-budget strong {
        white-space: normal;
        font-size: 24px;
      }

      #shopResults .sl-piece:first-child img[src$="work-blazer.png"] {
        clip-path: inset(0 0 6%);
      }

      .retailer-dialog {
        background: #fcfaf7;
        color: #292722;
        width: min(560px, 92vw);
        max-height: 86vh;
        overflow-y: auto;
        border: 1px solid #e9e1d6;
        border-radius: 20px;
      }

      .retailer-dialog .retailer-option {
        display: block;
        background: white;
        padding: 21px;
        margin: 12px 0;
        border: 1px solid #e5ded4;
        border-radius: 12px;
      }

      .retailer-dialog .retailer-best {
        border-color: #b9a181;
        background: #faf6f0;
      }

      .retailer-dialog .retailer-title {
        font-family: "Playfair Display", Georgia, serif;
        font-size: 32px;
        font-weight: 400;
        line-height: 1.2;
        margin: 18px 0;
      }

      .retailer-dialog .retailer-option strong {
        font-size: 17px;
        font-weight: 600;
      }

      .retailer-dialog button {
        cursor: pointer;
        border: 0;
      }

      .retailer-option button {
        background: #2b2925;
        color: white;
        padding: 11px 20px;
        margin-right: 14px;
        border-radius: 2px;
        font-size: 13px;
      }

      .retailer-option button:hover {
        background: #806b54;
      }

      .retailer-option a {
        font-size: 13px;
        text-decoration: underline;
        text-underline-offset: 4px;
        color: #675341;
      }

      .retailer-dialog [data-reset-brands] {
        background: transparent;
        color: #786851;
        padding: 10px 0;
        font-size: 13px;
        text-decoration: underline;
        text-underline-offset: 4px;
      }

      .retailer-dialog [role="status"] {
        font-size: 13px;
        color: #81776b;
        line-height: 1.7;
      }

      .retailer-dialog .retailer-description {
        font-size: 13px;
        color: #81776b;
        line-height: 1.6;
      }

      .retailer-dialog .retailer-match {
        font-size: 13px;
        color: #806748;
        line-height: 1.6;
      }

      .retailer-dialog::backdrop {
        background: rgba(35, 30, 25, .35);
        backdrop-filter: blur(5px);
      }

      .sl-stock-yes {
        color: #477752;
      }

      .sl-stock-no {
        color: #a25142;
      }

      @media (max-width: 650px) {
        .retailer-dialog .retailer-title {
          font-size: 26px;
        }

        .retailer-dialog .retailer-option {
          padding: 16px;
        }

        #shopResults .sl-budget strong {
          font-size: 21px;
        }
      }
    `

    document.head.append(style)

    function status(product) {
      const labels = {
        yes: "Some stock reported",
        no: "Sold out",
        gone: "Page unavailable",
        unknown: "Stock unverified"
      }

      return (
        labels[product.state] || labels.unknown
      ) + (product.time ? " · " + product.time : "")
    }

    function usable(product) {
      return (
        product.price > 0 &&
        !["no", "gone"].includes(product.state)
      )
    }

    function best(itemKeys, forced) {
      const limits = {
        under100: [0, 10000],
        "100to250": [10000, 25000],
        "250to500": [25000, 50000],
        over500: [50000, Infinity]
      }

      const [low, high] = limits[shopSelections().budget]

      let combinations = [[]]

      for (const key of itemKeys) {
        const options = (
          forced[key]
            ? [forced[key]]
            : catalog.get(key) || []
        ).filter(usable)

        combinations = combinations.flatMap(
          combination => options.map(
            product => [...combination, product]
          )
        )
      }

      return combinations
        .map(set => {
          const total = set.reduce(
            (sum, item) => sum + item.price,
            0
          )

          const diversity = new Set(
            set.map(item => item.shop)
          ).size

          const confirmed = set.filter(
            item => item.state === "yes"
          ).length

          const score = confirmed * 10 + diversity

          return {
            set,
            total,
            score
          }
        })
        .filter(result =>
          result.total >= low &&
          result.total < high
        )
        .sort((a, b) =>
          b.score - a.score ||
          a.total - b.total
        )[0]
    }

    const oldShoppingLook = shoppingLookHTML

    shoppingLookHTML = function (look) {
      keys = look.products.map(product => product.key)

      const id = keys.join() + shopSelections().budget

      if (last !== id) {
        locks = {}
        last = id
      }

      let match = best(keys, locks)

      if (!match) {
        locks = {}
        match = best(keys, {})
      }

      chosen = match?.set || []

      const box = document.createElement("div")

      box.innerHTML = oldShoppingLook(look)

      const get = selector => box.querySelector(selector)

      $("shopResultType").textContent = match
        ? "Matched by reference prices"
        : "No complete match"

      get(".sl-budget span").textContent =
        "Reference total · four pieces"

      get(".sl-budget strong").textContent = match
        ? cash(match.total)
        : "No match in this range"

      get(".sl-shopping-intro").textContent = match
        ? "Choose a brand to update your outfit within your budget."
        : "Try another look or budget. You can still browse individual products."

      get(".sl-note").textContent =
        "Illustrations show similar styles. UK reference prices exclude delivery. Stock can vary by size. " +
        (
          api
            ? "Stock is requested when you open the brand list."
            : "Online stock checks are currently offline."
        )

      for (const selector of [".sl-piece", ".sl-thumb"]) {
        box.querySelectorAll(selector).forEach((element, index) => {
          const button = document.createElement("button")

          button.type = "button"
          button.className = element.className
          button.dataset.choose = index

          button.setAttribute(
            "aria-label",
            "Choose brand for " + PIECES[keys[index]]
          )

          button.innerHTML = element.innerHTML
          element.replaceWith(button)
        })
      }

      box.querySelectorAll(".sl-row").forEach((row, index) => {
        const product = chosen[index]

        row.querySelector(".sl-info p").textContent = product
          ? product.name +
            " · " +
            cash(product.price) +
            " · " +
            status(product)
          : "Choose a brand to see prices"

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
        `
      })

      return box.innerHTML
    }

    function show(index, busy = false, error = false) {
      const key = keys[index]

      openKey = key

      const selection = shopSelections()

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
              ${escapeHTML(SHOP_STYLES[selection.style].name)}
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
            ${catalog.get(key).map((product, position) => {
              const plan = best(keys, {
                ...locks,
                [key]: product
              })

              const selected = product === chosen[index]

              const sold = ["no", "gone"].includes(
                product.state
              )

              return `
                <div class="retailer-option ${
                  selected ? "retailer-best" : ""
                }">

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
                    ${product.live
                      ? "Checked price"
                      : "Reference only"}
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
              `
            }).join("")}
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
      `

      if (!dialog.open) {
        dialog.showModal()
      }
    }

    async function open(index) {
      const key = keys[index]
      const token = Symbol()

      versions.set(key, token)

      show(index, Boolean(api))

      if (!api) return

      let failed = false

      const list = catalog.get(key)

      try {
        const response = await fetch(
          api + "?item=" + encodeURIComponent(key),
          {
            cache: "no-store",
            signal: AbortSignal.timeout(11000)
          }
        )

        const values = await response.json()

        if (
          !response.ok ||
          !Array.isArray(values) ||
          values.length !== list.length
        ) {
          throw new Error("Invalid stock response")
        }

        if (versions.get(key) !== token) return

        list.forEach((product, position) => {
          const value = values[position]

          product.live =
            Number.isSafeInteger(value.price) &&
            value.price > 0

          if (product.live) {
            product.price = value.price
          }

          product.state = ["yes", "no", "gone"].includes(
            value.state
          )
            ? value.state
            : "unknown"

          product.time = new Date().toLocaleTimeString()
        })
      } catch {
        if (versions.get(key) !== token) return

        failed = true

        list.forEach(product => {
          product.live = false
          product.time = ""

          if (product.state === "yes") {
            product.state = "unknown"
          }
        })
      }

      if (
        versions.get(key) !== token ||
        !keys.includes(key)
      ) {
        return
      }

      generateShop()

      if (dialog.open && openKey === key) {
        show(keys.indexOf(key), false, failed)
      }
    }

    root.addEventListener("click", event => {
      const button = event.target.closest("[data-choose]")

      if (button) {
        open(Number(button.dataset.choose))
      }
    })

    dialog.addEventListener("click", event => {
      const button = event.target.closest("[data-pick]")

      if (button) {
        locks[openKey] =
          catalog.get(openKey)[Number(button.dataset.pick)]
      } else if (
        event.target.closest("[data-reset-brands]")
      ) {
        locks = {}
      } else {
        return
      }

      dialog.close()
      generateShop()
    })

    generateShop()
  }
})()
