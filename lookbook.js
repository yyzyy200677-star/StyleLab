;(() => {
  const shop = document.querySelector("#shop")
  const root = shop.querySelector("#shopResults")

  if (shop.querySelector(".lb-filters")) return

  const photos = `
1680948675918-adcc64835890|dTjDGbDyrno|Ahmed
1769183960275-3aa94572cbee|C37NrPjuswA|Teodora Popa Photographer
1645990428848-4ca9ee130f58|NZrGnx2c-j0|Max Nüstedt
1694031901200-71c6f20db5df|Z8Y_x86MAbU|Aryan Fo
1765114470103-b68286cf9c6d|H9_kFejFR7A|Solace Leather
1765647827443-8124df75eaee|J4SOtSR1mTg|Caroline Hernandez
1778334969434-edbf3e24d278|LN-vGPhVhCs|Theo Laflamme
1788392932976-686a043d0c55|O-TcMh2gHbQ|Jahanzeb Ahsan
1635585341452-303feac08778|Zmi1vT8ej2k|Vojtech Bartonicek
1730569408988-1241a0f483cf|KJyMYGmK7GY|hosein fayton
1761710560511-a50cd7aaf98a|EWGanntwIwk|Lofosyos
1579696443234-c2d5f7d6598f|iQc5i5mxHmc|Xu Duo
1717748017959-851087df428b|YRdJZ8ugkY0|Anna Keibalo
1786052906084-e92a1893154f|lQa8KvoiBaA|César O'neill
1608234808654-2a8875faa7fd|D381E7Lg2J4|Laura Chouette
1584273143981-41c073dfe8f8|dodzmVtjoKs|Nassim Boughazi
1596034420042-b7a1b06bbe8a|NdC8k1j4rfc|Satria Perkasa
1623087952237-bbace3d12930|phn6lgCh8JY|negar nasiri
1768765567567-556b39f04450|zWP8JmnE6yQ|lhon karwan
1587003484867-ba695bd4e4ac|xy-5suo86wA|Brunxs
1693747710746-90fc5941a8fd|jdWQ2LAZITo|Farzin Yarahmadi
1792063474114-f3f8a9328922|y81dSVwPW0E|Masoud Razeghi
  `.trim().split("\n")

  const order = [
    0, 1, 2, 3, 4, 5, 6, 7,
    8, 9, 0, 10, 11, 12, 13, 1,
    14, 2, 0, 15, 16, 17, 18, 3,
    15, 19, 20, 10, 21, 19, 7, 10
  ]

  const css = document.createElement("style")

  css.textContent = `
    #shop .shop-hero,
    #shop .shop-filters,
    #shop .results-heading,
    #shop .sl-board-footer,
    #shop .sl-shopping-title,
    #shop .sl-shopping-intro,
    #shop .sl-piece-number {
      display: none;
    }

    #shop .shop-layout {
      display: block;
      max-width: 1320px;
      margin: auto;
      padding: 28px 4% 70px;
    }

    #shop .lb-filters {
      display: grid;
      grid-template-columns: 1.5fr repeat(3, 1fr);
      gap: 20px;
      align-items: end;
      margin-bottom: 26px;
    }

    #shop .lb-filters h1 {
      font-family: "Playfair Display", Georgia, serif;
      font-size: clamp(27px, 3vw, 42px);
      font-weight: 400;
      letter-spacing: -1.5px;
      line-height: 1.15;
      margin: 0;
      color: #282521;
    }

    #shop .lb-filters h1 i {
      font-weight: 400;
    }

    #shop .lb-filters label {
      font-size: 10px;
      letter-spacing: 1.3px;
      text-transform: uppercase;
      color: #766651;
    }

    #shop .lb-filters select {
      display: block;
      width: 100%;
      background: transparent;
      border: 0;
      border-bottom: 1px solid #b9aa97;
      padding: 8px 0;
      font-family: inherit;
      font-size: 14px;
      font-weight: 500;
      color: #27241f;
      border-radius: 0;
      cursor: pointer;
      transition: border-color .25s ease;
    }

    #shop .lb-filters select:hover {
      border-color: #292722;
    }

    #shop .lb-filters select:focus-visible {
      outline: 2px solid #a58c70;
      outline-offset: 4px;
    }

    #shop #shopResults .shop-look {
      display: grid;
      grid-template-columns: 46% minmax(0, 1fr);
      background: white;
      border: none;
      box-shadow: none;
      border-radius: 0;
      overflow: hidden;
    }

    #shop .sl-canvas {
      grid-column: 1;
      grid-row: 1 / 4;
      position: relative;
      min-height: 500px;
      background: #efece6;
      overflow: hidden;
    }

    #shop .lb-photo {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center;
      display: block;
      animation: lbFade .45s ease;
    }

    @keyframes lbFade {
      from {
        opacity: .25;
      }

      to {
        opacity: 1;
      }
    }

    #shop .lb-credit {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      color: white;
      padding: 55px 22px 19px;
      background: linear-gradient(
        transparent,
        rgba(0, 0, 0, .6)
      );
      font-size: 11px;
      letter-spacing: .4px;
      text-decoration: none;
      z-index: 2;
    }

    #shop .lb-credit:hover {
      text-decoration: underline;
      text-underline-offset: 4px;
    }

    #shop #shopResults .shop-look-heading {
      grid-area: 1 / 2;
      padding: 27px 6% 12px;
      background: white;
    }

    #shop #shopResults .shop-look-heading h3 {
      font-family: "Playfair Display", Georgia, serif;
      font-size: clamp(30px, 3vw, 44px);
      font-weight: 400;
      line-height: 1.15;
      letter-spacing: -1.4px;
      margin: 10px 0;
      color: #292722;
    }

    #shop #shopResults .shop-look-heading .eyebrow {
      font-size: 10px;
      letter-spacing: 1.8px;
      color: #97836c;
      line-height: 1.6;
    }

    #shop #shopResults .look-switch {
      margin-top: 14px;
      margin-bottom: 12px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
    }

    #shop #shopResults .look-switch span {
      font-size: 12px;
      color: #8a7c6c;
    }

    #shop #shopResults .look-switch button {
      background: transparent;
      color: #322d26;
      border: 0;
      border-bottom: 1px solid #ae9b84;
      border-radius: 0;
      padding: 5px 0;
      font-size: 12px;
      cursor: pointer;
    }

    #shop #shopResults .sl-shopping {
      grid-area: 2 / 2;
      padding: 0 6%;
      background: white;
    }

    #shop #shopResults .sl-row {
      display: grid;
      grid-template-columns: 72px 1fr auto;
      align-items: center;
      gap: 15px;
      padding: 13px 0;
      border-top: 1px solid #ebe6df;
      border-bottom: 0;
    }

    #shop #shopResults .sl-thumb {
      width: 72px;
      height: 84px;
      background: #f6f4f0;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      border: none;
      border-radius: 0;
      cursor: pointer;
    }

    #shop #shopResults .sl-thumb img {
      width: 92%;
      height: 92%;
      object-fit: contain;
      mix-blend-mode: multiply;
      transition: transform .3s ease;
    }

    #shop #shopResults .sl-thumb:hover img {
      transform: scale(1.08);
    }

    #shop #shopResults .sl-info {
      min-width: 0;
    }

    #shop #shopResults .sl-info span {
      font-size: 9px;
      color: #9b866d;
      letter-spacing: 1.3px;
      text-transform: uppercase;
    }

    #shop #shopResults .sl-info h4 {
      font-family: "Playfair Display", Georgia, serif;
      font-size: 17px;
      font-weight: 400;
      margin: 4px 0;
      line-height: 1.35;
      color: #292722;
    }

    #shop #shopResults .sl-info p {
      font-size: 12px;
      line-height: 1.5;
      color: #635d56;
      margin: 4px 0;
    }

    #shop #shopResults .sl-actions {
      display: flex;
      grid-column: auto;
      align-items: flex-end;
      flex-direction: column;
      gap: 9px;
    }

    #shop #shopResults .sl-primary {
      padding: 10px 12px;
      font-size: 11px;
      background: #292722;
      color: white;
      border: 0;
      border-radius: 0;
      cursor: pointer;
      transition: background .25s ease;
    }

    #shop #shopResults .sl-primary:hover {
      background: #806b54;
    }

    #shop #shopResults .sl-secondary {
      color: #776650;
      font-size: 11px;
      text-decoration: underline;
      text-underline-offset: 4px;
    }

    #shop #shopResults .sl-secondary:hover {
      color: #25231f;
    }

    #shop #shopResults .sl-budget {
      grid-area: 3 / 2;
      padding: 20px 6%;
      background: #f2eee8;
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
      border: 0;
    }

    #shop #shopResults .sl-budget span {
      font-size: 10px;
      letter-spacing: 1.5px;
      color: #8a765d;
    }

    #shop #shopResults .sl-budget strong {
      font-family: "Playfair Display", Georgia, serif;
      font-weight: 400;
      font-size: 28px;
      letter-spacing: -.5px;
    }

    #shop #shopResults .sl-note {
      grid-column: 1 / -1;
      padding: 16px 0;
      background: #f8f7f4;
      font-size: 11px;
      line-height: 1.7;
      color: #786f64;
    }

    #retailerChoiceDialog {
      max-height: 82vh;
      width: min(530px, 92vw);
      border-radius: 15px;
      overflow-y: auto;
    }

    #retailerChoiceDialog .retailer-dialog-inner {
      padding: 0 24px 20px;
    }

    #retailerChoiceDialog .retailer-dialog-header {
      position: sticky;
      top: 0;
      background: #fcfaf7;
      padding: 14px 0;
      z-index: 3;
    }

    #retailerChoiceDialog .retailer-title {
      font-size: 28px;
      margin: 8px 0 12px;
    }

    #retailerChoiceDialog .retailer-option {
      margin: 8px 0;
      padding: 14px;
      border-radius: 8px;
    }

    #retailerChoiceDialog .retailer-option p {
      margin: 5px 0;
    }

    #retailerChoiceDialog .retailer-option strong {
      font-size: 16px;
    }

    #retailerChoiceDialog .retailer-selection {
      gap: 6px;
      margin: 12px 0;
    }

    #retailerChoiceDialog .retailer-selection span {
      font-size: 11px;
      padding: 6px 10px;
    }

    #retailerChoiceDialog .retailer-close {
      width: 32px;
      height: 32px;
      background: #f1ece5;
      border-radius: 50%;
      color: #2a2723;
      cursor: pointer;
    }

    @media (max-width: 900px) {
      #shop .lb-filters {
        grid-template-columns: repeat(3, 1fr);
        gap: 12px;
      }

      #shop .lb-filters h1 {
        grid-column: 1 / -1;
      }

      #shop #shopResults .shop-look {
        grid-template-columns: 40% minmax(0, 1fr);
      }

      #shop #shopResults .sl-row {
        gap: 8px;
        grid-template-columns: 55px 1fr auto;
      }

      #shop #shopResults .sl-thumb {
        width: 55px;
        height: 70px;
      }
    }

    @media (max-width: 740px) {
      #shop .shop-layout {
        padding: 22px 4% 50px;
      }

      #shop #shopResults .shop-look {
        display: flex;
        flex-direction: column;
      }

      #shop #shopResults .sl-canvas {
        min-height: 0;
        height: min(108vw, 58svh);
      }

      #shop #shopResults .sl-budget {
        order: 3;
      }

      #shop #shopResults .sl-note {
        order: 4;
      }

      #shop .lb-filters select {
        font-size: 12px;
      }

      #shop .lb-filters label {
        min-width: 0;
        letter-spacing: .3px;
        font-size: 10px;
      }

      #shop #shopResults .sl-row {
        grid-template-columns: 64px minmax(0, 1fr);
      }

      #shop #shopResults .sl-actions {
        grid-column: 2;
        align-items: center;
        flex-direction: row;
        flex-wrap: wrap;
      }

      #shop #shopResults .sl-info h4 {
        font-size: 17px;
      }

      #shop #shopResults .shop-look-heading {
        padding: 24px 20px 14px;
      }

      #shop #shopResults .sl-shopping {
        padding: 0 20px;
      }

      #shop #shopResults .sl-budget {
        padding: 20px;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      #shop .lb-photo {
        animation: none;
      }

      #shop #shopResults .sl-thumb img {
        transition: none;
      }
    }
  `

  document.head.append(css)

  const bar = document.createElement("div")

  bar.className = "lb-filters"

  bar.innerHTML = `
    <h1>Shop <i>the Look</i></h1>
  `

  shop.querySelector(".shop-layout").prepend(bar)

  shop.querySelectorAll(".choice-group").forEach((group, index) => {
    const label = document.createElement("label")

    label.textContent = [
      "Occasion",
      "Budget",
      "Style"
    ][index]

    const select = document.createElement("select")

    const inputs = [
      ...group.querySelectorAll("input")
    ]

    inputs.forEach(input => {
      const copy = input.nextElementSibling.cloneNode(true)

      copy.querySelector("small")?.remove()

      select.add(
        new Option(
          copy.textContent.trim(),
          input.value,
          false,
          input.checked
        )
      )
    })

    select.onchange = () => {
      inputs[select.selectedIndex].click()
    }

    label.append(select)

    bar.append(label)
  })

  function render() {
    const canvas = root.querySelector(".sl-canvas")

    if (
      !canvas ||
      canvas.querySelector(".lb-photo") ||
      typeof LOOKS === "undefined"
    ) {
      return
    }

    const all = Object.values(LOOKS).flatMap(
      occasion => Object.values(occasion).flat()
    )

    const heading = root.querySelector("h3")

    if (!heading) return

    const title = heading.textContent.trim()

    const index = all.findIndex(
      look => look.title === title
    )

    const record = photos[order[index]]

    if (!record) return

    const [id, slug, name] = record.split("|")

    const img = new Image()

    img.className = "lb-photo"

    img.alt = title + " — styling inspiration"

    img.decoding = "async"

    const credit = document.createElement("a")

    credit.className = "lb-credit"

    credit.textContent =
      "Style inspiration  /  " +
      name +
      "  ·  Unsplash ↗"

    credit.href =
      "https://unsplash.com/photos/" + slug

    credit.target = "_blank"

    credit.rel = "noopener noreferrer"

    img.onload = () => {
      canvas.replaceChildren(img, credit)
    }

    img.onerror = () => {
      canvas.setAttribute(
        "aria-label",
        "Outfit styling illustrations"
      )
    }

    img.src =
      "https://images.unsplash.com/photo-" +
      id +
      "?w=600&q=80"
  }

  new MutationObserver(render).observe(root, {
    childList: true
  })

  render()
})()
