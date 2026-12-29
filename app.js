const $ = (s) => document.querySelector(s),
  main = $("main"),
  dlg = $("dialog");
const esc = (v) =>
  String(v)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;")
    .replaceAll(">", "&gt;");
const icon = (n) => `<i aria-hidden=true>${glyphs[n]}</i>`;
const btn = (t, a, c = "", ic = "") =>
  `<button class="${c}" onclick="${a}">${ic ? icon(ic) : ""}${t}</button>`;
const art = '<img class="street" alt="" src="assets/market.svg">';
const areas = ["Indiranagar", "Domlur", "Ulsoor", "Koramangala"],
  points = [
    [0, 0],
    [0.4, 1.8],
    [-1.9, -0.3],
    [0.5, 4.3],
  ];
const cats = [
  "All",
  "Groceries",
  "Bakery",
  "Pharmacy",
  "Flowers",
  "Cafés",
  "Home services",
  "Pet care",
  "Food",
  "Beauty",
  "Other",
];
let db = JSON.parse(localStorage.getItem("loopV1")) || {
  area: 0,
  saved: [],
  shops: [
    ["Fresh Basket", "Fresh fruit, vegetables, milk, rice and daily groceries"],
    ["Butter & Crumb", "Sourdough bread, birthday cakes and pastries"],
    ["CarePlus Pharmacy", "Medicines, first aid and wellness essentials"],
    ["Bloom Studio", "Fresh flowers and custom bouquets"],
    ["Bean Street", "Coffee, sandwiches and cold brew"],
    ["Sparkle Home", "Cleaning, laundry pickup and ironing"],
    ["Happy Paws", "Dog and cat food, toys and grooming"],
    ["The Lunch Box", "Home cooked meals and tiffin subscriptions"],
    ["Glow Corner", "Perfume, skincare and cosmetics"],
    ["Green Cart", "Organic produce and pantry staples"],
    ["Daily Bread", "Buns, cookies and fresh bread"],
    ["Quick Fix", "Plumbing, repairs and electrical work"],
  ].map(([name, desc], i) => ({
    name,
    desc,
    cat: [1, 2, 3, 4, 5, 6, 7, 8, 9, 1, 2, 6][i],
    area: i < 9 ? 0 : 3,
    x: [0.4, -0.8, 1.2, -1.5, 0.3, 1.8, -2.1, 0.4, 2.3, 0.5, -0.6, 1][i],
    y: [0, 0, 0, 0.1, 1.6, 0.8, 0.3, 2.2, 0.6, 0, 0.4, 0.5][i],
    radius: i % 2 ? 2.5 : 3,
    rating: [4.9, 4.8, 4.9, 4.7, 4.6, 4.8, 4.5, 4.7, 4.9, 4.6, 4.8, 4.7][i],
    open: i !== 6,
  })),
  threads: [
    {
      id: 1,
      user: "Aanya Rao",
      state: 0,
      msg: [
        [0, "Can you deliver a chocolate cake tomorrow?"],
        [1, "Yes! What size would you like?"],
      ],
    },
    {
      id: 0,
      user: "Dev Shah",
      state: 1,
      msg: [
        [0, "2 kg apples and 1 litre milk to 18 Park Road"],
        [1, "₹320 total, delivery by 5 pm."],
        [2, "Booking confirmed"],
      ],
    },
    {
      id: 3,
      user: "Aanya Rao",
      state: 3,
      msg: [
        [0, "A dozen roses, please."],
        [1, "Delivered to reception."],
        [2, "Completed by both sides"],
      ],
    },
  ],
};
let owner = 0,
  page = 0,
  idx = -1,
  cat = 0,
  q = "",
  sort = 0,
  only = false,
  range = 3,
  saved = false;

// Motion & skeleton loading state
const SKELETON_MS = 120;
const prefersReducedMotion = () =>
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const indicatorMemory = new Map();
let gridLoadTimer = 0,
  gridLoadToken = 0,
  deskLoadTimer = 0,
  deskLoadToken = 0,
  lastViewKey = "",
  lastThreadIdx = -1,
  restoringView = false;

if ("scrollRestoration" in history) history.scrollRestoration = "manual";
const VIEW_STATE_KEY = "llViewState";
let viewSaveTimer = 0;

function readViewState() {
  try {
    return JSON.parse(sessionStorage.getItem(VIEW_STATE_KEY) || "null");
  } catch {
    return null;
  }
}
function saveViewState() {
  try {
    if (restoringView) return;
    const state = {
      owner,
      page,
      idx,
      cat,
      q,
      sort,
      only,
      range,
      saved,
      bookingGroup,
      enquiryGroup,
      filter,
      scrollY: Math.round(window.scrollY || 0),
      catsScrollLeft: Math.round($(".cats")?.scrollLeft || 0),
      chatScrollTop: Math.round($(".log")?.scrollTop || 0),
    };
    sessionStorage.setItem(VIEW_STATE_KEY, JSON.stringify(state));
  } catch { }
}
function scheduleSaveViewState() {
  clearTimeout(viewSaveTimer);
  viewSaveTimer = setTimeout(saveViewState, 100);
}
window.addEventListener("scroll", scheduleSaveViewState, { passive: true });
window.addEventListener("pagehide", saveViewState);
window.addEventListener("beforeunload", saveViewState);

function applySavedViewState(state) {
  if (!state || typeof state !== "object") return false;
  if (Number.isInteger(state.cat) && state.cat >= 0 && state.cat < cats.length)
    cat = state.cat;
  if (typeof state.q === "string") q = state.q;
  if (Number.isInteger(state.sort) && state.sort >= 0 && state.sort <= 2)
    sort = state.sort;
  only = !!state.only;
  if (typeof state.range === "number" && state.range >= 1 && state.range <= 3)
    range = state.range;
  saved = !!state.saved;
  if (typeof state.bookingGroup === "string") bookingGroup = state.bookingGroup;
  if (typeof state.enquiryGroup === "string") enquiryGroup = state.enquiryGroup;
  if (Number.isInteger(state.filter)) filter = state.filter;
  if (account) {
    const maxPage = owner ? 3 : 2;
    if (Number.isInteger(state.page) && state.page >= 0 && state.page <= maxPage)
      page = state.page;
    if (Number.isInteger(state.idx) && state.idx >= -1 && state.idx < db.threads.length)
      idx = state.idx;
  }
  restoringView = true;
  render();
  const rail = $(".cats");
  if (rail && typeof state.catsScrollLeft === "number") {
    rail.scrollLeft = state.catsScrollLeft;
    syncCategoryIndicator(true);
    updateCatScrollUI();
  }
  const logEl = $(".log");
  if (logEl && page === 1 && typeof state.chatScrollTop === "number") {
    logEl.scrollTop = state.chatScrollTop;
  }
  const targetY = Math.max(0, Number(state.scrollY) || 0);
  requestAnimationFrame(() => {
    window.scrollTo({ top: targetY, behavior: "instant" });
    setTimeout(() => {
      window.scrollTo({ top: targetY, behavior: "instant" });
      restoringView = false;
      saveViewState();
    }, 60);
  });
  return true;
}

function cancelSkeletonTimers() {
  clearTimeout(gridLoadTimer);
  gridLoadToken++;
  clearTimeout(deskLoadTimer);
  deskLoadToken++;
}

function syncIndicator(container, activeSelector, cls, key, opts = {}) {
  if (!container) return;
  const {
    fixedWidth = 0,
    alignBottom = false,
    instant = false,
    containerClass = "has-indicator",
  } = opts;
  const active = container.querySelector(activeSelector);
  let bar = container.querySelector(":scope > ." + cls);
  if (!active) {
    if (bar) bar.style.opacity = "0";
    container.classList.remove(containerClass);
    return;
  }
  const cRect = container.getBoundingClientRect();
  const aRect = active.getBoundingClientRect();
  if (!cRect.width || !aRect.width) return;
  const targetWidth = fixedWidth
    ? Math.min(fixedWidth, Math.max(20, aRect.width - 10))
    : aRect.width;
  const targetLeft =
    aRect.left -
    cRect.left +
    container.scrollLeft +
    (fixedWidth ? (aRect.width - targetWidth) / 2 : 0);
  const targetTop = aRect.top - cRect.top + container.scrollTop;
  const targetHeight = aRect.height;
  const target = {
    left: targetLeft,
    top: targetTop,
    width: targetWidth,
    height: targetHeight,
  };
  const apply = (pos) => {
    bar.style.width = pos.width + "px";
    if (!alignBottom) {
      bar.style.height = pos.height + "px";
      bar.style.transform = `translate3d(${pos.left}px, ${pos.top}px, 0)`;
    } else {
      bar.style.transform = `translate3d(${pos.left}px, 0, 0)`;
    }
  };
  const freshlyCreated = !bar;
  if (freshlyCreated) {
    bar = document.createElement("span");
    bar.className = cls;
    bar.setAttribute("aria-hidden", "true");
    container.prepend(bar);
  }
  container.classList.add(containerClass);
  const prev = indicatorMemory.get(key);
  const shouldAnimate =
    !instant && !prefersReducedMotion() && (prev || !freshlyCreated);
  if (freshlyCreated && prev && shouldAnimate) {
    bar.style.transition = "none";
    bar.style.opacity = "1";
    apply(prev);
    bar.getBoundingClientRect();
    bar.style.transition = "";
    requestAnimationFrame(() => {
      if (bar.isConnected) {
        bar.style.opacity = "1";
        apply(target);
      }
    });
  } else {
    if (!shouldAnimate) bar.style.transition = "none";
    bar.style.opacity = "1";
    apply(target);
    if (!shouldAnimate) {
      bar.getBoundingClientRect();
      bar.style.transition = "";
    }
  }
  indicatorMemory.set(key, target);
}

function syncCategoryIndicator(instant = false) {
  syncIndicator($(".cats"), "button.primary", "cat-indicator", "cats", {
    fixedWidth: 28,
    alignBottom: true,
    instant,
    containerClass: "has-cat-indicator",
  });
}
function syncQueueIndicator(instant = false) {
  syncIndicator(
    $(".queueTabs"),
    'button[aria-pressed="true"]',
    "tab-indicator",
    "queue:" + page,
    { instant },
  );
}
function syncRoleIndicator(instant = false) {
  syncIndicator($(".roles"), "button.active", "role-indicator", "roles", {
    instant,
  });
}
function syncAllIndicators() {
  syncCategoryIndicator(true);
  updateCatScrollUI();
  syncNavIndicator(true);
  syncQueueIndicator(true);
  syncRoleIndicator(true);
}
function updateCatScrollUI() {
  const wrap = $(".catsWrap"),
    rail = $(".cats");
  if (!wrap || !rail) return;
  const maxScroll = Math.max(0, rail.scrollWidth - rail.clientWidth);
  const overflowing = maxScroll > 4;
  wrap.classList.toggle("is-overflowing", overflowing);
  wrap.classList.toggle("can-scroll-left", overflowing && rail.scrollLeft > 4);
  wrap.classList.toggle(
    "can-scroll-right",
    overflowing && rail.scrollLeft < maxScroll - 4,
  );
  const thumb = wrap.querySelector(".catsProgressThumb");
  if (thumb && overflowing) {
    const ratio = rail.clientWidth / rail.scrollWidth;
    const widthPct = Math.max(22, Math.min(100, ratio * 100));
    const progress = rail.scrollLeft / maxScroll;
    const travelPct = (100 - widthPct) * progress;
    thumb.style.width = widthPct + "%";
    thumb.style.transform = `translate3d(${(travelPct / widthPct) * 100}%, 0, 0)`;
  }
}
function scrollCats(dir) {
  const rail = $(".cats");
  if (!rail) return;
  const step = Math.max(176, Math.round(rail.clientWidth * 0.72));
  rail.scrollBy({
    left: dir * step,
    behavior: prefersReducedMotion() ? "auto" : "smooth",
  });
}
function pickCategorySheet() {
  const counts = cats.map((_, i) =>
    db.shops.filter(
      (s) =>
        dist(s) <= Math.min(range, s.radius) &&
        (!only || isOpen(s)) &&
        (!saved || savedList().includes(db.shops.indexOf(s))) &&
        (!i || s.cat === i),
    ).length,
  );
  modal(
    "Browse categories",
    `<p class="catSheetLead">Pick a shop or service category nearby.</p>
    <div class="catGrid">${cats
      .map(
        (name, i) =>
          `<button type="button" class="catTile${cat === i ? " active" : ""}" style="--i:${i}" aria-pressed="${cat === i}" onclick="chooseCategoryFromSheet(${i})">
            <span class="catTileIcon">${emblem(i)}</span>
            <strong>${esc(name)}</strong>
            <small>${counts[i]} ${counts[i] === 1 ? "shop" : "shops"}</small>
          </button>`,
      )
      .join("")}</div>`,
  );
  dlg.classList.add("catSheetDialog");
  dlg.addEventListener(
    "close",
    () => dlg.classList.remove("catSheetDialog"),
    { once: true },
  );
}
function chooseCategoryFromSheet(i) {
  cat = i;
  dlg.close();
  const buttons = document.querySelectorAll(".cats button");
  category(buttons[i] || null);
}
window.addEventListener("resize", () => syncAllIndicators(), { passive: true });
document.fonts?.ready.then(() => syncAllIndicators());

