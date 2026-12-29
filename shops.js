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
function showShop(i) {
  dlg.close();
  stopPaging();
  cancelSkeletonTimers();
  const s = shopAt(i),
    items = menuFor(s);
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
      <h1>${esc(s.name)}</h1><p>${esc(s.desc)}</p>
      <div class=shopFacts><strong>${s.open===false ? "Orders paused" : isOpen(s) ? "Open now" : "Closed now"}</strong> · ${dist(s).toFixed(1)} km away${s.rating ? " · ★ " + s.rating : ""}</div></div>
      <img class=frontArt alt="" src="${photo(s)}">
    </section>
    <div class=shopLayout><section class=shopMenu><h2>${services ? "Services" : s.cat === 8 || s.cat === 5 || s.cat === 2 ? "Menu" : "Shop selection"}</h2>
    ${branch(s) ? "<small>Sample prices</small>" : ""}
    ${
      items
        .map(
          (
            { label, price },
            j,
          ) => `<div class="product between"><div class=itemText><strong>${esc(label)}</strong><span>₹${esc(price)}</span></div>
    ${active ? "" : `<div class="quantity row" data-price="${esc(price)}"><button aria-label="Remove ${esc(label)}" onclick="quantity(${j},-1)">−</button><output>0</output><button aria-label="Add ${esc(label)}" onclick="quantity(${j},1)">+</button></div>`}</div>`,
        )
        .join("") ||
      "<p>Ask the shop about availability and prices in chat.</p>"
    }
    </section>
    <aside class=shopInfo><h2>Shop details</h2><p>Free delivery within ${s.radius} km.</p>${extras(s)}</aside></div>
    <div class=storeActions>${chat}${items.length && !active ? `<button class=primary id=review onclick="review(${i})"></button>` : ""}</div>`;
  if ($("#review")) showBasket();
  scrollTo({ top: 0, behavior: "instant" });
}
