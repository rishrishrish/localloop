const baseTitle = document.title;
let paging,
  restoreCount = 0;
function stopPaging() {
  paging?.disconnect();
  paging = null;
  document.querySelector(".moreShops")?.remove();
}
function shopPath(i) {
  const s = shopAt(i);
  const slug = s.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return "#/shop/" + (i + 1) + "-" + (slug || "local");
}
function details(i) {
  if (!shopAt(i)) return;
  if (!main.classList.contains("shopPage")) {
    saveViewState();
    history.replaceState({ directory: readViewState() }, "", location.href);
  }
  if (location.hash !== shopPath(i))
    history.pushState({ shop: true }, "", shopPath(i));
  showShop(i);
}
function openShopRoute() {
  const match = location.hash.match(/^#\/shop\/(\d+)-/);
  if (!match || owner || dlg.open) return;
  const i = Number(match[1]) - 1;
  if (shopAt(i) && location.hash === shopPath(i)) return showShop(i);
  history.replaceState(null, "", location.pathname + location.search);
  studioNotice(
    "Shop unavailable",
    "This shop may have been renamed or saved on another device.",
    "Browse shops",
    reset,
  );
}
function backToShops() {
  if (history.state?.shop) history.back();
  else go(0);
}
window.addEventListener("popstate", () => {
  dlg.close();
  if (location.hash.startsWith("#/shop/")) return openShopRoute();
  if (main.classList.contains("shopPage")) {
    const state = history.state?.directory;
    if (state && !owner && state.page === 0) applySavedViewState(state);
    else go(0);
  }
});
function itemPhoto(shop, label) {
  if (!branch(shop)) return photo(shop);
  const name = label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-$/, "");
  return "assets/item-" + name + ".jpg";
}

function showShop(i) {
  dlg.close();
  stopPaging();
  cancelSkeletonTimers();
  const s = shopAt(i),
    items = menuFor(s);
  const canBuy = items.some((x) => x.price > 0);
  const active =
    account &&
    db.threads.some(
      (t) => t.id === i && myChat(t) && ![0, 3, 4].includes(t.state),
    );
  const services = [6, 9].includes(s.cat);
  basket = restoreCart(i);
  document.title = s.name + " · LocalLoop";
  main.className = "shopPage";
  const chat = btn(
    active ? "View current booking" : "Chat with shop",
    "connect(" + i + ")",
    "soft",
    "message-circle",
  );
  main.innerHTML = `<div class="shopTrail between">
    <button class=plain onclick="backToShops()">${backIcon} Back to shops</button>
    <button class="saveShop plain" aria-pressed="${savedList().includes(i)}" onclick="favorite(${i},this)">${icon("heart")}<span>Save shop</span></button></div>
    <section class=shopFront>
      <div class=shopIntro><div class=shopType>${emblem(s.cat)} ${cats[s.cat]} · ${esc(localName(s))}</div>
      <h1 translate=no>${esc(s.name)}</h1>${branch(s) ? "" : "<p>" + esc(s.desc) + "</p>"}
      <div class=shopFacts><strong>${s.open === false ? "Orders paused" : isOpen(s) ? "Open now" : "Closed now"}</strong> · ${dist(s).toFixed(1)} km away${s.rating ? " · ★ " + s.rating : ""}</div><div class=deliveryLine>${services ? "Service area" : "Free delivery within"} ${esc(s.radius)} km ${s.hours ? " · " + esc(s.hours) : ""}</div></div>
      <img class=frontArt alt="" src="${photo(s)}">
    </section>
    <div class=shopLayout><section class=shopMenu><div class=menuHead><h2>${s.format === "profile" ? "About this shop" : s.format === "menu" ? "Menu" : services ? "Services" : s.cat === 8 || s.cat === 5 || s.cat === 2 ? "Menu" : "Products"}</h2>
    ${items.length ? `<label class=menuFind>${icon("search")}<input type=search aria-label="Search this shop" placeholder="Search this shop" oninput="findItem(this.value)"></label>` : ""}</div>
    <p id=noItem hidden>No matches. Try another name or ask the shop in chat.</p><div class="menuItems ${s.format === "text" ? "plainItems" : ""}">
    ${
      items
        .map(
          (
            { label, price },
            j,
          ) => `<div class=product data-name="${esc(label)}">
    ${s.format === "text" ? "" : `<img class=itemPhoto src="${esc(media.get(s.mediaId)?.products?.[j] || itemPhoto(s, label))}" alt="" loading="lazy" decoding="async" width="240" height="190">`}
    <strong translate=no>${esc(branch(s) ? productLabel(label) : label)}</strong>
    <div class=buyLine><span class=itemPrice>${price ? "₹" + Number(price).toLocaleString("en-IN") : ""}</span>
    ${!price ? btn("Ask for price", "askPrice(" + i + "," + j + ")", "soft") : active ? "" : `<div class="quantity row" data-item="${j}" data-price="${esc(price)}"><button aria-label="Remove ${esc(label)}" onclick="quantity(${j},-1)">−</button><output>0</output><button aria-label="Add ${esc(label)}" onclick="quantity(${j},1)"><span>Add</span>+</button></div>`}</div></div>`,
        )
        .join("") || simpleDisplay(s)
    }
    </div>${branch(s) && items.length ? "<small class=priceNote>Demo catalogue · Sample prices</small>" : ""}${extras(s)}</section>
    <aside class=shopInfo>
    ${canBuy && !active ? `<div class=bagPaper><h2>${icon("shopping-basket")} Your selection</h2><div id=bagLines aria-live=polite></div></div>` : ""}
    <div class=storeActions>${canBuy && !active ? `<button class=primary id=review onclick="review(${i})"></button>` : ""}${chat}</div></aside></div>`;
  if ($("#review")) showBasket();
  scrollTo({ top: 0, behavior: "instant" });
}

function findItem(value) {
  const words = value.trim().toLowerCase().split(/\s+/);
  let found = 0;
  document.querySelectorAll(".menuItems .product").forEach((row) => {
    const label = (
      row.dataset.name +
      " " +
      row.querySelector("strong").textContent
    ).toLowerCase();
    row.hidden = !words.every((word) => label.includes(word));
    if (!row.hidden) found++;
  });
  $("#noItem").hidden = !!found;
}
function paintBag(total) {
  const items = menuFor(shopAt(basketShop));
  const lines = basket
    .map((qty, j) =>
      qty
        ? `<div><span>${qty} × ${esc(productLabel(items[j].label))}</span><b>₹${(qty * items[j].price).toLocaleString("en-IN")}</b></div>`
        : "",
    )
    .join("");
  $("#bagLines").innerHTML = lines
    ? lines +
      `<div class=subtotal><strong>Subtotal</strong><b>₹${total.toLocaleString("en-IN")}</b></div>`
    : "<p>Tap Add on an item to see your total here.</p>";
}

function askPrice(i, j) {
  if (!account) return join(0, () => askPrice(i, j));
  connect(i);
  const input = $("#msg"),
    label = menuFor(shopAt(i))[j].label;
  if (input && !input.value) {
    input.value = isHindi
      ? label + " की कीमत क्या है?"
      : "How much is " + label + "?";
    input.focus();
  }
}