function skeletonExploreCard(i) {
  return `<div class="skeleton-card" style="--i:${i}" aria-hidden="true">
    <div class="skel skeleton-photo"></div>
    <div class="skeleton-body">
      <div class="skel skel-chip"></div>
      <div class="skel-row">
        <div class="skel skel-title"></div>
        <div class="skel skel-rating"></div>
      </div>
      <div class="skel skel-line w60"></div>
      <div class="skel skel-line w85"></div>
      <div class="skel-foot">
        <div class="skel skel-status"></div>
        <div class="skel skel-btn"></div>
      </div>
    </div>
  </div>`;
}
function skeletonShopCard(i) {
  return `<div class="skeleton-shop" style="--i:${i}" aria-hidden="true">
    <div class="skel skeleton-shop-img"></div>
    <div class="skeleton-shop-copy">
      <div class="skel skel-line w45"></div>
      <div class="skel skel-title"></div>
      <div class="skel skel-line w85"></div>
      <div class="skel skel-line w60"></div>
    </div>
    <div class="skel skel-chip"></div>
    <div class="skeleton-shop-actions">
      <div class="skel skel-btn"></div>
      <div class="skel skel-btn"></div>
      <div class="skel skel-btn"></div>
    </div>
  </div>`;
}
function skeletonLedgerCard(i) {
  return `<div class="skeleton-ledger" style="--i:${i}" aria-hidden="true">
    <div class="skel-head">
      <div class="skel skel-line w45"></div>
      <div class="skel skel-chip"></div>
    </div>
    <div class="skel skel-title"></div>
    <div class="skel skel-line w85"></div>
    <div class="skel skel-line w60"></div>
    <div class="skel skel-btn"></div>
  </div>`;
}
function skeletonBookingRow(i) {
  return `<div class="skeleton-booking" style="--i:${i}" aria-hidden="true">
    <div class="skeleton-booking-left">
      <div class="skel skeleton-thumb"></div>
      <div style="display:grid;gap:8px;flex:1;min-width:0">
        <div class="skel skel-title" style="height:20px;width:55%"></div>
        <div class="skel skel-line w45"></div>
      </div>
    </div>
    <div class="skel skel-btn" style="width:128px"></div>
  </div>`;
}
function triggerReflowAnim(el, cls) {
  if (!el || prefersReducedMotion()) return;
  el.classList.remove(cls);
  el.getBoundingClientRect();
  el.classList.add(cls);
}
// Hand-drawn market symbols share a 48-unit grid with the window displays.
const motifs = [
  '<path fill="#ffcf61" d="M6 17h36v25H6z"/><path fill="#284aa7" d="M12 25h10v17H12zm14 0h11v10H26z"/><path fill="#f85a31" d="M8 6h32l5 11q-4 8-10 1-5 7-11 0-5 7-11 0-6 7-10-1z"/><path fill="white" d="M17 6l-4 12q6 7 11 0V6z"/>',
  '<path fill="#209263" d="M16 26Q0 19 6 7q12 2 13 15Q12 3 24 3q7 11-3 22"/><rect fill="#efa53b" x="28" y="4" width="10" height="30" rx="5" transform="rotate(21 33 19)"/><path fill="#ef5331" d="M7 19h34l-3 24H10Z"/><path d="M17 24v3a7 7 0 0 0 14 0v-3" stroke="#fff9dc" stroke-width="3"/>',
  '<path fill="#d97a27" d="M3 33Q4 8 24 9q20-1 21 24-1 10-8 1-13-12-26 0-7 9-8-1Z"/><path fill="#ffca58" d="M8 18q15-15 32 0l-7 13-7-3h-5l-6 3z"/><path fill="#ffe49a" d="M15 11q9-5 18 0l-5 17h-8z"/>',
  '<rect x="10" y="11" width="28" height="32" rx="6" fill="#fffdf5"/><rect x="9" y="4" width="30" height="10" rx="3" fill="#2449c6"/><path fill="#fa5936" stroke="none" d="M21 19h6v6h6v6h-6v6h-6v-6h-6v-6h6z"/>',
  '<path fill="#3c996b" d="M24 44Q8 44 6 29q13 0 18 12 4-12 17-13-1 15-17 16z"/><path d="M24 43V17"/><path fill="#ff8b9e" d="M16 10a8 8 0 0 1 16 0 8 8 0 0 1 2 16q-10 13-20 0a8 8 0 0 1 2-16Z"/><circle fill="#ffc64b" cx="24" cy="18" r="6"/>',
  '<path d="M16 13q-4-3 0-9m9 9q-4-3 0-9M34 20q17-2 7 10l-7 2"/><path fill="#fc6338" d="M5 18h31q1 21-15 21T5 18Z"/><ellipse fill="#6b342a" cx="20.5" cy="18" rx="15.5" ry="4"/><path d="M6 41h34"/>',
  '<path fill="#599be3" d="M8 37 26 19Q22 4 37 4l-6 8 5 5 8-6q2 14-13 14L15 43q-8 3-7-6Z"/><circle fill="#fff" cx="14" cy="37" r="2"/>',
  '<path fill="#e6ae71" d="M10 19Q5 45 24 43q18 1 14-24L33 9H15Z"/><path fill="#ab6747" d="M16 6q-14 0-13 17 8 6 13-17zm16 0q14 0 13 17-8 6-13-17z"/><path d="M16 21v2m16-2v2m-12 6h8l-4 4zM18 34q2 4 6 0 4 4 6 0"/>',
  '<path fill="#fff5cb" d="M7 23q3-12 12-11 6-9 13 1 7 0 9 10Z"/><path fill="#168873" d="M3 22h42Q40 41 24 41T3 22Z"/><path d="m28 17 13-14M16 42h16M5 28h38"/>',
  '<path fill="#fa99ad" d="M15 21h18l6 6v15H9V27Z"/><path fill="#ffda79" d="M19 12h10v9H19z"/><rect x="14" y="5" width="20" height="9" rx="3" fill="#f06449"/><circle cx="24" cy="31" r="6" fill="#fff7df"/>',
  '<path fill="#f9bf47" d="M4 14 24 4l20 10v20L24 44 4 34Z"/><path fill="#fff1c6" d="m4 14 20 10 20-10-20-10Z"/><path d="M24 24v20M14 9l20 10v8"/>',
  '<path fill="#ff7048" d="M20 16h18a6 6 0 0 1 6 6v10a6 6 0 0 1-6 6v6l-9-6h-9a6 6 0 0 1-6-6V22a6 6 0 0 1 6-6Z"/><path fill="#fffaf0" d="M10 5h18a7 7 0 0 1 7 7v10a7 7 0 0 1-7 7H17l-9 7v-7a6 6 0 0 1-5-6V12a7 7 0 0 1 7-7Z"/><path stroke-width="3" d="M12 17h.1m7 0h.1m7 0h.1"/>',
];
function emblem(i) {
  return `<svg aria-hidden="true" viewBox="0 0 48 48" width="42" height="42" fill="none" stroke="#172847" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${motifs[i] || motifs[10]}</svg>`;
}

const facades = new Map();
function storefront(s) {
  const key = JSON.stringify([s.cat, s.name, s.sample]);
  if (facades.has(key)) return facades.get(key);
  const variant = s.sample ?? s.name.length;
  const [paint, trim] = [
    ["#efaa83", "#2144b0"],
    ["#b9dfbf", "#10705b"],
    ["#ffd27b", "#bb3626"],
    ["#abcbee", "#233e69"],
    ["#f5bfd2", "#a33250"],
    ["#ead4fd", "#5d4097"],
  ][variant % 6];
  const repeat = (n, draw) =>
    Array.from({ length: n }, (_, i) => draw(i)).join("");
  function display(i) {
    const hue = ["#ffa734", "#f66138", "#ffedbe", "#7bbda0", "#ed91ae"][
      (i + variant) % 5
    ];
    if (s.cat === 1)
      return `${repeat(7, (j) => `<g transform="translate(${j < 4 ? 11 + j * 19 : 20 + (j - 4) * 19} ${j < 4 ? 61 : 46})"><circle r="10" fill="${["#e84f33", "#ffbf49", "#98ba52"][(i + variant) % 3]}"/><path d="M0-8q-2-11 9-10-1 9-9 10" fill="#159875"/></g>`)}<path fill="#ce8848" d="M1 62h78l-4 17H5Z"/><path stroke="#885532" stroke-width="3" d="M6 70h68"/>`;
    if (s.cat === 2)
      return (i + variant) % 2
        ? `<path d="M9 76h62M40 75V60" stroke="#ffeccb" stroke-width="6"/><rect x="13" y="37" width="54" height="26" rx="5" fill="#c67950"/><path d="M13 48V37h54v11q-7 10-14 0-7 10-14 0-6 10-12 0-7 10-14 0" fill="#fff2ce"/>${repeat(3, (j) => `<circle cx="${23 + 17 * j}" cy="34" r="5" fill="#ef5331"/>`)}`
        : repeat(
          4,
          (j) =>
            `<g transform="translate(${18 + 16 * j} 53) rotate(14)"><rect x="-7" y="-25" width="14" height="49" rx="7" fill="#f6ac42"/><path stroke="#fff2ce" stroke-width="3" d="M-5-17l9 5m-9 4 9 5m-9 4 9 5"/></g>`,
        );
    if ([4, 5, 6, 7, 8, 10].includes(s.cat))
      return `<path fill="${hue}" d="M6 70h68v9H6z"/><g transform="translate(12 14) scale(1.35)">${emblem(s.cat)}</g>`;
    return repeat(
      3,
      (j) =>
        `<g transform="translate(${6 + j * 24} ${j === 1 ? 21 : 32})"><rect width="20" height="${j === 1 ? 57 : 46}" rx="5" fill="${j === 1 ? hue : "#fff4d8"}"/><rect y="-5" width="20" height="10" rx="2" fill="${trim}"/><path fill="${j === 1 ? "#fff4d8" : hue}" d="M0 17h20v18H0z"/></g>`,
    );
  }
  const reverse = variant % 2 ? "translate(480) scale(-1 1)" : "";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 230">
  <path fill="${paint}" d="M0 0h480v230H0z"/>
  <rect x="24" y="10" width="432" height="52" rx="4" fill="${trim}"/>
  <text x="218" y="46" text-anchor="middle" fill="#fff6db" font-family="Georgia, serif" font-size="${Math.min(33, 515 / Math.max(1, Array.from(s.name).length))}" font-weight="bold">${esc(s.name)}</text>
  <g transform="${reverse}">
  <path fill="#192c40" d="M36 89h276v126H36zM333 89h105v141H333z"/>
  <path fill="${trim}" d="M342 102h87v128h-87z"/>
  <path fill="#b4d5d7" d="M351 116h69v65h-69z"/>
  <path stroke="white" stroke-width="8" opacity=".4" d="M360 173l43-52m-21 52 33-40"/>
  <circle cx="417" cy="194" r="5" fill="#ffbf40"/>
  ${repeat(
    3,
    (i) => `<g transform="translate(${48 + i * 89} 118)">
  <path stroke="#d5a06b" stroke-width="5" d="M0 81h80"/>
  ${display(i)}
  </g>`,
  )}
  <path d="M21 206h305v11H21z" fill="#fff1cf"/>
  ${repeat(14, (i) => `<path transform="translate(${16 + i * 32} 70)" fill="${i % 2 ? trim : "#fff1cf"}" d="M0 0h32v25a16 16 0 0 1-32 0z"/>`)}
  <path fill="#0d7159" d="M41 187Q-6 153 9 126q20 9 24 35-4-47 27-46 4 31-18 52 24-26 39-15-8 31-40 35"/>
  <path fill="#ef542f" d="M14 182h53l-8 48H22z"/></g></svg>`;
  const uri = "data:image/svg+xml," + encodeURIComponent(svg);
  facades.set(key, uri);
  return uri;
}
const save = () => localStorage.setItem("loopV1", JSON.stringify(db)),
  shopAt = (i) => db.shops[i],
  photo = (s) => media.get(s.mediaId)?.images[0] || storefront(s);
let me = "Aanya Rao";
// Demo branches follow the selected neighbourhood. Member listings keep their own coordinates.
const directory = [
  [
    1,
    "Fresh Basket",
    "Bananas (6):48|Milk (1 L):58|Tomatoes (500 g):28|Rice (1 kg):85|Apples (1 kg):180|Potatoes (1 kg):40|Onions (1 kg):45|Curd (500 g):45",
  ],
  [
    2,
    "Butter & Crumb",
    "Country sourdough:210|Chocolate cake:620|Croissant:95|Chocolate cake (1 kg):1150|Eggless chocolate cake (500 g):690|Pineapple cake (500 g):550",
  ],
  [
    3,
    "CarePlus Pharmacy",
    "First aid kit:290|Bandages:50|Hand wash:99|Digital thermometer:250|Sterile gauze:55|Medical tape:65",
  ],
  [
    4,
    "Bloom Studio",
    "Rose bouquet:450|Jasmine string:60|Sunflowers:320|Mixed bouquet:650|Gerberas (5):250|Rose bunch (6):280",
  ],
  [
    5,
    "Bean Street",
    "Cold brew:150|Cappuccino:120|Pesto sandwich:195|Iced latte:165|Espresso:90|Americano:110|Grilled cheese sandwich:170",
  ],
  [
    6,
    "Sparkle Home",
    "Ironing (10 pieces):150|Laundry pickup:180|Bathroom cleaning:499|Sofa cleaning (3 seats):899|Kitchen cleaning:799|Steam ironing (5 pieces):120",
  ],
  [
    7,
    "Happy Paws",
    "Grooming:600|Cat treats:120|Dog food (1 kg):350|Dog shampoo:240|Cat food (1 kg):420|Nail trim:150",
  ],
  [
    8,
    "The Lunch Box",
    "Veg thali:125|Lemon rice:85|Weekly tiffin:750|Curd rice:85|Dal khichdi:110|Chapati (4):60",
  ],
  [
    9,
    "Glow Corner",
    "Face wash:199|Rose mist:185|Lip balm:90|Body lotion:260|Lip tint:210|Cleanser:230",
  ],
  [
    1,
    "Green Cart",
    "Avocados (2):180|Spinach bunch:35|Organic eggs (6):90|Baby spinach:60|Cherry tomatoes (250 g):85|Cucumber (500 g):45",
  ],
  [
    2,
    "Daily Bread",
    "Milk buns (4):60|Cookies (6):125|Brown loaf:70|Pav (6):55|White sandwich loaf:65|Garlic bread:95",
  ],
  [
    6,
    "Quick Fix",
    "Plumber visit:250|Electrical check:300|Tap repair:350|Electrician visit:280|Fan installation:450|Drain inspection:300",
  ],
  [
    10,
    "Paper Boat Press",
    "Colour print:12|Sketchbook:180|Binding:80|B&W print (A4):3|Lamination (A4):40|Spiral binding:100",
  ],
  [
    8,
    "Dose House",
    "Masala dosa:80|Idli vada:75|Rava dosa:95|Mysore masala dosa:110|Plain dosa:60|Ghee masala dosa:120|Onion rava dosa:115|Set dosa (3):95|Podi dosa:100|Onion uttapam:100|Filter coffee:40",
  ],
  [
    9,
    "Kajal & Co",
    "Kajal:160|Sunscreen:380|Nail polish:130|Liquid eyeliner:220|Lipstick:290|Mascara:320",
  ],
  [
    7,
    "Biscuit Club",
    "Puppy biscuits:145|Cat litter:380|Chew toy:199|Dog biscuits:160|Cat treats:140|Rope toy:190",
  ],
  [
    5,
    "South Parade",
    "Filter coffee:55|Chai:35|Bun maska:60|Masala chai:45|Khara bun:35|Bun jam:65",
  ],
  [
    4,
    "Stem & Soil",
    "Money plant:210|Terracotta pot:120|Marigold garland:85|Snake plant:350|Potting mix (1 kg):90|Tulsi plant:140",
  ],
  [
    3,
    "Well Street",
    "Thermometer:250|Gauze roll:40|Cotton pads:80|First aid scissors:95|Micropore tape:75|Disposable masks (10):60",
  ],
  [
    10,
    "Spoke Works",
    "Cycle tune-up:350|Puncture repair:80|Chain oil:140|Brake adjustment:160|Gear tuning:220|Tube replacement labour:100",
  ],
  [
    1,
    "Morning Mill",
    "Ragi flour (1 kg):95|Dosa batter:75|Groundnut oil (1 L):240|Idli batter (1 kg):85|Whole wheat atta (1 kg):60|Rice flour (1 kg):70",
  ],
  [
    2,
    "Oven Stories",
    "Banana loaf:240|Brownie:85|Cinnamon rolls (2):180|Walnut brownie:125|Chocolate chip cookie:80|Blueberry muffin:115",
  ],
  [
    6,
    "The Stitch Room",
    "Trouser hem:120|Zip replacement:160|Sleeve alteration:180|Blouse alteration:300|Waist adjustment:220|Kurta shortening:180",
  ],
  [
    8,
    "Biryani Lane",
    "Paneer biryani:190|Chicken biryani:230|Raita:40|Chicken dum biryani:260|Egg biryani:170|Veg biryani:165|Chicken kebab:210",
  ],
  [
    5,
    "Mango Season",
    "Mango lassi:95|Fresh lime soda:55|Watermelon juice:75|Sweet lime juice:90|Banana shake:105|Salted lassi:75",
  ],
  [
    7,
    "Walkies",
    "Dog walk (30 min):180|Pet sitting (1 hr):300|Paw balm:160|Dog walk (60 min):320|Cat visit (30 min):220|Pet sitting (2 hours):550",
  ],
  [
    9,
    "Coconut Grove",
    "Hair oil:220|Neem soap:85|Aloe gel:140|Coconut soap:95|Body butter:310|Coconut oil (200 ml):180",
  ],
  [
    4,
    "Petal Post",
    "Lilies:550|Table arrangement:650|Orchids:490|Rose box:750|Bud vase:320|Mixed centrepiece:850",
  ],
  [
    3,
    "Health Shelf",
    "Hot water bag:220|Digital scale:790|Ice pack:125|Heating pad:690|Water bottle (1 L):220|Measuring tape:65",
  ],
  [
    10,
    "Little Library",
    "Picture book:199|Puzzle:280|Notebook:70|Board book:240|Colouring book:110|Story collection:299",
  ],
].map(([cat, name, line]) => ({
  cat,
  name,
  items: line.split("|").map((pair) => {
    const [label, price] = pair.split(":");
    return { label, price: Number(price) };
  }),
}));
if (!db.marketVersion) {
  directory.forEach(({ cat, name, items }, i) => {
    if (i < 12) {
      const s = db.shops[i];
      if (s?.name === name && s.cat === cat && !s.member && !s.address)
        s.sample = i;
    } else
      db.shops.push({
        sample: i,
        cat,
        name,
        desc: items.map((v) => v.label).join(", "),
        x: 0.97 + (i - 12) * 0.107,
        y: 0.16,
        area: 0,
        radius: 3,
        rating: 4.5 + (i % 5) / 10,
        open: i !== 20,
      });
  });
  db.marketVersion = 1;
  save();
}
const branch = (s) =>
  !s.member &&
  !s.address &&
  directory[s.sample]?.name === s.name &&
  directory[s.sample].cat === s.cat;
const menuFor = (s) => (branch(s) ? directory[s.sample].items : s.items || []);
const localName = (s) => (branch(s) ? locationLabel() : areas[s.area]);
const dist = (s) =>
  branch(s)
    ? Math.hypot(s.x, s.y)
    : km(coords(s), home()?.pin || centers[db.area]);

let basket = [];
function quantity(j, delta) {
  basket[j] = Math.min(99, Math.max(0, basket[j] + delta));
  persistCart();showBasket();
}
function showBasket() {
  const rows = document.querySelectorAll(".quantity");
  let total = 0,
    count = 0;
  rows.forEach((row, j) => {
    row.querySelector("output").textContent = basket[j];
    row.firstElementChild.disabled = !basket[j];
    row.lastElementChild.disabled = basket[j] >= 99;
    total += Number(row.dataset.price) * basket[j];
    count += basket[j];
  });
  const action = $("#review");
  action.disabled = !count;
  action.textContent = count
    ? "Review order · ₹" + total.toLocaleString("en-IN")
    : "Select items to order";
}
function review(i) {
  if (!account) {
 const selected=[...basket];
 return join(0,()=>{basketShop=i; basket=selected;delete db.carts?.[i];persistCart();review(i)});
}
const total=menuFor(shopAt(i)).reduce((sum,item,j)=>sum+Number(item.price)*basket[j],0);
  const lines = menuFor(shopAt(i))
    .map(({ label }, j) => (basket[j] ? basket[j] + " × " + label : ""))
    .filter(Boolean);
  if (!lines.length) return;
  connect(i);
  if (db.threads[idx].state || paused(db.threads[idx])) return;
  orderForm(true);
  const amount=dlg.querySelector("[name=amount]");
amount.form.dataset.cart="yes";
if(Number.isFinite(total))amount.value=total.toFixed(2);
$("#detail").oninput=()=>amount.value="";
$("#detail").value = lines.join("\n");
}
function details(i) {
  const s = shopAt(i),
    items = menuFor(s);
  const active =
    account &&
    db.threads.some(
      (t) => t.id === i && myChat(t) && ![0, 3, 4].includes(t.state),
    );
  basket = restoreCart(i);
  modal(
    esc(s.name),
    `<img class=photo alt="" src="${photo(s)}">${extras(s)}
    <div>${cats[s.cat]} · ${localName(s)} · ${dist(s).toFixed(1)} km away</div>
    <div>${esc(s.desc)}</div><small>Free delivery within ${s.radius} km. ${isOpen(s) ? "Open now." : "Closed now. Leave a message for later."}</small>` +
    (items.length
      ? `<div><strong>Shop selection</strong><small>${branch(s) ? " · Sample prices" : ""}</small>
    ${items
        .map(
          (
            { label, price },
            j,
          ) => `<div class="product between"><span>${esc(label)}<br><strong>₹${price}</strong></span>
    ${active ? "" : `<div class="quantity row" data-price="${price}"><button aria-label="Remove ${esc(label)}" onclick="quantity(${j},-1)">−</button><output>0</output><button aria-label="Add ${esc(label)}" onclick="quantity(${j},1)">+</button></div>`}</div>`,
        )
        .join("")}</div>`
      : "") +
    (items.length && !active
      ? `<button class=primary id=review onclick="review(${i})"></button>`
      : "") +
    btn(
      active ? "View current booking" : "Chat with shop",
      "connect(" + i + ")",
      items.length && !active ? "soft" : "primary",
      "message-circle",
    ),
  );
  if ($("#review")) showBasket();
  dlg.scrollTop = 0;
}
const status = (t) => activeIssue(t) ? "Open issue" :
  [
    "Enquiry",
    "Order confirmed",
    "Awaiting confirmation",
    "Completed",
    "Cancelled",
    "Order requested",
  ][t.state];
const options = (arr, n) =>
  arr
    .map(
      (a, i) =>
        `<option value="${i}" ${i == n ? "selected" : ""}>${a}</option>`,
    )
    .join("");
function go(p) {
  bookingGroup = enquiryGroup = "All";
  filter = -1;
  page = p;
  idx = -1;
  dlg.close();
  render();
  scrollTo({top:0,behavior:"instant"});
}
let logoBlinked = false;
const shopMark = `<svg class="shopMarkSvg" aria-hidden="true" viewBox="0 0 54 50" width="48" height="45">
<path fill="#1c3ea9" d="M6 17h42v28H6z"/>
<rect fill="#ffdf8c" x="10" y="23" width="18" height="15" rx="2"/>
<rect fill="#ffdf8c" x="32" y="23" width="11" height="22" rx="1"/>
<circle fill="#182a50" cx="39.5" cy="34.5" r="1.4"/>
<path fill="#ff5930" d="M8 4h38l6 11a5 5 0 0 1-10 0 5 5 0 0 1-10 0 5 5 0 0 1-10 0 5 5 0 0 1-10 0 5 5 0 0 1-10 0z"/>
<path fill="#fff0cd" d="M16 4h8l-2 11a5 5 0 0 1-10 0zm14 0h8l4 11a5 5 0 0 1-10 0z"/>
<g class="markEye">
  <g class="eyeOpen">
    <path fill="#fffdf7" stroke="#182a50" stroke-width="1.6" stroke-linejoin="round" d="M12 30.5Q19 24.4 26 30.5Q19 36.6 12 30.5Z"/>
    <circle fill="#182a50" cx="19" cy="30.5" r="2.7"/>
    <circle fill="#fffdf7" cx="20" cy="29.4" r="0.95"/>
  </g>
  <path class="eyeLid" d="M13.2 30.6Q19 35.8 24.8 30.6" fill="none" stroke="#182a50" stroke-width="2.3" stroke-linecap="round"/>
</g></svg>`;
function navigation() {
  const tabs = owner
    ? [
      { label: "Dashboard", i: 0, ic: "compass" },
      { label: "Listings", i: 3, ic: "store" },
      { label: "Enquiries", i: 1, ic: "message-circle" },
      { label: "Bookings", i: 2, ic: "calendar-check" },
    ]
    : [
      { label: "Explore", i: 0, ic: "compass" },
      { label: "Chats", i: 1, ic: "message-circle" },
      { label: "Bookings", i: 2, ic: "calendar-check" },
    ];
  const brand = btn(
    shopMark + "<span>Local<em>Loop</em></span>",
    "go(0)",
    "logo" + (logoBlinked ? " eye-settled" : ""),
  );
  const place = owner
    ? `<span class="workspaceBadge">${icon("store")}<span>Business</span></span>`
    : btn(
      "<span>" + esc(locationLabel()) + "</span>" + icon("chevron-down"),
      "locationBox()",
      "loc",
      "map-pin",
    );
  if (account) {
    const dock = `<div class="navDock" role="group" aria-label="Main navigation">${tabs
      .map(t => `<button data-page="${t.i}" onclick="go(${t.i})">${icon(t.ic)}${t.label}</button>`)
      .join("")}</div>`;
    const modeBtn = btn(
      owner ? "Customer" : "Business",
      "switchMode()",
      "mode",
      owner ? "user" : "store",
    );
    const avatarBtn = btn(esc(me[0].toUpperCase()), "profile()", "avatar");
    return `<nav class="siteNav ${owner ? "ownerNav " : ""}memberNav"><div class="navLead">${brand}${place}</div><div class="navBar">${dock}${modeBtn}</div><div class="navUser">${avatarBtn}</div></nav>`;
  }
  return `<nav class="siteNav guestNav"><div class="navLead">${brand}${place}</div><div class="navGuest">${btn("List your shop", "join(1)", "merchant", "store")}${btn("Log in", "join(0,null,'login')", "login")}${btn("Sign up", "join(0)", "signup primary")}</div></nav>`;
}
function syncNavIndicator(instant = false) {
  const nav = $("header nav");
  if (!nav) return;
  const dock = nav.querySelector(".navDock");
  syncIndicator(dock, "button.active", "nav-indicator", "nav", {
    instant,
    containerClass: "has-nav-indicator",
  });
  nav.classList.toggle(
    "has-nav-indicator",
    !!dock?.classList.contains("has-nav-indicator"),
  );
}
function render() {
  cancelSkeletonTimers();
  if (!account) {
    page = owner = 0;
    idx = -1;
  }
  const viewKey = `${owner}:${page}`;
  const viewChanged = viewKey !== lastViewKey;
  lastViewKey = viewKey;
  // Keep the dock mounted so an interrupted slide continues from its current position.
  const header = $("header");
  const identity = JSON.stringify([account?.id, owner, me, locationLabel()]);
  if (header.dataset.identity !== identity) {
    header.innerHTML = navigation();
    header.dataset.identity = identity;
  }
  header.querySelectorAll(".navDock button").forEach(button => {
    const selected = Number(button.dataset.page) === page;
    button.classList.toggle("active", selected);
    button.setAttribute("aria-current", selected ? "page" : "false");
  });
  if (!logoBlinked) {
    setTimeout(() => {
      logoBlinked = true;
    }, 3000);
  }
  syncNavIndicator(!header.querySelector(".nav-indicator"));
  main.className =
    page === 1
      ? "messages"
      : page === 2
        ? "orders"
        : owner
          ? "business"
          : "explore";
  main.classList.toggle("merchantDesk", !!owner);
  if (viewChanged) triggerReflowAnim(main, "view-enter");
  renderFooter();
  if (page === 1) return inbox();
  if (page === 2) return bookings(false);
  if (owner) return listings(false);
  main.innerHTML = `<section class="hero ${account ? "customerHome" : ""}">${art}<div class=intro>${account ? customerGreeting() : "<h1>Just around<br>the corner.</h1><p>Free delivery from local shops in your locality.</p>"}<form class=search onsubmit="event.preventDefault();results();document.querySelector('.tools').scrollIntoView({behavior:'smooth',block:'start'})">${icon("search")}<input aria-label="Search" type=search placeholder="Search shops or items" value="${esc(q)}" oninput="q=this.value;results()"><button class=primary>Search</button></form></div></section>
<div class="catsWrap">
  <div class="catsRailOuter">
    <div class="cats">${cats.map((a, i) => btn(emblem(i) + a, "cat=" + i + ";category(this)", cat === i ? "primary" : "")).join("")}</div>
  </div>
  <div class="catsMetaBar">
    <div class="catsProgress" aria-hidden="true"><span class="catsProgressThumb"></span></div>
    <div class="catsMetaActions">
      <button type="button" class="catsNavBtn prev" aria-label="Scroll categories left" onclick="scrollCats(-1)">${backIcon}</button>
      <button type="button" class="catsNavBtn next" aria-label="Scroll categories right" onclick="scrollCats(1)">${nextIcon}</button>
      <button type="button" class="catsAllBtn" onclick="pickCategorySheet()">${icon("layout-grid")}<span>All ${cats.length}</span></button>
    </div>
  </div>
</div>
<button id=cartLink class=soft onclick="cartList()" hidden></button><div class=tools><h2 id=heading></h2><div class=row>${btn("Filters" + (only || range < 3 || saved ? " •" : ""), "filterBox()", "", "sliders-horizontal")}<select aria-label="Sort results" onchange="sort=+this.value;results()">${options(["Nearest first", "Top rated", "Name A–Z"], sort)}</select></div></div><div class=grid aria-live=polite></div><span id="gridStatus" class="sr-only" aria-live="polite"></span>`;
  $(".cats")?.addEventListener(
    "scroll",
    () => {
      updateCatScrollUI();
      scheduleSaveViewState();
    },
    { passive: true },
  );
  renderCartLink();category(null, true);
  updateCatScrollUI();
  requestAnimationFrame(updateCatScrollUI);
}
function category(clickedBtn = null, initial = false) {
  document.querySelectorAll(".cats button").forEach((b, i) => {
    b.className = cat === i ? "primary" : "";
    b.setAttribute("aria-pressed", String(cat === i));
  });
  const rail = $(".cats");
  const active =
    clickedBtn || document.querySelector(".cats button.primary");
  if (rail && active && !initial && rail.scrollWidth > rail.clientWidth + 1) {
    const rRect = rail.getBoundingClientRect();
    const aRect = active.getBoundingClientRect();
    const pad = 12;
    if (aRect.left < rRect.left + pad || aRect.right > rRect.right - pad) {
      active.scrollIntoView({
        behavior: prefersReducedMotion() ? "auto" : "smooth",
        inline: "center",
        block: "nearest",
      });
    }
  }
  syncCategoryIndicator(initial);
  results({ immediate: true });
  saveViewState();
}
function reset() {
  q = "";
  cat = sort = 0;
  only = saved = false;
  range = 3;
  go(0);
}
function computeResultsList() {
  return db.shops
    .map((s, i) => ({ ...s, i, d: dist(s) }))
    .filter(
      (s) =>
        s.d <= Math.min(range, s.radius) &&
        (!only || isOpen(s)) &&
        (!saved || savedList().includes(s.i)) &&
        (!cat || cat === s.cat) &&
        q
          .toLowerCase()
          .trim()
          .split(/\s+/)
          .every((w) =>
            (
              s.name +
              " " +
              s.desc +
              " " +
              cats[s.cat] +
              " " +
              menuFor(s)
                .map((v) => v.label)
                .join(" ")
            )
              .toLowerCase()
              .includes(w),
          ),
    )
    .sort((a, b) =>
      sort === 1
        ? b.rating - a.rating
        : sort === 2
          ? a.name.localeCompare(b.name)
          : a.d - b.d,
    );
}
function paintResults(list) {
  const grid = $(".grid");
  if (!grid) return;
  grid.setAttribute("aria-busy", "false");
  const statusEl = $("#gridStatus");
  if (statusEl)
    statusEl.textContent = list.length
      ? `${list.length} shops loaded`
      : "No matching shops found";
  grid.innerHTML =
    list
      .map(
        (s, idxCard) =>
          `<section class="card enter" data-shop="${s.i}" style="--i:${idxCard};--paper:${["#ffefc2", "#dff2e1", "#ffe4d9", "#e4ebff", "#fce1ec"][s.cat % 5]}" onclick="details(${s.i})"><img class=photo src="${photo(s)}" alt=""><button aria-label="Save listing" aria-pressed="${savedList().includes(s.i)}" class="heart ${savedList().includes(s.i) ? "liked" : ""}" onclick="event.stopPropagation();favorite(${s.i},this)">${icon("heart")}</button><div class=body><span class="free row">${emblem(s.cat)} ${cats[s.cat]}</span><div class=between><h3>${btn(esc(s.name), "event.stopPropagation();details(" + s.i + ")", "title")}</h3><span class=rating>${s.rating ? "<b>★</b> " + s.rating : "New"}</span></div><p>${s.d.toFixed(1)} km away &nbsp;·&nbsp; Free delivery</p>${menuFor(s).length
            ? `<div class=preview>${esc(
              menuFor(s)
                .map((v) => v.label.split(" (")[0])
                .join(" · "),
            )}</div>`
            : ""
          }<div class="between foot"><span class="${isOpen(s) ? "green" : "muted"}">${isOpen(s) ? "Open now" : "Closed"}</span>${btn("Chat", "event.stopPropagation();connect(" + s.i + ")", "soft", "message-circle")}</div></div></section>`,
      )
      .join("") ||
    "<div class=empty>No matches in this delivery area. " +
    btn("Clear filters", "reset()") +
    btn("Change location", "locationBox()") +
    "</div>";
}
function results(opts = {}) {
  const heading = $("#heading"),
    grid = $(".grid");
  if (!heading || !grid) return;
  const nextHeading = saved
    ? "Saved nearby"
    : q
      ? "Search results"
      : cat
        ? cats[cat] + " nearby"
        : "Shops & services nearby";
  if (heading.textContent !== nextHeading) {
    heading.textContent = nextHeading;
    triggerReflowAnim(heading, "heading-swap");
  }
  const list = computeResultsList();
  clearTimeout(gridLoadTimer);
  const token = ++gridLoadToken;
  if (opts.immediate) return paintResults(list);
  const count = Math.max(3, Math.min(6, list.length || 3));
  grid.setAttribute("aria-busy", "true");
  const statusEl = $("#gridStatus");
  if (statusEl) statusEl.textContent = "Loading shops…";
  grid.innerHTML = Array.from({ length: count }, (_, i) =>
    skeletonExploreCard(i),
  ).join("");
  gridLoadTimer = setTimeout(() => {
    if (token !== gridLoadToken || !grid.isConnected) return;
    paintResults(list);
  }, SKELETON_MS);
}
function favorite(i, button) {
  const wasSaved = savedList().includes(i);
  const list = wasSaved
    ? savedList().filter((v) => v !== i)
    : [...savedList(), i];
  if (customer()) customer().saved = list;
  else db.saved = list;
  save();
  const isNowSaved = !wasSaved;
  if (button) {
    button.classList.toggle("liked", isNowSaved);
    button.setAttribute("aria-pressed", String(isNowSaved));
    triggerReflowAnim(button, "pop");
    if (saved && !isNowSaved) {
      const card = button.closest(".card");
      if (card) {
        card.classList.add("leaving");
        setTimeout(() => {
          card.remove();
          if (!$(".grid .card")) paintResults(computeResultsList());
        }, 250);
      }
    }
  } else {
    results({ immediate: true });
  }
}
function studioNotice(title, copy, action, accept) {
  const sheet = document.createElement("dialog");
  sheet.className = "notice";
  sheet.setAttribute("aria-labelledby", "noticeTitle");
  sheet.innerHTML = `<div class="noticeMark">${shopMark}<span>Local<em>Loop</em></span></div><h2 id=noticeTitle>${esc(title)}</h2><p>${esc(copy)}</p>
    <div class=row><button autofocus class=primary>${accept ? "Keep editing" : "Got it"}</button>${accept ? `<button class=plain>${esc(action)}</button>` : ""}</div>`;
  document.body.append(sheet);
  sheet.onclose = () => sheet.remove();
  sheet.querySelector("button").onclick = () => sheet.close();
  if (accept)
    sheet.querySelector(".plain").onclick = () => {
      sheet.close();
      accept();
    };
  sheet.showModal();
}
function fieldHint(el) {
  const state = el.validity;
  if (state.customError) return el.validationMessage;
  const val = (el.value || "").trim();
  if (el.name === "phone") {
    if (!val) return "Enter your 10-digit Indian mobile number.";
    if (/\D/.test(val))
      return "Enter digits only for your mobile number (no spaces, dashes, or +91).";
    if (val.length !== 10)
      return `Enter all 10 digits of your mobile number (${val.length} entered).`;
    if (!/^[6-9]/.test(val))
      return "Indian mobile numbers must start with 6, 7, 8, or 9.";
    return "Enter a valid 10-digit Indian mobile number starting with 6–9.";
  }
  if (el.name === "code") {
    if (!val) return "Enter the 6-digit verification code.";
    if (/\D/.test(val))
      return "Enter digits only for the verification code.";
    if (val.length !== 6)
      return `Enter all 6 digits of the verification code (${val.length} entered).`;
    return "Enter the 6-digit verification code shown for your number.";
  }
  if (el.name === "post") {
    if (!val) return "Enter your 6-digit postal PIN code.";
    if (/\D/.test(val))
      return "Enter digits only for the postal PIN code.";
    if (val.length !== 6)
      return `Enter all 6 digits of your postal PIN code (${val.length} entered).`;
    if (val.startsWith("0"))
      return "Indian postal PIN codes cannot start with 0.";
    return "Enter a valid 6-digit postal PIN code.";
  }
  if (el.type === "email") {
    if (state.valueMissing)
      return "Enter your email address (e.g. name@example.com).";
    return "Enter a valid email address with an @ and domain (e.g. name@example.com).";
  }
  if (el.type === "url" || el.name === "link") {
    return "Enter a valid link starting with https:// (e.g. https://track.example.com).";
  }
  if (el.type === "time") {
    return "Choose a valid opening or closing time.";
  }
  if (el.getAttribute("aria-label") === "Item or service") {
    return "Enter a name for this item or service.";
  }
  if (el.getAttribute("aria-label") === "Price in rupees") {
    if (state.valueMissing) return "Enter a price in rupees.";
    if (state.rangeUnderflow) return "Price must be at least ₹" + el.min + ".";
    if (state.rangeOverflow) return "Price cannot exceed ₹" + el.max + ".";
    if (state.stepMismatch)
      return "Enter a valid price with up to 2 decimal places.";
    return "Enter a valid price in rupees.";
  }
  if (state.rangeUnderflow)
    return "Enter a value of at least " + el.min + ".";
  if (state.rangeOverflow)
    return "Enter a value no greater than " + el.max + ".";
  if (state.stepMismatch)
    return "Enter a valid amount with up to 2 decimal places.";
  if (state.tooLong)
    return "This entry is too long (maximum " + el.maxLength + " characters).";
  const hints = {
    name: "Enter your full name so shops know who’s writing.",
    business: "Enter your shop or service name.",
    title: "Enter your business name.",
    description: "Describe the products or services you offer.",
    desc: "Describe the products or services you offer.",
    unit: "Enter your flat, house, or shop number.",
    street: "Enter your street and locality name.",
    items: "List the items or services you need and their quantities.",
    address: "Enter the full delivery address for this order.",
    slot: "Select a preferred delivery time.",
    carrier: "Enter the delivery partner or rider name.",
    tracking: "Enter a tracking ID or reference number.",
    eta: "Enter the expected delivery time (e.g. Today by 5:30 pm).",
    total: "Enter the order total in rupees.",
  };
  return hints[el.name] || "Please fill in this field correctly before continuing.";
}
document.addEventListener(
  "invalid",
  (event) => {
    const el = event.target;
    if (!el.form) return;
    event.preventDefault();
    const form = el.form;
    if (form.querySelector(":invalid") !== el) return;
    form.querySelector(".fieldHint")?.remove();
    const hint = document.createElement("div");
    hint.className = "fieldHint";
    hint.setAttribute("role", "alert");
    hint.textContent = fieldHint(el);
    (el.closest("label") || el).after(hint);
    el.setAttribute("aria-invalid", "true");
    const clear = () => {
      hint.remove();
      el.removeAttribute("aria-invalid");
      el.removeEventListener("input", clear);
      el.removeEventListener("change", clear);
    };
    el.addEventListener("input", clear);
    el.addEventListener("change", clear);
    el.focus();
  },
  true,
);
const closeIcon = `<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg>`;
const backIcon = `<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>`;
function modal(t, body) {
  dlg.innerHTML =
    "<div class=between><h2>" +
    t +
    '</h2><button type="button" class="iconBtn" aria-label="Close" onclick="dlg.close()">' +
    closeIcon +
    "</button></div><div class=stack>" +
    (t === "Join LocalLoop" ? art : "") +
    body +
    "</div>";
  dlg.setAttribute("aria-labelledby", "sheetTitle");
  dlg.querySelector("h2").id = "sheetTitle";
  dlg.tabIndex = -1;
  styleUploads();
  const photos=dlg.querySelector(".photos");
  if(photos&&!photos.form.classList.contains("issueForm"))
    photoEditor(photos.form,media.get(photos.form.querySelector(".gallery").dataset.saved)?.raw.images);
  dlg.showModal();
  dlg.focus({ preventScroll: true });
  dlg.scrollTop = 0;
}
function profile() {
  if (account) return accountMenu();
  modal(
    me,
    "<p>Demo account · Bengaluru</p>" +
    btn("Sign in or sign up", "join()", "primary") +
    btn(
      "Saved shops nearby",
      "owner=0;reset();saved=true;render()",
      "soft",
      "heart",
    ) +
    btn(owner ? "Switch to customer" : "Manage businesses", "switchMode()"),
  );
}
function locationBox() {
  modal(
    "Delivery area",
    btn("Choose on map", "chooseHome()", "primary", "map-pin") +
    "<p>" +
    esc(addressText(home()) || "Or choose a Bengaluru neighborhood") +
    "</p>" +
    areas
      .map((a, i) =>
        btn(
          a,
          "quickArea(" + i + ")",
          db.area === i ? "active" : "",
          "map-pin",
        ),
      )
      .join(""),
  );
}
function filterBox() {
  modal(
    "Filters",
    `<label>Within<select id=range>${options(["1 km", "2 km", "3 km"], range - 1)}</select></label><label><span><input type=checkbox id=only ${only ? "checked" : ""}> Open now</span></label><label><span><input type=checkbox id=saved ${saved ? "checked" : ""}> Saved only</span></label>` +
    btn(
      "Apply filters",
      "range=+document.getElementById('range').value+1;only=document.getElementById('only').checked;saved=document.getElementById('saved').checked;dlg.close();render()",
      "primary",
    ) +
    btn("Reset", "reset()"),
  );
}
// Merchant workspace. All counts and lists use the same shop ownership rules.
let bookingGroup = "All",
  enquiryGroup = "All";
const pendingBooking = (t) => [1, 2, 5].includes(t.state);
const ownedShops = () => db.shops.map((s, i) => ({ ...s, i })).filter(myShops);
const shopContext = (title, copy, motif) =>
  `<div class="deskTitle"><div>${emblem(motif)}<h2>${title}</h2></div><p>${copy}</p></div>`;
function showOrders(group = "All", shop = -1) {
  go(2);
  bookingGroup = group;
  filter = shop;
  bookings();
}
function questions(shop = -1, group = "Open") {
  go(1);
  filter = shop;
  enquiryGroup = group;
  idx = -1;
  inbox();
}
function tabRow(groups, current, handler) {
  return `<div class="queueTabs">${groups.map((group) => `<button aria-pressed="${current === group}" onclick="${handler}('${group}')">${group}</button>`).join("")}</div>`;
}
function toggleShop(i) {
  const s = shopAt(i);
  if (!owner || !account || !myShops(s)) return;
  s.open = !s.open;
  save();
  listings(false);
}
function priceRow(item = {}) {
  return `<div class="priceRow"><input required maxlength="50" aria-label="Item or service" placeholder="Item or service" value="${esc(item.label || "")}"><input required aria-label="Price in rupees" type="number" min="1" max="999999" step=".01" inputmode="decimal" placeholder="₹" value="${item.price || ""}"><button aria-label="Remove item" type=button onclick="this.parentElement.remove()">×</button></div>`;
}
function priceEditor(i) {
  const s = shopAt(i);
  if (!owner || !myShops(s)) return;
  modal(
    "Items & prices",
    `<form onsubmit="event.preventDefault();savePrices(${i},this)"><p>${esc(s.name)} · Include the size or quantity in each name. Prices are in rupees.</p><div id="priceRows">${menuFor(s).map(priceRow).join("") || priceRow()}</div><button type=button class=soft onclick="addPrice()">Add item</button><small>Remove all items to take requests by chat only.</small><button class=primary>Save prices</button></form>`,
  );
}
function addPrice() {
  const rows = $("#priceRows");
  if (rows.children.length >= 20)
    return studioNotice(
      "Full menu",
      "This prototype supports 20 items per shop.",
    );
  rows.insertAdjacentHTML("beforeend", priceRow());
  rows.lastElementChild.firstElementChild.focus();
}
function savePrices(i, form) {
  const s = shopAt(i);
  if (!owner || !account || !myShops(s)) return;
  const items = Array.from(form.querySelectorAll(".priceRow"), (row) => ({
    label: row.children[0].value.trim(),
    price: +row.children[1].value,
  }));
  if (
    items.some((it) => !it.label) ||
    new Set(items.map((it) => it.label.toLowerCase())).size !== items.length
  )
    return studioNotice(
      "Check item names",
      "Give each item its own name and size.",
    );
  s.items = items;
  save();
  dlg.close();
  listings(false);
}
function listings(withSkeleton = true) {
  const shops = ownedShops(),
    threads = visible(),
    open = threads.filter((t) => !t.state),
    active = threads.filter(pendingBooking),
    requests = active.filter((t) => t.state === 5);
  const dashboard = page === 0;
  const tasks = [...new Set([
    ...threads.filter(activeIssue),
    ...requests,
    ...open.filter((t) => t.msg.at(-1)?.[0] === 0),
    ...active.filter((t) => t.state === 2 && t.done === 0),
  ])];
  const summary = `<section class=counter><div><small>SHOP OWNER &nbsp; / &nbsp; ${new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "short" })}</small><h1>Hello, ${esc(me.trim().split(/\s+/)[0])}.</h1><p>${tasks.length ? tasks.length + " " + (tasks.length === 1 ? "conversation needs" : "conversations need") + " your attention." : "You’re caught up. Your next request will appear here."}</p>
  ${tasks.length ? btn("Review next", "openThread(" + tasks[0].i + ")", "primary") : btn("Manage listings", "go(3)", "primary")}</div>
  <div class="counterArt"><img alt="" src="assets/counter.svg"></div></section>
  <div class="till">${[
      [0, shops.length, "Listings", "go(3)"],
      [5, open.length, "Enquiries", "questions()"],
      [10, active.length, "Active bookings", "showOrders('Active')"],
      [1, requests.length, "To confirm", "showOrders('Requests')"],
    ]
      .map(([m, n, label, action]) =>
        btn(emblem(m) + `<strong>${n}</strong><span>${label}</span>`, action),
      )
      .join("")}</div>
  ${tasks.length
      ? `<div class=taskList>${tasks
        .slice(0, 4)
        .map((t) =>
          btn(
            `<span>${esc(t.user)} · ${esc(shopAt(t.id).name)}</span><small>${status(t)}</small>`,
            "openThread(" + t.i + ")",
          ),
        )
        .join("")}</div>`
      : ""
    }`;
  const cardsHtml = shops
    .map((s, idxShop) => {
      const i = s.i,
        related = threads.filter((t) => t.id === i);
      return `<article class="merchantShop enter" style="--i:${idxShop}">
    <img src="${photo(s)}" alt=""><div class=shopCopy><small>${cats[s.cat]} · ${localName(s)} · ${s.radius} km</small><h3>${esc(s.name)}</h3>
    <p>${esc(s.desc)}</p><small>${esc(s.hours || "No hours set")} · ${menuFor(s).length} items</small></div>
    <div class=availability><strong>${!s.open ? "Orders paused" : isOpen(s) ? "Open now" : "Outside hours"}</strong>${btn(s.open ? "Pause orders" : "Resume orders", "toggleShop(" + i + ")", "plain")}</div>
    <div class=shopActions>${btn("Edit", "edit(" + i + ")", "soft")}${btn("Items & prices", "priceEditor(" + i + ")")}${btn("Address", "changeShopPin(" + i + ")", "", "map-pin")}${btn("Enquiries (" + related.filter((t) => !t.state).length + ")", "questions(" + i + ")")}${btn("Bookings (" + related.filter((t) => t.state).length + ")", "showOrders('All'," + i + ")")}</div></article>`;
    })
    .join("");
  main.innerHTML =
    (dashboard ? summary : "") +
    `<div class="tools shopTools"><h2>${dashboard ? "Your shops" : "Listings"}</h2>${btn("Add listing", "edit()", "primary", "plus")}</div><div class=shopList></div>`;
  const listEl = $(".shopList");
  clearTimeout(deskLoadTimer);
  const token = ++deskLoadToken;
  if (!withSkeleton || !shops.length) {
    listEl.innerHTML = cardsHtml;
    return;
  }
  const skelCount = Math.max(1, Math.min(3, shops.length));
  listEl.setAttribute("aria-busy", "true");
  listEl.innerHTML = Array.from({ length: skelCount }, (_, i) =>
    skeletonShopCard(i),
  ).join("");
  deskLoadTimer = setTimeout(() => {
    if (token !== deskLoadToken || !listEl.isConnected) return;
    listEl.setAttribute("aria-busy", "false");
    listEl.innerHTML = cardsHtml;
  }, SKELETON_MS);
}
function bookingDesk(withSkeleton = false, keepTabs = false) {
  const all = visible()
    .filter((t) => t.state)
    .reverse();
  const list = all.filter(
    (t) =>
      bookingGroup === "All" ||
      {
        Active: pendingBooking(t),
        Requests: t.state === 5,
        Completed: t.state === 3,
        Cancelled: t.state === 4,
      }[bookingGroup],
  );
  const cardsHtml = list
    .map(
      (t, idxCard) =>
        `<article class="enter" style="--i:${idxCard}"><div class="ticketHead"><span>${esc(t.order?.ref || "Booking")} · ${esc(shopAt(t.id).name)}</span><b>${status(t)}</b></div><h3>${esc(t.user)}</h3><p>${esc(t.order?.items || t.msg.find(([u]) => u === 0)?.[1] || "See conversation for details")}</p>
  <div class=when>${t.order ? esc(t.delivery?.eta || t.order.slot) + " · " + (t.delivery?.total || t.order.amount ? "₹" + esc(t.delivery?.total || t.order.amount) : "Quote pending") : esc(t.msg.findLast(([u]) => u === 1)?.[1] || "")}</div>
  ${btn("View conversation", "openThread(" + t.i + ")", "soft", "message-circle")}</article>`,
    )
    .join("");
  const emptyHtml = emptyMarket(
    all.length
      ? "No bookings match this filter."
      : "New orders will appear here for confirmation.",
  );
  if (!keepTabs) main.innerHTML =
    shopContext(
      "Bookings",
      filter < 0
        ? "Review requests, confirm delivery and track handovers."
        : esc(shopAt(filter).name),
      10,
    ) +
    (filter < 0 ? "" : btn("All shops", "showOrders()", "soft")) +
    tabRow(
      ["All", "Requests", "Active", "Completed", "Cancelled"],
      bookingGroup,
      "changeGroup",
    ) +
    `<div class=ledger></div><div class=ledgerEmpty></div>`;
  syncQueueIndicator();
  const ledgerEl = $(".ledger"),
    emptyEl = $(".ledgerEmpty");
  clearTimeout(deskLoadTimer);
  const token = ++deskLoadToken;
  if (!withSkeleton) {
    ledgerEl.innerHTML = cardsHtml;
    emptyEl.innerHTML = list.length ? "" : emptyHtml;
    return;
  }
  const skelCount = Math.max(2, Math.min(4, list.length || 2));
  ledgerEl.setAttribute("aria-busy", "true");
  ledgerEl.innerHTML = Array.from({ length: skelCount }, (_, i) =>
    skeletonLedgerCard(i),
  ).join("");
  deskLoadTimer = setTimeout(() => {
    if (token !== deskLoadToken || !ledgerEl.isConnected) return;
    ledgerEl.setAttribute("aria-busy", "false");
    ledgerEl.innerHTML = cardsHtml;
    emptyEl.innerHTML = list.length ? "" : emptyHtml;
  }, SKELETON_MS);
}
function updateQueue(group) {
  const rail = $(".queueTabs");
  const active = [...rail.querySelectorAll("button")].find(b => b.textContent === group);
  if (!active) return false;
  for (const button of rail.querySelectorAll("button"))
    button.setAttribute("aria-pressed", button === active);
  const left = active.offsetLeft, right = left + active.offsetWidth;
  if (left < rail.scrollLeft || right > rail.scrollLeft + rail.clientWidth)
    rail.scrollTo({left: left - (rail.clientWidth - active.offsetWidth)/2,
      behavior: prefersReducedMotion() ? "instant" : "smooth"});
  return true;
}
function changeGroup(group) {
  if (bookingGroup === group || !updateQueue(group)) return;
  bookingGroup = group;
  bookingDesk(false, true);
  triggerReflowAnim($(".ledgerEmpty").childElementCount ? $(".ledgerEmpty") : $(".ledger"), "filter-enter");
}
function changeEnquiries(group) {
  if (enquiryGroup === group || !updateQueue(group)) return;
  enquiryGroup = group;
  idx = -1;
  inbox(true);
  triggerReflowAnim($(".queueTabs").nextElementSibling, "filter-enter");
}
function qrPreview(src) {
  return (
    '<img alt="Owner payment QR" src="' +
    esc(src) +
    '"><button type=button onclick="clearQR()">Remove QR</button>'
  );
}
function clearQR() {
  $("#qrPreview").replaceChildren();
  $("dialog input.qrFile").value = "";
  $("dialog input.qrFile")
    .closest(".uploadBox")
    .querySelector("span").textContent = "Choose QR image";
}
async function previewQR(input) {
  const file = input.files[0];
  if (!file) return;
  const submit = input.form.querySelector(".primary"),
    preview = $("#qrPreview");
  submit.disabled = input.disabled = true;
  try {
    const image = await createImageBitmap(file);
    const scale = Math.min(1, 512 / Math.max(image.width, image.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(image.width * scale);
    canvas.height = Math.round(image.height * scale);
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    image.close();
    let url = canvas.toDataURL("image/png");
    if(url.length>300000)url=canvas.toDataURL("image/jpeg",0.94);
    if (url.length > 300000) throw Error("TOO_LARGE");
    preview.innerHTML = qrPreview(url);
  } catch (err) {
    input.value = "";
    studioNotice(
      err?.message === "TOO_LARGE"
        ? "QR image is too large"
        : "Couldn’t read the QR image",
      err?.message === "TOO_LARGE"
        ? "Crop tightly around the QR code and try uploading a smaller PNG, JPG, or WebP image."
        : "Upload a clear PNG, JPG, or WebP image cropped around the QR code with a little white margin.",
    );
  } finally {
    submit.disabled = input.disabled = false;
  }
}
function paymentPanel(t) {
  const { shop, ref } = t.order,
    { total, qr = shopAt(t.id).qr } = t.delivery;
  let src = qr;
  if (!src) {
    const code = qrcode(0, "M");
    code.addData(
      "DEMO ONLY - No payment possible. LocalLoop shop " +
      (t.id + 1) +
      " / " +
      ref +
      " / INR " +
      total,
    );
    code.make();
    src = code.createDataURL(6, 24);
  }
  return `<div class=payment><button type=button aria-label="Enlarge payment QR" onclick="showPayment(this)"><img alt="Payment QR" src="${esc(src)}"></button><div><strong>${qr ? "Scan to pay" : "Demo payment QR"}</strong><span>${esc(shop)} · ₹${esc(total)}</span><small>${qr ? "Check the payee and amount before paying." : "Preview only · No payment"}</small></div></div>`;
}
function showPayment(button) {
  modal(
    "Payment QR",
    '<img class=qrZoom alt="Payment QR" src="' +
    esc(button.firstElementChild.src) +
    '"><p>' +
    esc(button.nextElementSibling.innerText) +
    "</p>",
  );
}
function edit(i = -1) {
  if (!owner || !account || (i >= 0 && !myShops(shopAt(i)))) return;
  let s = shopAt(i) || {
    name: "",
    desc: "",
    cat: 1,
    area: db.area,
    radius: 3,
    open: true,
  };
  modal(
    i < 0 ? "Add listing" : "Edit listing",
    `<form onsubmit="publish(event,${i})"><label>Business name<input name=title required maxlength=48 pattern=".*\\S.*" value="${esc(s.name)}"></label><label>Category<select name=cat>${options(cats.slice(1), s.cat - 1)}</select></label><label>Products or services<textarea name=desc required maxlength=500>${esc(s.desc)}</textarea></label><label>Neighborhood<select name=area>${options(areas, s.area)}</select></label><label>Free delivery radius<select name=radius>${options(["2 km", "2.5 km", "3 km"], (s.radius - 2) * 2)}</select></label><label><span><input name=opened type=checkbox ${s.open ? "checked" : ""}> Accept orders during opening hours</span></label>${hoursPicker(s)}${mediaFields(s)}<button class=primary>${i < 0 ? "Publish listing" : "Save changes"}</button></form>`,
  );
}
async function publish(e, i) {
  e.preventDefault();
  if (!owner || !account || (i >= 0 && !myShops(shopAt(i)))) return;
  let f = new FormData(e.target),
    s = shopAt(i) || { x: 0.15, y: 0.1, rating: 0 };
  try {
    s.mediaId = await filesFor(e.target, s.mediaId);
  } catch (err) {
    return failure(err);
  }
  const schedule = validateHours(e.target.querySelector(".hours"));
  if (schedule || s.schedule) s.hours = scheduleLabel(schedule);
  s.schedule = schedule;
  delete s.sample;
  if (account) s.member = uid();
  if (s.area !== +f.get("area")) delete s.address;
  Object.assign(s, {
    name: f.get("title"),
    desc: f.get("desc"),
    cat: +f.get("cat") + 1,
    area: +f.get("area"),
    radius: 2 + f.get("radius") * 0.5,
    open: f.has("opened"),
    qr: $("#qrPreview img")?.src || "",
  });
  if (i < 0) db.shops.push(s);
  save();
  go(page === 3 ? 3 : 0);
}
let filter = -1;
function byShop(i) {
  go(1);
  filter = i;
  idx = -1;
  inbox();
}
function connect(id) {
  if (!account) return join(0, () => connect(id));
  let i = db.threads.findIndex(
    (t) => t.id === id && myChat(t) && ![3, 4].includes(t.state),
  );
  if (i < 0) {
    i =
      db.threads.push({
        id,
        member: uid(),
        pin: home()?.pin,
        area: db.area,
        user: me,
        state: 0,
        msg: [],
      }) - 1;
    save();
  }
  openThread(i);
}
function openThread(i) {
  if (!account) return join();
  if (owner) enquiryGroup = "All";
  idx = i;
  page = 1;
  dlg.close();
  render();
}
const visible = () =>
  !account
    ? []
    : db.threads
      .map((t, i) => ({ ...t, i }))
      .filter((t) =>
        owner
          ? myShops(shopAt(t.id)) &&
          (account || !t.member || t.member === "demo") &&
          (filter < 0 || t.id === filter)
          : myChat(t),
      );
const title = (t) =>
  esc(shopAt(t.id).name) + (owner ? " · " + esc(t.user) : "");
function customerGreeting() {
  const day = new Date().toLocaleDateString("en-IN", {
    weekday: "long", day: "numeric", month: "short",
  });
  return `<small>${esc(locationLabel())} &nbsp; / &nbsp; ${day}</small>
    <h1>Hello, ${esc(me.trim().split(/\s+/)[0])}.</h1>
    <p>Shop nearby with free delivery within 3 km.</p>`;
}

function customerHeading(section, empty) {
  const chat = section === "Chats";
  const copy = chat
    ? "Ask local shops about prices and availability."
    : "Track deliveries and revisit past orders.";
  const heading = shopContext(section, copy, chat ? 11 : 10);
  if (!empty) return heading;
  return `<section class="customerWelcome">
    <div>${heading}
      ${btn("Browse shops", "go(0)", "primary")}
    </div>
    <img alt="" src="assets/${chat ? "counter" : "market"}.svg">
  </section>`;
}

function emptyMarket(message) {
  return `<div class="quiet">${art}<p>${message}</p>${btn(owner ? "Your listings" : "Browse shops", "go(0)", "primary")}</div>`;
}
function bookings(withSkeleton = false) {
  if (account && owner) return bookingDesk(withSkeleton);
  if (!account) return join();
  const list = visible()
    .filter((t) => t.state)
    .reverse();
  const rowsHtml =
    list
      .map(
        (t, idxRow) =>
          `<article class="between enter" style="--i:${idxRow}"><div class="identity"><img alt="" src="${photo(shopAt(t.id))}"><h3>${title(t)}</h3><p>${status(t)}</p>${t.order ? `<small>${esc(t.order.ref)} · ${esc(t.order.slot)}</small>` : ""}</div><div class=row>${btn("View conversation", "openThread(" + t.i + ")", "soft")}${t.order && [3,4].includes(t.state)?btn("Order again","reorder("+t.i+")","primary"):""}</div></article>`,
      )
      .join("");
  main.innerHTML = customerHeading("Bookings", !list.length);
  if (!list.length) return;
  main.insertAdjacentHTML("beforeend", '<div class="stack bookingList"></div>');
  const listEl = $(".bookingList");
  clearTimeout(deskLoadTimer);
  const token = ++deskLoadToken;
  if (!withSkeleton || !list.length) {
    listEl.innerHTML = rowsHtml;
    return;
  }
  const skelCount = Math.max(2, Math.min(4, list.length));
  listEl.setAttribute("aria-busy", "true");
  listEl.innerHTML = Array.from({ length: skelCount }, (_, i) =>
    skeletonBookingRow(i),
  ).join("");
  deskLoadTimer = setTimeout(() => {
    if (token !== deskLoadToken || !listEl.isConnected) return;
    listEl.setAttribute("aria-busy", "false");
    listEl.innerHTML = rowsHtml;
  }, SKELETON_MS);
}
const online = /^https?:$/.test(location.protocol);
const pending = new Map();
function feedback(t) {
  if (!online)
    return '<p class=event><a href="http://127.0.0.1:4178">Open LocalLoop with AI replies</a></p>';
  const job = pending.get(t);
  if (!job)
    return "<small class=disclosure>AI demo via Groq · Use fictional details only</small>";
  return (
    "<div class=event role=status>" +
    (job.error
      ? esc(job.error) +
      btn("Retry", "ask(db.threads[idx]," + job.sender + ")", "plain")
      : esc(job.sender ? t.user : shopAt(t.id).name) +
      ' is typing <span class="beat" aria-hidden="true"><i></i><i></i><i></i></span>') +
    "</div>"
  );
}
function refresh(t) {
  if (page !== 1 || db.threads[idx] !== t) return;
  const input = $("#msg"),
    draft = input?.value,
    focused = document.activeElement === input;
  inbox();
  if (input && $("#msg")) {
    $("#msg").value = draft;
    if (focused) $("#msg").focus();
  }
}
const issueAttempts = new WeakSet();
async function ask(t, sender) {
  if (!account) return join();
  pending.get(t)?.controller.abort();
  pending.delete(t);
  const issue = activeIssue(t);
  if (!online || (!issue && [3, 4].includes(t.state))) return;
  const history = issue
    ? t.msg.slice(t.msg.findLastIndex(m => m[3] === "issue"))
        .map(m => m[3] === "issue" ? [0, issue.description] : m)
    : t.msg.filter(m => m[3] !== "issue" && m[4] !== "support");
  const job = { sender, controller: new AbortController() };
  pending.set(t, job);
  refresh(t);
  const area = t.area ?? (t.user === me ? db.area : null);
  const s = shopAt(t.id);
  const payload = {
    respondAs: 1 - sender,
    active: 0,
    customer: t.user,
    location: areas[area] || "unknown",
    distance: branch(s)
      ? +dist(s).toFixed(2)
      : area == null
        ? null
        : +km(coords(s), t.pin || centers[area]).toFixed(2),
    catalog: [s].map(
      (
        { name, desc, cat, area: base, radius, rating, open, schedule, hours },
        i,
      ) => ({
        name,
        desc,
        category: cats[cat],
        area: areas[branch(s) ? area : base],
        menu: menuFor(s),
        demoShop: branch(s),
        freeDeliveryKm: radius,
        rating: rating || "New",
        open: isOpen({ open, schedule }),
        hours,
      }),
    ),
    booking: status(t),
    issue: issue && {
      description: issue.description,
      photoCount: media.get(issue.mediaId)?.images.length || 0,
      items: t.order?.items,
    },
    history: history.slice(-32).map(([u, text]) => ({
      from: ["customer", "owner", "app"][u],
      text,
    })),
  };
  try {
    const r = await fetch("/api/chat", {
      method: "POST",
      signal: job.controller.signal,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const raw = await r.text();
    let data = {};
    try {
      data = raw ? JSON.parse(raw) : {};
    } catch {
      data = {};
    }
    if (pending.get(t) !== job || activeIssue(t) !== issue) return;
    if (!r.ok || !data.text)
      job.error =
        data.error ||
        (r.status === 404
          ? "AI replies aren’t available on this preview link. Your message is saved here."
          : "Couldn’t get a reply right now. Your message is saved — try again.");
    else {
      t.msg.push([1 - sender, data.text, true, null, issue ? "support" : null]);

      save();
      pending.delete(t);
    }
  } catch (err) {
    job.error = friendlyError(err);
  }
  if (!job.controller.signal.aborted) refresh(t);
}

function dateKey(d) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
function schedulePicker() {
  const today = new Date();
  const days = Array.from({ length: 8 }, (_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() + i);
    return `<option value="${dateKey(d)}">${i === 0 ? "Today" : i === 1 ? "Tomorrow" : d.toLocaleDateString("en-IN", { weekday: "short" })}, ${d.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</option>`;
  });
  return `<fieldset class="delivery"><legend>Preferred time</legend>
    <label>Date<select id=deliveryDay onchange="updateTimes()">${days.join("")}</select></label>
    <label>Time<select name=slot required aria-label="Delivery time"></select></label>
    <small>Next 7 days · Local time</small></fieldset>`;
}
function availableTime(t, now = new Date()) {
  const limit = new Date(now);
  limit.setDate(limit.getDate() + 7);
  return t > now && t <= limit && !t.getSeconds() && t.getMinutes() % 15 === 0;
}
function updateTimes() {
  const day = $("#deliveryDay"),
    slot = $("[name=slot]"),
    now = new Date();
  slot.replaceChildren(new Option("Pick time", ""));
  for (let m = 0; m < 1440; m += 15) {
    const t = new Date(day.value + "T00:00");
    t.setMinutes(m);
    if (availableTime(t, now))
      slot.add(
        new Option(
          t.toLocaleTimeString("en-IN", {
            hour: "numeric",
            minute: "2-digit",
            hour12: true,
          }),
          String(+t),
        ),
      );
  }
  if (slot.length === 1 && day.selectedIndex === 0) {
    day.options[0].disabled = true;
    day.selectedIndex = 1;
    updateTimes();
  }
}
function paused(t) {
  if (shopAt(t.id).open !== false) return false;
  studioNotice(
    "Orders are paused",
    "You can still message this shop. Send your order once the shop resumes orders.",
  );
  return true;
}
const draftJobs = new WeakMap();
function orderSuggestion(t) {
  if (
    !online ||
    owner ||
    t.state ||
    !t.msg.some(([u]) => u === 0) ||
    !t.msg.some(([u]) => u === 1)
  )
    return;
  const cached = draftJobs.get(t);
  if (cached?.version === t.msg.length) {
    cached.promise.then((d) => {
      if (
        d?.items &&
        db.threads[idx] === t &&
        cached.version === t.msg.length &&
        !owner
      ) {
        const button = main.querySelector(
          ".chat button[onclick='orderForm()']",
        );
        if (button) button.innerHTML = icon("shopping-basket") + "Review order";
      }
    });
    return cached.promise;
  }
  const version = t.msg.length;
  const promise = api("draft", {
    day: dateKey(new Date()),
    history: t.msg.filter(m=>m[3]!=="issue"&&m[4]!=="support")
      .slice(-32)
      .map(([u, text]) => ({ from: ["customer", "owner", "app"][u], text })),
  })
    .then((d) => {
      if (
        t.msg.length === version &&
        d.items &&
        page === 1 &&
        !owner &&
        db.threads[idx] === t
      ) {
        const button = main.querySelector(
          ".chat button[onclick='orderForm()']",
        );
        if (button) button.innerHTML = icon("shopping-basket") + "Review order";
      }
      return d;
    })
    .catch(() => {
      if (draftJobs.get(t)?.version === version) draftJobs.delete(t);
      return null;
    });
  draftJobs.set(t, { version, promise });
  return promise;
}
async function populateDraft(t, form) {
  const version = t.msg.length,
    request = orderSuggestion(t);
  if (!request) return;
  const info = form.querySelector(".draftNote");
  info.hidden = false;
  info.textContent = "Checking your chat for agreed details…";
  const changed = new Set();
  form.addEventListener("input", (e) => changed.add(e.target));
  const d = await request;
  if (!form.isConnected || !dlg.open || t.state) return;
  if (t.msg.length !== version) {
    info.textContent =
      "A new message arrived. Reopen the order to use the latest details.";
    return;
  }
  if (!d?.items) {
    info.textContent = d
      ? "No agreed order found. Add the details below."
      : "We couldn’t read the chat. You can still fill in the order.";
    return;
  }
  const fields = form.elements;
  for (const [key, value] of Object.entries({
    items: d.items,
    amount: d.total,
    notes: d.notes,
    address: d.address,
  })) {
    const field = fields.namedItem(key);
    if (value && !changed.has(field) && !field.dataset.pin) field.value = value;
  }
  const day = form.querySelector("#deliveryDay");
  if (d.slot && !changed.has(day) && !changed.has(fields.slot)) {
    const time = new Date(d.slot);
    if (availableTime(time, new Date()) && time.getMinutes() % 15 === 0) {
      day.value = dateKey(time);
      updateTimes();
      fields.slot.value = String(+time);
    }
  }
  info.textContent =
    "From your conversation · Check the items, total and delivery details before confirming.";
  form.querySelector("button.primary").innerHTML =
    icon("send") + "Confirm order";
}
function orderForm(fromBasket = false) {
  if (account && !owner && paused(db.threads[idx])) return;
  if (!account) return join();
  const t = db.threads[idx];
  if (owner || t.state) return;
  const prior = (label) =>
    esc(
      t.msg
        .findLast(([who, m]) => who === 0 && m.startsWith(label + "\n"))?.[1]
        .slice(label.length + 1) || "",
    );
  modal(
    "Order details",
    `<form class=orderForm onsubmit="event.preventDefault();placeOrder(this)">
 <p>For <strong>${esc(shopAt(t.id).name)}</strong> · Free delivery</p>
 <div class=draftNote role=status hidden></div><label>Items or service and quantities<textarea id=detail name=items required maxlength=1500 placeholder="1 kg apples&#10;2 cartons of milk">${prior("Requirement list")}</textarea></label>
 ${addressChoices()}<label>Delivery address<textarea id=address oninput="delete this.dataset.pin" name=address required maxlength=400 placeholder="Flat, building, street and area">${prior("Address") || esc(addressText(home()))}</textarea></label><button type=button class=soft onclick="orderPin()">Choose on map</button>
 ${schedulePicker()}
 <label>Agreed total in ₹ (optional)<input name=amount type=number min=0 step=0.01 placeholder="Leave blank for a quote"></label>
 <label>Instructions (optional)<input name=notes maxlength=300 placeholder="Leave at reception"></label>
 <small>Use fictional details. AI chat shares this conversation with Groq.</small>
 <button class=primary>${icon("send")}Send order</button></form>`,
  );
  updateTimes();
  if (!fromBasket) populateDraft(t, dlg.querySelector(".orderForm"));
  dlg.scrollTop = 0;
}
function values(form) {
  const data = {};
  for (const el of form.elements) {
    if (!el.name) continue;
    data[el.name] = el.value.trim();
    if (el.required && !data[el.name]) {
      el.setCustomValidity(fieldHint(el));
      el.oninput = () => el.setCustomValidity("");
      el.reportValidity();
      return;
    }
  }
  return data;
}
function placeOrder(form) {
  if (account && !owner && paused(db.threads[idx])) return;
  if (!account) return join();
  const t = db.threads[idx],
    data = values(form);
  if (owner || t.state || !data) return;
  const time = new Date(Number(data.slot));
  if (!availableTime(time) || dateKey(time) !== $("#deliveryDay").value) {
    updateTimes();
    $("fieldset.delivery small").textContent =
      "That time has passed or is outside the next 7 days. Choose again.";
    return;
  }
  data.slot = time.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
  t.order = {
    pin:
      $("#address").dataset.pin ||
      (addressText(home()) === data.address && home()?.pin?.join(",")),
    ...data,
    ref: "LL-" + String(idx + 1001),
    shop: shopAt(t.id).name,
  };
  dlg.close();
  if(form.dataset.cart)delete baskets()[t.id];transition(5);
}
function trackingForm() {
  const t = db.threads[idx];
  if (!owner || !myShops(shopAt(t.id)) || t.state !== 5) return;
  if (!t.order) {
    const legacy =
      t.msg.findLast(
        ([u, m]) => u === 0 && m.startsWith("Booking request\n"),
      )?.[1] || "";
    const [items, address] = legacy.slice(16).split("\nAddress: ");
    t.order = {
      ref: "LL-" + String(idx + 1001),
      shop: shopAt(t.id).name,
      items: items || "See conversation",
      address,
      amount: "",
    };
  }
  const o = t.order;
  modal(
    "Confirm order",
    `<form class=orderForm onsubmit="event.preventDefault();confirmOrder(this)">
 <p>${o.ref} · ${esc(t.user)}<br>${esc(o.items)}</p>
 <label>Delivery partner or rider<input required name=carrier maxlength=80 placeholder="Store delivery · Ravi"></label>
 <label>Tracking ID<input name=tracking required maxlength=80 placeholder="e.g. DL-4821"></label>
 <label>Expected delivery<input required name=eta maxlength=100 placeholder="Today by 5:30 pm" value="${esc(o.slot || "")}"></label>
 <label>Order total in ₹<input name=total type=number required min=0 step=0.01 value="${esc(o.amount)}" ${o.amount !== "" ? "readonly" : ""}></label>
 <label>Tracking link (optional)<input name=link type=url pattern="https://.+" maxlength=500 placeholder="https://…"></label>
 <small>Both sides will see these details. Use fictional data in AI chat.</small>
 <button class=primary>${icon("truck")}Confirm and send</button></form>`,
  );
  dlg.scrollTop = 0;
}
function confirmOrder(form) {
  if (!account) return join();
  const t = db.threads[idx],
    data = values(form);
  if (!owner || !myShops(shopAt(t.id)) || t.state !== 5 || !data) return;
  t.delivery = { ...data, qr: shopAt(t.id).qr || "" };
  dlg.close();
  transition(1);
}
function orderRows(t, confirmed) {
  const o = t.order,
    d = confirmed ? t.delivery : null;
  return [
    ["Items / service", o.items],
    ["Deliver to", o.address],
    ["Preferred time", o.slot],
    ["Instructions", o.notes],
    ["Delivery partner", d?.carrier],
    ["Tracking ID", d?.tracking],
    ["Expected delivery", d?.eta],
    ["Total", d?.total || o.amount ? "₹" + (d?.total ?? o.amount) : "To be quoted"],
  ].filter(([, v]) => v);
}
function orderCard(t, kind) {
  const confirmed = kind === "confirmed",
    o = t.order;
  const heading = confirmed ? "Order confirmed" : "Order request";
  const link = confirmed && t.delivery.link;
  return `<section class="receipt ${confirmed ? "confirmed" : ""} ${Number(confirmed) === owner ? "outgoing" : ""}">
 <div class=receiptHead>${icon(confirmed ? "truck" : "shopping-basket")}<strong>${heading}</strong><small>${esc(o.ref)}</small></div>
 <div class=receiptBody><strong>${esc(o.shop)}</strong> · ${esc(t.user)}
 <dl>${orderRows(t, confirmed)
      .map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`)
      .join("")}</dl>
 ${link && /^https:\/\//i.test(link) ? `<a target="_blank" rel="noopener noreferrer" href="${esc(link)}">Track delivery ↗</a>` : ""}
 ${o.pin ? `<a href="https://www.openstreetmap.org/?mlat=${Number(o.pin.split(",")[0])}&mlon=${Number(o.pin.split(",")[1])}" target="_blank" rel=noopener>Delivery pin ↗</a>` : ""}
 ${confirmed ? paymentPanel(t) : ""}
 ${!confirmed && t.state === 5 ? (owner ? btn("Add tracking & confirm", "trackingForm()", "primary wide", "truck") : "<p>Waiting for the business to confirm</p>") : ""}
 </div></section>`;
}

function chatWelcome(t) {
  const shop = shopAt(t.id);
  return `<div class="welcome"><svg viewBox="0 0 240 116" width="174" aria-hidden="true"><ellipse cx="122" cy="104" rx="90" ry="6" fill="#ecdab4"/><circle cx="120" cy="58" r="55" fill="#ffda79"/><g transform="translate(45 32) scale(1.64)">${shopMark}</g><path fill="#2449c6" d="M128 10h62a19 19 0 0 1 19 19v11a19 19 0 0 1-19 19h-43l-18 12 3-12h-4a19 19 0 0 1-19-19V29a19 19 0 0 1 19-19"/><g fill="#fff"><circle cx="139" cy="34" r="5"/><circle cx="159" cy="34" r="5"/><circle cx="179" cy="34" r="5"/></g><path fill="none" stroke="#ff5930" stroke-width="4" stroke-linecap="round" d="M49 32l-9-10m3 20-15-2m164 41 12-5m-10 14 11 3"/></svg><h3>${owner ? "Start a conversation" : "Ask " + esc(shop.name)}</h3><p>${owner ? "Introduce your shop or ask about the order." : "Check availability or arrange delivery directly with the shop."}</p>
  ${!owner && !t.state ? ["What’s available today?", "When can you deliver?"].map((x, i) => btn(x, "suggest(this)", "prompt")).join("") : ""}</div>`;
}
function suggest(button) {
  const input = $("#msg");
  input.value = button.textContent;
  input.focus();
}
function inbox(keepTabs = false) {
  if (!account) return join();
  let list = visible().sort((a,b)=>Number(!!activeIssue(b))-Number(!!activeIssue(a)));
  if (owner)
    list = list.filter(
      (t) =>
        enquiryGroup === "All" ||
        (enquiryGroup === "Issues" ? !!activeIssue(t) : enquiryGroup === "Open"
          ? !t.state
          : enquiryGroup === "Orders"
            ? pendingBooking(t)
            : [3, 4].includes(t.state)),
    );
  if (!list.some((t) => t.i === idx)) idx = list[0]?.i ?? -1;
  let t = db.threads[idx];
  if (keepTabs) {
    const rail = $(".queueTabs");
    while (rail.nextElementSibling) rail.nextElementSibling.remove();
  } else if (!owner) main.innerHTML = customerHeading("Chats", !t);
  else
    main.innerHTML =
      shopContext(
        "Enquiries",
        filter < 0
          ? "Customer conversations across your shops."
          : esc(shopAt(filter).name),
        5,
      ) +
      (filter < 0 ? "" : btn("All shops", "go(1)", "soft")) +
      tabRow(
        ["All", "Open", "Orders", "Issues", "Closed"],
        enquiryGroup,
        "changeEnquiries",
      );
  if (!t) {
    if (owner) main.insertAdjacentHTML("beforeend",
      emptyMarket("New customer messages will appear here."));
    syncQueueIndicator();
    return;
  }
  let act = "";
  if (!owner && !t.state)
    act = btn(
      "Send order details",
      "orderForm()",
      "primary",
      "shopping-basket",
    );
  if (t.state === 5)
    act =
      (owner ? btn("Confirm order", "trackingForm()", "primary") : "") +
      btn(owner ? "Decline" : "Cancel request", "transition(4)");
  if (!owner && t.state===1 && branch(shopAt(t.id)))act="";
  else if ([1, 2].includes(t.state))
    act =
      t.done === owner
        ? "<small>Waiting for " + (owner ? "customer" : "business") + "</small>"
        : btn("Mark complete", "transition(2)", "primary");
  const issue = activeIssue(t);
  if (issue && !t.state) act = "";
  const switcher = list.length > 1
    ? `<select class="threadPicker" aria-label="Switch conversation" onchange="openThread(Number(this.value))">${list.map(a => `<option value="${a.i}" ${a.i === idx ? "selected" : ""}>${title(a)} · ${esc(a.order?.ref || status(a))}</option>`).join("")}</select>`
    : "";
  main.insertAdjacentHTML("beforeend", `<div class="box inbox"><aside class=threads>${list.map((a) => btn('<img alt="" src="' + photo(shopAt(a.id)) + '"><span>' + title(a) + "</span><small>" + status(a) + "</small><span class=muted>" + esc(a.msg.at(-1)?.[1] || "New chat") + "</span>", "openThread(" + a.i + ")", a.i === idx ? "active" : "")).join("")}</aside><section class="chat${lastThreadIdx !== idx ? " chat-pane-enter" : ""}">${switcher}<div class="between body"><div class="identity"><img alt="" src="${photo(shopAt(t.id))}"><h3>${title(t)}</h3><small>${status(t)}</small></div><div class=row>${act}</div></div><div class=log role=log aria-label="Conversation">${t.msg.map(([u, m, ai, card, n]) => (card==="issue" ? issueCard(t,n) : card ? orderCard(t, card) : u === 2 ? "<p class=event>" + esc(m) + "</p>" : '<div class="bubble ' + (u === owner ? "mine" : "") + '">' + (ai ? '<strong class="aiMark">AI</strong>' : "") + esc(m) + "</div>")).join("") || chatWelcome(t)}${orderProgress(t)}</div>${issueBar(t)}${issue && !pending.has(t) ? "" : feedback(t)}${[3, 4].includes(t.state) && !activeIssue(t) ? "<p class=body>This conversation is closed.</p>" : `<form class=compose onsubmit="event.preventDefault();sendText()"><button type=button aria-label="Share details" onclick="shareMenu()">${icon("plus")}</button><textarea id=msg aria-label="Message" placeholder="Write a message…" maxlength="2000" onkeydown="if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();sendText()}"></textarea><button class=primary aria-label=Send>${icon("send")}</button></form>`}</section></div>`);
  lastThreadIdx = idx;
  syncQueueIndicator();
  if (
    !owner &&
    !t.state &&
    !issue && !pending.has(db.threads[idx]) &&
    t.msg.some(([u, m]) => u === 1 && /₹|rs\.?\s*\d|inr|rupees/i.test(m))
  )
    orderSuggestion(db.threads[idx]);
  saveViewState();
  $(".log").scrollTop = $(".log").scrollHeight;
  $(".log").addEventListener("scroll", scheduleSaveViewState, { passive: true });
  // Resume pre-upgrade reports that never requested a shop response.
  const last = t.msg.at(-1);
  if (online && issue && !owner && last?.[0] === 0 && !pending.has(t)
      && !issueAttempts.has(last)) {
    issueAttempts.add(last);
    queueMicrotask(() => {
      if (activeIssue(t) === issue && last === t.msg.at(-1) && !pending.has(t)
          && account && !owner && myChat(t)) ask(t, 0);
    });
  }
  const activeThread = $(".threads .active");
  if (activeThread)
    $(".threads").scrollLeft =
      activeThread.offsetLeft - $(".threads").offsetLeft;
}
function sendText() {
  if (!account) return join();
  let v = $("#msg").value.trim();
  if (v) {
    db.threads[idx].msg.push([owner, v,false,null,activeIssue(db.threads[idx])?"support":null]);
    save();
    inbox();
    ask(db.threads[idx], owner);
    $("#msg").focus();
  }
}
function shareMenu() {
  modal(
    "Share details",
    (!owner && !db.threads[idx].state
      ? btn("Send order details", "orderForm()", "soft", "shopping-basket")
      : "") +
    btn("Requirement list", "share(0)", "", "list") +
    btn("Address", "share(1)", "", "map-pin"),
  );
}
function share(k) {
  modal(
    ["Requirement list", "Address"][k],
    `<form onsubmit="event.preventDefault();submitDetails(${k})"><label>${["Items and quantities", "Delivery address"][k]}<textarea required id=detail></textarea></label><small>Use fictional details. AI mode sends this conversation to Groq.</small><button class=primary>Send</button></form>`,
  );
}
function submitDetails(k) {
  if (!account) return join();
  const v = $("#detail").value.trim();
  if (!v) return;
  db.threads[idx].msg.push([
    owner,
    ["Requirement list", "Address"][k] + "\n" + v,false,null,activeIssue(db.threads[idx])?"support":null,
  ]);
  dlg.close();
  save();
  inbox();
  ask(db.threads[idx], owner);
}
function transition(n,simulated=false) {
  if (!account) return join();
  let t = db.threads[idx];
  if (n === 1 && ((!owner && !(simulated && branch(shopAt(t.id)) && myChat(t))) || t.state !== 5 || !t.delivery)) return;
  if (n === 5 && (owner || t.state || !t.order)) return;
  if(n===4 && t.state!==5)return;
  if (n === 2) {
    if(![1,2].includes(t.state)||t.done===owner)return;
    if (t.state === 2) n = 3;
    else t.done = owner;
  }
  if (owner) enquiryGroup = "All";
  t.state = n;
  if (n === 1 || n === 5) {
    const confirmed = n === 1;
    const summary = [
      (confirmed ? "Order confirmed " : "Order request ") + t.order.ref,
      ...orderRows(t, confirmed).map(([k, v]) => k + ": " + v),
    ].join("\n");
    t.msg.push([simulated?1:owner, summary, false, confirmed ? "confirmed" : "request"]);
  } else
    t.msg.push([
      2,
      n === 2
        ? (owner ? "Business" : "Customer") + " marked complete"
        : n === 3
          ? "Completed by both sides"
          : n === 4 && owner
            ? "Request declined"
            : status(t),
    ]);
  save();
  pending.get(t)?.controller.abort();
  pending.delete(t);
  inbox();

}
function jumpFooterCat(i) {
  owner = 0;
  saved = false;
  cat = i;
  if (page !== 0) {
    go(0);
  } else {
    const buttons = document.querySelectorAll(".cats button");
    category(buttons[i] || null);
    document.querySelector(".tools")?.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "start",
    });
  }
}
function renderFooter() {
  const el = $("#siteFooter");
  if (!el) return;
  const modeKey = `${account ? 1 : 0}:${owner}`;
  if (el.dataset.mode === modeKey) return;
  el.dataset.mode = modeKey;
  const tickerItems = [
    "Free delivery within 3 km",
    "Direct chat with local shops",
    "Freshly baked every morning",
    "Zero hidden platform fees",
    "Indiranagar · Domlur · Ulsoor · Koramangala",
    "Built for neighbourhood trade",
  ];
  const tickerRow = tickerItems
    .map(
      (t) =>
        `<span>${esc(t)}</span><i class="tickerDot" aria-hidden="true"></i>`,
    )
    .join("");
  el.innerHTML = `<div class="footerRoad" aria-hidden="true">
    <svg class="footerBike" viewBox="-120 0 640 375" width="96" height="56" fill="none">
      <defs>
        <g id="fWheel">
          <circle r="57" stroke="#142044" stroke-width="11"/>
          <circle r="46" stroke="#fff7df" stroke-width="3"/>
          <path d="M0-49v98M49 0h-98M-35-35l70 70M35-35l-70 70M18-46l-36 92m-28-64 92 36M46-18l-92 36M-18-46l36 92" stroke="#142044" stroke-width="1.8" opacity=".48"/>
          <circle r="9" fill="#fc542d" stroke="#142044" stroke-width="2.5"/>
        </g>
      </defs>
      <ellipse cx="322" cy="363" rx="188" ry="8" fill="#14204422"/>
      <path d="M-40 165h48m-78 19h70m-14 20h34" stroke="#172847" stroke-width="4" stroke-linecap="round" opacity=".32"/>
      <g class="heroCape">
        <path d="M312 104 Q210 92 104 48 Q40 24 -76 62 Q-28 92 -56 124 Q58 106 142 134 Q236 164 300 128 Z" fill="#f65a32" stroke="#142044" stroke-width="4.5" stroke-linejoin="round"/>
        <path d="M294 114 Q196 106 98 70 Q32 48 -46 78" stroke="#ffcf61" stroke-width="5" stroke-linecap="round" fill="none" opacity=".88"/>
        <path d="M286 124 Q190 132 106 104 Q44 86 -20 108" stroke="#c83514" stroke-width="3.5" stroke-linecap="round" fill="none" opacity=".65"/>
      </g>
      <g transform="translate(198 301)"><g class="wheelBack"><use href="#fWheel"/></g></g>
      <g transform="translate(445 301)"><g class="wheelFront"><use href="#fWheel"/></g></g>
      <path d="m198 301 78-98 40 98H198l195-89-117-9m40 98 82-89m47 89-60-131h33" stroke="#1749cd" stroke-width="11" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="M240 190h58M117 221h138" stroke="#142044" stroke-width="10" stroke-linecap="round"/>
      <path d="M120 209h99l12-75H113Z" fill="#ff572a" stroke="#142044" stroke-width="4"/>
      <path d="M128 131q-26-36-2-42 15-4 34 45" fill="#cf7634"/><path d="M138 99l-13 8m20 2-13 9" stroke="#ffde91" stroke-width="4"/>
      <path d="M167 134q-22-60 7-31 6-39 20-13 24-22 18 12 43-20 10 32" fill="#006345"/>
      <path d="M113 142h118" stroke="#142044" stroke-width="4"/>
      <path d="M151 165c-30 28 10 45 22 13s46-11 22 6" stroke="#fff4d8" stroke-width="8" stroke-linecap="round"/>
      <path d="m279 171 75 36-18 82" stroke="#132042" stroke-width="35" stroke-linejoin="round"/>
      <path d="M321 277h28q2 14 21 16v10h-52Z" fill="#fff5d5" stroke="#142044" stroke-width="3"/>
      <path d="M263 155q-24 40 7 60l46 33-49 61 27 13 67-74q12-19-9-32l-51-41Z" fill="#234ee0"/>
      <path d="M276 191q-2 11 39 36" stroke="#fff2cb" stroke-width="3"/>
      <path d="m264 300 32 16 17 24h-56l-9-8z" fill="#fff7dd" stroke="#142044" stroke-width="4"/>
      <path d="M322 92q-48-6-66 21l-29 55q35 16 77 15l40-58Z" fill="#ff572b" stroke="#142044" stroke-width="4"/>
      <path d="m317 95 9-26 23 10-8 32z" fill="#ac5128"/>
      <path d="M326 75q-13-42 22-38 24 1 21 30l7 13-10 1q-1 26-27 11" fill="#c76a39" stroke="#142044" stroke-width="3"/>
      <path d="M325 86q-28 2-24-16 1-11 13-11l32-1-3 17q-12-12-12 4Z" fill="#142044"/>
      <path d="M307 65q-4-31 21-39 34-10 45 24l15 5v5z" fill="#204ee2" stroke="#142044" stroke-width="4"/>
      <path d="M329 33q18-4 23 16" stroke="#ffeca0" stroke-width="4"/>
      <circle cx="358" cy="69" r="2.8" fill="#142044"/><path d="M351 83q5 6 10 2" stroke="#142044" stroke-width="2"/>
      <path d="M305 132q7 22 25 38l77 1" stroke="#142044" stroke-linecap="round" stroke-width="24"/>
      <path d="M305 132q7 22 25 38l77 1" stroke="#c76a39" stroke-linecap="round" stroke-width="17"/>
      <path d="M278 122q14-35 39-9l16 27-38 18" fill="#ff572b" stroke="#142044" stroke-width="4"/>
      <path d="M405 162v17" stroke="#ffde54" stroke-width="5"/>
    </svg>
  </div>
  <div class="footerAwning" aria-hidden="true"></div>
  <div class="footerTicker" aria-hidden="true">
    <div class="footerTickerTrack">${tickerRow}${tickerRow}</div>
  </div>
  <div class="footerInner">
    <div class="footerTop">
      <div class="footerBrand">
        <button type="button" class="footerLogo" onclick="go(0)">
          <span class="footerMark">${shopMark}</span>
          <span>Local<em>Loop</em></span>
        </button>
        <p>Your neighbourhood’s everyday shops, bakers, chemists, and services — just around the corner with direct chat and free 3 km delivery.</p>
      </div>
      <div class="footerCol">
        <h3>Explore</h3>
        <button type="button" onclick="jumpFooterCat(0)">All shops</button>
        <button type="button" onclick="jumpFooterCat(1)">Groceries</button>
        <button type="button" onclick="jumpFooterCat(2)">Bakery</button>
        <button type="button" onclick="jumpFooterCat(5)">Cafés</button>
        <button type="button" onclick="owner=0;saved=true;go(0)">Saved nearby</button>
      </div>
      <div class="footerCol">
        <h3>${owner ? "Business" : "Quick links"}</h3>
        <button type="button" onclick="locationBox()">Delivery area</button>
        <button type="button" onclick="${account ? "go(1)" : "join(0)"}">${owner ? "Enquiries" : "Chats"}</button>
        <button type="button" onclick="${account ? "go(2)" : "join(0)"}">Bookings</button>
        <button type="button" onclick="${account ? "switchMode()" : "join(1)"}">${owner ? "Switch to customer" : "List your shop"}</button>
      </div>
    </div>
    <div class="footerBottom">
      <div class="footerBottomMeta">
        <span>© ${new Date().getFullYear()} LocalLoop · Neighbourhood delivery prototype</span>
        <span class="footerNote">Made with care for local streets</span>
      </div>
      <button type="button" class="footerTopBtn" aria-label="Scroll back to top" onclick="window.scrollTo({top:0,behavior:'smooth'})">
        <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>
        <span>Top</span>
      </button>
    </div>
  </div>`;
}
start();
