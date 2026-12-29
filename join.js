function shopApproval(name) {
  const panel = document.createElement("dialog");
  panel.className = "approval";
  panel.setAttribute("aria-labelledby", "approvalTitle");
  document.body.append(panel);
  let approved = false;
  function paint() {
    panel.innerHTML = `<div class=approvalArt>${approved ? shopMark : emblem(10)}</div>
    <small>${approved ? "APPROVED" : "UNDER REVIEW"} · DEMO</small>
    <h2 id=approvalTitle>${approved ? "Congratulations!" : "We’ve got your listing."}</h2>
    <p>${approved ? `<strong>${esc(name)}</strong> is live. Customers nearby can now browse your shop and send enquiries.` : `Our admin team will review <strong>${esc(name)}</strong> before it goes live. You can close this window while you wait.`}</p>
    <button class=primary>${approved ? "Go to dashboard" : "Close"}</button>`;
    panel.querySelector("button").onclick = advance;
    panel.querySelector("button").focus();
  }
  function advance() {
    if (approved) {
      panel.close();
      panel.remove();
      return;
    }
    approved = true;
    paint();
  }
  panel.oncancel = (e) => {
    e.preventDefault();
    advance();
  };
  paint();
  panel.showModal();
}
function styleUploads() {
  dlg.querySelectorAll("input[type=file]").forEach((input) => {
    const box = document.createElement("span");
    box.className = "uploadBox";
    input.before(box);
    box.innerHTML = emblem(input.multiple ? 0 : 10) + "<span></span>";
    box.append(input);
    const caption = box.querySelector("span");
    function refreshUpload() {
      caption.textContent =
        input.files.length > 1
          ? input.files.length + " photos selected"
          : input.files[0]?.name ||
            (input.multiple
              ? "Choose photos"
              : input.classList.contains("qrFile")
                ? "Choose QR image"
                : "Choose PDF or image");
    }
    input.addEventListener("change", refreshUpload);
    refreshUpload();
  });
}
let account,
  live = false,
  role = 0,
  phone = "",
  draft = {},
  resendTimer;
const centers = [
  [12.9784, 77.6408],
  [12.961, 77.6387],
  [12.982, 77.624],
  [12.9352, 77.6245],
];
const km = (a, b) => Math.hypot((a[0] - b[0]) * 111.2, (a[1] - b[1]) * 108.4);
const coords = (s) =>
  s.address?.pin || [
    centers[s.area][0] - s.y / 111.2,
    centers[s.area][1] + s.x / 108.4,
  ];
const closest = (pin) =>
  centers.reduce(
    (best, c, i) => (km(c, pin) < km(centers[best], pin) ? i : best),
    0,
  );
const uid = () => account?.id || "demo";
const profiles = () => db.members?.[uid()] || {};
const customer = () => profiles()[0];
const myShops = (s) => (account ? s.member === uid() : !s.member);
const myChat = (t) =>
  account
    ? t.member === uid()
    : (!t.member || t.member === "demo") && t.user === me;
const savedList = () => customer()?.saved || db.saved;
const addressText = (a) =>
  a ? [a.unit, a.street, a.landmark, a.post].filter(Boolean).join(", ") : "";
const home = () => customer()?.address || (!account && db.home);
function quickArea(i) {
  if (customer()) {
    addresses();customer().area = i;
    delete customer().address;
  } else delete db.home;
  db.area = i;
  save();
  reset();
}
function locationLabel() {
  const a = home();
  return a && km(a.pin, centers[a.area]) > 3
    ? "Pinned location"
    : areas[db.area];
}
const RAW_ERROR_PATTERN =
  /expected pattern|unexpected token|json|load failed|failed to fetch|networkerror|aborterror|timeouterror/i;
function friendlyError(e, fallback = "Something went wrong. Please try again.") {
  if (!e) return fallback;
  if (e.name === "TimeoutError")
    return "The request took too long. Check your connection and try again.";
  if (e.name === "AbortError")
    return "The request was cancelled. Please try again.";
  if (e instanceof TypeError)
    return "We couldn’t connect to the server. Check your internet connection and try again.";
  const msg = String(e.message || "").trim();
  if (!msg || e instanceof SyntaxError || RAW_ERROR_PATTERN.test(msg))
    return fallback;
  return msg;
}
const failure = (e) => {
  const message = friendlyError(
    e,
    "We couldn’t complete that request right now. Please try again.",
  );
  if ($("#problem")) $("#problem").textContent = message;
  else studioNotice("Let’s try that again", message);
};
async function api(action, body = {}) {
  const r = await fetch("/api/" + action, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const raw = await r.text();
  let result = {};
  try {
    result = raw ? JSON.parse(raw) : {};
  } catch {
    result = {};
  }
  if (!r.ok || result.error) {
    if (result.error) throw new Error(result.error);
    if (r.status === 404 || r.status === 405)
      throw new Error(
        "Sign-in isn’t available on this preview link. Open the LocalLoop server with sign-in enabled.",
      );
    if (r.status === 403)
      throw new Error(
        "This request wasn’t accepted by the server. Reload the page and try again.",
      );
    if (r.status === 401)
      throw new Error("Your session has expired. Please sign in again.");
    if (r.status === 413)
      throw new Error(
        "Your entry is too large to send. Shorten it and try again.",
      );
    if (r.status >= 500)
      throw new Error(
        "The server ran into a problem. Please try again in a moment.",
      );
    throw new Error("We couldn’t complete that request. Please try again.");
  }
  return result;
}
async function start() {
  if (online)
    try {
      ({ account, live } = await api("session"));
    } catch {}
  await loadMedia().catch(() => {});
  const savedState = readViewState();
  if (account) {
    const p = profiles();
    if (p[0] || p[1]) {
      const preferredRole =
        savedState && p[savedState.owner]
          ? savedState.owner
          : p[localStorage.llRole]
            ? +localStorage.llRole
            : p[0]
              ? 0
              : 1;
      return enter(preferredRole, savedState);
    }
    role = +localStorage.llRole || 0;
    render();
    return personal();
  }
  if (!applySavedViewState(savedState)) render();
}
function enter(r, restoreState = null) {
  owner = r;
  localStorage.llRole = r;
  me = profiles()[r].name;
  db.area = home()?.area ?? customer()?.area ?? profiles()[1]?.area ?? 0;
  if (restoreState && restoreState.owner === r) {
    applySavedViewState(restoreState);
  } else {
    reset();
  }
  const resume = resumeAction;
  resumeAction = null;
  if (!r && resume) resume();
}
function switchMode() {
  if (!account) {
    return join(1);
  }
  role = 1 - owner;
  if (profiles()[role]) return enter(role);
  draft = { name: me, email: profiles()[owner]?.email };
  personal();
}
async function logout() {
  await api("logout");
  location.reload();
}
function accountMenu() {
  const p = profiles()[owner];
  modal(
    esc(me),
    `<p>${owner ? "Business owner" : "Customer"} · +91 ${account.phone.slice(-10)}<br>${esc(p?.email || "")}</p>` +
      btn("Edit profile","editProfile()","soft") +
      (!owner
        ? btn("Saved addresses","addressBook()","soft")+btn(
            esc(addressText(home())) || "Set delivery address",
            "locationBox()",
            "soft",
            "map-pin",
          ) + btn("Saved nearby", "reset();saved=true;render()", "", "heart")
        : "") +
      btn(owner ? "Customer profile" : "Business profile", "switchMode()") +
      btn("Sign out", "logout()", "plain"),
  );
}
let resumeAction = null;
let authIntent;
function join(r = owner, after = null,intent="signup") {
 authIntent=intent;
  resumeAction = after;
  if (!online)
    return modal(
      "Create an account",
      '<a href="http://127.0.0.1:4178/">Open the local app to sign up</a>',
    );
  role = r;
  draft = {};
  modal(
    intent==="login"?"Welcome back":"Join LocalLoop",
    `<p>${after ? "Sign in to chat or place an order. Your selection will be here when you return." : "Sign in or create an account with your mobile number."}</p><div class=roles>${["Customer", "Shop owner"].map((x, i) => btn(x, "selectRole(" + i + ")", role === i ? "active" : "", i ? "store" : "user")).join("")}</div>
 <form onsubmit="event.preventDefault();sendCode(this)"><label>Mobile number<div class=mobile>+91<input required type=tel autocomplete=tel-national inputmode=numeric pattern="[6-9][0-9]{9}" oninput="this.value=this.value.replace(/[^0-9]/g,'').replace(/^(91|0)(?=[6-9][0-9]{9}$)/,'').slice(0,10)" name=phone placeholder="10-digit mobile number" value="${phone}"></div></label>
 <small>${live ? "We’ll send an SMS verification code." : "Demo mode · Use a fictional Indian number. Your code appears here instead of an SMS."}</small><p id=problem role=alert></p><button class=primary>Get verification code</button></form>`,
  );
  syncRoleIndicator(true);
}
function selectRole(r) {
  role = r;
  document
    .querySelectorAll(".roles button")
    .forEach((b, i) => b.classList.toggle("active", i === role));
  syncRoleIndicator();
}
async function sendCode(form) {
  if (form) phone = form.elements.phone.value;
  const b = form?.querySelector("button") || $("#resend");
  b.disabled = true;
  try {
    const { demo } = await api("send", { phone });
    modal(
      "Verify your number",
      `<p>Enter the six-digit code for +91 ${phone}.</p>${demo ? "<div class=sample>Demo code <strong>" + demo + "</strong></div>" : ""}
 <form onsubmit="event.preventDefault();checkCode(this)"><label>Verification code<input class=otp autofocus name=code required inputmode=numeric autocomplete=one-time-code maxlength=6 pattern="[0-9]{6}" placeholder="000000"></label><p id=problem role=alert></p><button class=primary>Verify & continue</button></form><div class=between>${btn("Change number", "join(" + role + ",resumeAction,authIntent)", "plain")}<button id=resend class=plain disabled onclick="sendCode()">Resend in 30s</button></div>`,
    );
    clearInterval(resendTimer);
    let n = 30;
    resendTimer = setInterval(() => {
      const el = $("#resend");
      if (!el || !--n) {
        clearInterval(resendTimer);
        if (el) {
          el.disabled = false;
          el.textContent = "Resend code";
        }
      } else el.textContent = "Resend in " + n + "s";
    }, 1000);
  } catch (e) {
    failure(e);
    b.disabled = false;
  }
}
async function checkCode(form) {
  const b = form.querySelector("button");
  b.disabled = true;
  try {
    const result = await api("check", {
      phone,
      code: form.elements.code.value,
    });
    account = result.account;
    localStorage.llRole = role;
    if (profiles()[role]) return enter(role);
    draft = { ...profiles()[1 - role] };
    delete draft.address;
    personal();
  } catch (e) {
    failure(e);
    b.disabled = false;
  }
}
function personal() {
  modal(
    role ? "Owner profile" : "Your profile",
    `<div class="verifiedLine">${emblem(role ? 0 : 1)}<div><strong>${role ? "Shop owner" : "Customer"}</strong><small>Verified · +91 ${account.phone.slice(-10)}</small></div></div>
 <form onsubmit="event.preventDefault();personalNext(this)">
 <label>Full name<input name=name autocomplete=name required maxlength=70 pattern=".*\\S.*" value="${esc(draft.name || "")}"></label>
 <label>Email ${role ? "" : "(optional)"}<input name=email autocomplete=email type=email ${role ? "required" : ""} value="${esc(draft.email || "")}"></label>
 <button class=primary>${role ? "Continue to shop details" : "Choose delivery location"}</button></form>
 ${!role ? btn("Set address later", "skipAddress()", "plain") : ""}${btn("Sign out", "logout()", "plain")}`,
  );
  dlg.querySelector(".between button").onclick = cancelSetup;
  dlg.oncancel = cancelSetup;
}
function cancelSetup(e) {
  e?.preventDefault();
  if (profiles()[1 - role]) {
    dlg.oncancel = null;
    enter(1 - role);
  } else
    studioNotice(
      "Leave setup?",
      "Your profile isn’t saved yet. If you leave, you’ll need to sign in again.",
      "Sign out",
      logout,
    );
}
function skipAddress() {
  const f = dlg.querySelector("form");
  if (f.reportValidity()) personalNext(f, true);
}
function personalNext(f, skip = false) {
  Object.assign(draft, values(f));
  if (role) return shopSetup();
  if (skip) return finish();
  pickAddress(null, (a) => {
    draft.address = a;
    finish();
  });
}
function shopSetup() {
  modal(
    "Your business",
    `<form onsubmit="event.preventDefault();shopNext(this)">
 <label>Shop or service name<input name=business required maxlength=60 pattern=".*\\S.*"></label><label>Category<select name=category>${options(cats.slice(1), 0)}</select></label>
 <label>What do you offer?<textarea required maxlength=500 name=description placeholder="Products, services and specialties"></textarea></label>
 ${hoursPicker()}
 <label>Free delivery radius<select name=radius><option value=2>2 km</option><option value=2.5>2.5 km</option><option value=3 selected>3 km</option></select></label>
 ${mediaFields()}<p id=problem role=alert></p><button class=primary>Choose shop location</button></form>${btn("Back", "personal()", "plain")}`,
  );
  dlg.querySelector(".between button").onclick = cancelSetup;
  dlg.scrollTop = 0;
}
function mediaFields(s={}) {
  const saved=media.get(s.mediaId);
  return `${photoFields(false,s.mediaId)}
  <label>Brochure or menu (optional)<input class=brochure type=file accept="application/pdf,image/jpeg,image/png,image/webp"></label>
  <small>${saved?.file?"Saved: "+esc(saved.fileName)+". Choose a file to replace it.":"PDF or image up to 5 MB"}</small><label>Payment QR (optional)<input class=qrFile type=file accept="image/png,image/jpeg,image/webp" onchange="previewQR(this)"></label><div id=qrPreview>${s.qr ? qrPreview(s.qr) : ""}</div><small>Upload a cropped payment QR. Without one, orders show a non-payable demo code.</small>`;
}
const media = new Map();
async function mediaStore() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open("loop-media", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("files");
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
function expose(id, data) {
  media.set(id, {
    raw: data,
    images: data.images.map((f) => URL.createObjectURL(f)),
    file: data.file && URL.createObjectURL(data.file),
    fileType: data.file?.type || "",
    fileName: data.file?.name || "brochure",
    fileSize: data.file?.size || 0,
  });
}
function formatFileSize(bytes) {
  if (!bytes) return "";
  if (bytes < 1024 * 1024) return Math.max(1, Math.round(bytes / 1024)) + " KB";
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}
const docIcon = `<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8M8 17h5"/></svg>`;
const downloadIcon = `<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m0 0-4-4m4 4 4-4"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>`;
const nextIcon = `<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>`;
const zoomInIcon = `<svg aria-hidden="true" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3M11 8v6M8 11h6"/></svg>`;
const zoomOutIcon = `<svg aria-hidden="true" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3M8 11h6"/></svg>`;
const openExternalIcon = `<svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>`;

function openFileViewer({
  title,
  badge,
  url,
  fileName = "brochure",
  isPdf = false,
  images = null,
  startIndex = 0,
}) {
  const viewer = document.createElement("dialog");
  viewer.className = "fileViewer";
  viewer.tabIndex = -1;
  viewer.setAttribute("aria-label", title || "File viewer");
  document.body.append(viewer);

  let current = startIndex;
  let zoom = 1;
  const isGallery = Array.isArray(images) && images.length > 0;
  const activeUrl = () => (isGallery ? images[current] : url);
  const activeDownloadName = () =>
    isGallery ? `${(title || "photo").replace(/[^\w-]+/g, "-")}-${current + 1}` : fileName;

  viewer.innerHTML = `<div class="viewerHead">
    <div class="viewerMeta">
      <span class="viewerBadge">${esc(badge)}</span>
      <h2 class="viewerTitle">${esc(title)}</h2>
    </div>
    <div class="viewerHeadActions">
      ${
        !isPdf
          ? `<div class="zoomControls" role="group" aria-label="Zoom">
              <button type="button" class="iconBtn zoomOut" aria-label="Zoom out">${zoomOutIcon}</button>
              <span class="zoomLevel" aria-live="polite">100%</span>
              <button type="button" class="iconBtn zoomIn" aria-label="Zoom in">${zoomInIcon}</button>
            </div>`
          : ""
      }
      <a class="iconBtn viewerDownload" href="${esc(activeUrl())}" download="${esc(activeDownloadName())}" aria-label="Download file" title="Download">${downloadIcon}</a>
      <button type="button" class="iconBtn viewerClose" aria-label="Close">${closeIcon}</button>
    </div>
  </div>
  <div class="viewerStage${isPdf ? " isPdf" : " isImage"}">
    ${
      isPdf
        ? `<iframe class="viewerPdf" src="${esc(url)}#toolbar=1&navpanes=0&view=FitH" title="${esc(title)}"></iframe>`
        : `${
            isGallery && images.length > 1
              ? `<button type="button" class="iconBtn stageNav prev" aria-label="Previous photo">${backIcon}</button>`
              : ""
          }
          <div class="viewerCanvas"><img class="viewerImg" src="${esc(activeUrl())}" alt="${esc(title)}"></div>
          ${
            isGallery && images.length > 1
              ? `<button type="button" class="iconBtn stageNav next" aria-label="Next photo">${nextIcon}</button>`
              : ""
          }`
    }
  </div>
  ${
    isGallery && images.length > 1
      ? `<div class="viewerThumbs" role="tablist" aria-label="Shop photos">${images
          .map(
            (u, i) =>
              `<button type="button" role="tab" aria-selected="${i === current}" class="viewerThumb${i === current ? " active" : ""}" data-index="${i}"><img src="${esc(u)}" alt="Photo ${i + 1}"></button>`,
          )
          .join("")}</div>`
      : ""
  }
  <div class="viewerFoot">
    <span class="viewerCaption">${isGallery ? `Photo ${current + 1} of ${images.length}` : esc(fileName)}</span>
    <div class="viewerFootActions">
      ${isPdf ? `<a class="viewerPill" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${openExternalIcon}<span>Open full PDF</span></a>` : `<button type="button" class="viewerPill resetZoom" hidden>Reset zoom</button>`}
      <a class="viewerPill primary" href="${esc(activeUrl())}" download="${esc(activeDownloadName())}">${downloadIcon}<span>Download</span></a>
    </div>
  </div>`;

  const img = viewer.querySelector(".viewerImg");
  const dlTop = viewer.querySelector(".viewerDownload");
  const dlFoot = viewer.querySelector(".viewerFootActions a.primary");
  const caption = viewer.querySelector(".viewerCaption");
  const zoomLabel = viewer.querySelector(".zoomLevel");
  const resetBtn = viewer.querySelector(".resetZoom");
  const badgeEl = viewer.querySelector(".viewerBadge");

  const applyZoom = (next) => {
    zoom = Math.max(1, Math.min(3, Math.round(next * 4) / 4));
    if (img) {
      img.style.transform = zoom === 1 ? "" : `scale(${zoom})`;
      img.classList.toggle("isZoomed", zoom > 1);
    }
    if (zoomLabel) zoomLabel.textContent = Math.round(zoom * 100) + "%";
    if (resetBtn) resetBtn.hidden = zoom === 1;
  };

  const setSlide = (idx) => {
    if (!isGallery) return;
    current = (idx + images.length) % images.length;
    applyZoom(1);
    if (img) {
      img.classList.remove("swap");
      img.getBoundingClientRect();
      img.src = activeUrl();
      img.classList.add("swap");
    }
    if (caption) caption.textContent = `Photo ${current + 1} of ${images.length}`;
    if (badgeEl) badgeEl.textContent = `PHOTO ${current + 1} / ${images.length}`;
    if (dlTop) {
      dlTop.href = activeUrl();
      dlTop.download = activeDownloadName();
    }
    if (dlFoot) {
      dlFoot.href = activeUrl();
      dlFoot.download = activeDownloadName();
    }
    viewer.querySelectorAll(".viewerThumb").forEach((b, i) => {
      const active = i === current;
      b.classList.toggle("active", active);
      b.setAttribute("aria-selected", String(active));
      if (active) b.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    });
  };

  viewer.querySelector(".viewerClose").onclick = () => viewer.close();
  viewer.querySelector(".zoomIn")?.addEventListener("click", () => applyZoom(zoom + 0.5));
  viewer.querySelector(".zoomOut")?.addEventListener("click", () => applyZoom(zoom - 0.5));
  resetBtn?.addEventListener("click", () => applyZoom(1));
  img?.addEventListener("dblclick", () => applyZoom(zoom > 1 ? 1 : 2));
  viewer.querySelector(".stageNav.prev")?.addEventListener("click", () => setSlide(current - 1));
  viewer.querySelector(".stageNav.next")?.addEventListener("click", () => setSlide(current + 1));
  viewer.querySelectorAll(".viewerThumb").forEach((b) =>
    b.addEventListener("click", () => setSlide(Number(b.dataset.index))),
  );
  // Click on backdrop outside viewer card closes it smoothly
  viewer.addEventListener("click", (e) => {
    if (e.target === viewer) viewer.close();
  });
  const onKey = (e) => {
    if (!viewer.open) return;
    if (isGallery && images.length > 1) {
      if (e.key === "ArrowLeft") setSlide(current - 1);
      if (e.key === "ArrowRight") setSlide(current + 1);
    }
    if (!isPdf && (e.key === "+" || e.key === "=")) applyZoom(zoom + 0.5);
    if (!isPdf && e.key === "-") applyZoom(zoom - 0.5);
    if (!isPdf && e.key === "0") applyZoom(1);
  };
  document.addEventListener("keydown", onKey);
  viewer.onclose = () => {
    document.removeEventListener("keydown", onKey);
    viewer.remove();
  };
  viewer.showModal();
  viewer.focus({ preventScroll: true });
}

function openBrochure(mediaId) {
  const data = media.get(mediaId);
  if (!data?.file) return;
  const shop = db.shops.find((x) => x.mediaId === mediaId);
  const isPdf =
    data.fileType === "application/pdf" ||
    /\.pdf$/i.test(data.fileName || "");
  openFileViewer({
    title: shop ? `${shop.name} brochure` : "Shop brochure",
    badge: isPdf ? "PDF BROCHURE" : "BROCHURE IMAGE",
    url: data.file,
    fileName: data.fileName || (isPdf ? "brochure.pdf" : "brochure.jpg"),
    isPdf,
  });
}

function openGallery(mediaId, startIndex = 0) {
  const data = media.get(mediaId);
  if (!data?.images?.length) return;
  const shop = db.shops.find((x) => x.mediaId === mediaId);
  openFileViewer({
    title: shop ? shop.name : "Issue photos",
    badge: `PHOTO ${startIndex + 1} / ${data.images.length}`,
    images: data.images,
    startIndex,
  });
}
async function loadMedia() {
  const store = await mediaStore();
  return new Promise((resolve, reject) => {
    const r = store.transaction("files").objectStore("files").openCursor();
    r.onerror = () => reject(r.error);
    r.onsuccess = () => {
      const c = r.result;
      if (!c) return resolve();
      expose(c.key, c.value);
      c.continue();
    };
  });
}
async function filesFor(f, existing) {
  const images = [...f.photoDraft],
    file = f.querySelector(".brochure")?.files[0];
  if (images.length > 5)
    throw new Error("You can upload up to 5 shop photos.");
  for (const img of images) {
    if (!["image/png", "image/jpeg", "image/webp"].includes(img.type))
      throw new Error("Shop photos must be PNG, JPG, or WebP images.");
    if (img.size > 5242880)
      throw new Error(`"${img.name}" is larger than 5 MB. Choose a smaller photo.`);
  }
  if (file) {
    if (
      !["application/pdf", "image/png", "image/jpeg", "image/webp"].includes(
        file.type,
      )
    )
      throw new Error("The brochure must be a PDF, PNG, JPG, or WebP file.");
    if (file.size > 5242880)
      throw new Error("The brochure file must be 5 MB or smaller.");
  }

  const previous = existing && media.get(existing);
  const newImages = images;
  if (!file && previous && images.length===previous.raw.images.length && images.every((img,i)=>img===previous.raw.images[i]))return existing;
  if (!images.length && !file && !previous?.raw.file)return;
  const newFile = file || previous?.raw.file;
  const id =
      crypto.randomUUID?.() ??
      Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) =>
        b.toString(16).padStart(2, "0"),
      ).join(""),
    store = await mediaStore();
  await new Promise((ok, no) => {
    const tx = store.transaction("files", "readwrite");
    tx.objectStore("files").put({ images: newImages, file: newFile }, id);
    tx.oncomplete = ok;
    tx.onabort = () => no(tx.error);
  });
  expose(id, { images: newImages, file: newFile });
  return id;
}
async function shopNext(f) {
  if (f.dataset.busy) return;
  const v = values(f);
  if (!v) return;
  try {
    f.dataset.busy = "1";
    const mediaId = await filesFor(f);
    draft.shop = {
      qr: f.querySelector("#qrPreview img")?.src || "",
      mediaId,
      name: v.business,
      cat: +v.category + 1,
      desc: v.description,
      schedule: validateHours(f.querySelector(".hours")),
      hours: scheduleLabel(validateHours(f.querySelector(".hours"))),
      radius: +v.radius,
      open: true,
      x: 0,
      y: 0,
      rating: 0,
      member: uid(),
    };
    pickAddress(null, (a) => {
      draft.shop.address = a;
      draft.shop.area = a.area;
      finish();
    });
  } catch (e) {
    failure(
      e instanceof TypeError || e instanceof DOMException
        ? new Error(
            "Couldn’t save the upload on this device. Check browser storage or try a smaller file.",
          )
        : e,
    );
  } finally {
    delete f.dataset.busy;
  }
}
function finish() {
  db.members ??= {};
  db.members[uid()] ??= {};
  if (role) db.shops.push(draft.shop);
  db.members[uid()][role] = {
    name: draft.name,
    email: draft.email,
    address: draft.address,
    area: draft.shop?.area,
    saved: [],
  };
  dlg.oncancel = null;
  save();
  enter(role);
  if (role) shopApproval(draft.shop.name);
}
function extras(s) {
  const data = media.get(s.mediaId);
  const isPdf =
    data?.fileType === "application/pdf" ||
    /\.pdf$/i.test(data?.fileName || "");
  const size = formatFileSize(data?.fileSize);
  const safeId = esc(s.mediaId || "");
  return (
    (data?.images.length > 1
      ? "<div class=gallery>" +
        data.images
          .map(
            (url, i) =>
              `<button type="button" class="galleryThumb" aria-label="View photo ${i + 1}" onclick="openGallery('${safeId}',${i})"><img src="${url}" alt="Shop photo ${i + 1}"></button>`,
          )
          .join("") +
        "</div>"
      : "") +
    (data?.file
      ? `<button type="button" class="brochureBtn" onclick="openBrochure('${safeId}')">
          <span class="brochureIcon">${docIcon}</span>
          <span class="brochureCopy">
            <strong>View brochure</strong>
            <small>${isPdf ? "PDF" : "Image"}${size ? " · " + size : ""} · Opens here</small>
          </span>
          <span class="brochureArrow" aria-hidden="true">${nextIcon}</span>
        </button>`
      : "") +
    (s.hours ? "<p>" + esc(s.hours) + "</p>" : "") +
    (s.address ? "<p>" + esc(addressText(s.address)) + "</p>" : "")
  );
}
function pickAddress(initial, done) {
  const box = document.createElement("dialog");
  box.className = "picker";
  box.tabIndex = -1;
  document.body.append(box);
  let pin = initial?.pin || centers[db.area];
  box.innerHTML = `<div class="between pickerHead"><button type=button class=iconBtn aria-label="Back">${backIcon}</button><h2>Pin your location</h2></div>
 <div class=stack><div class="row placeSearch"><input type=search class=findPlace aria-label="Search street or landmark" placeholder="Street, area or landmark" maxlength=130><button class=findButton>Search</button></div><div class=matches aria-live=polite></div>
 <div class=mapToolbar><select aria-label="Jump to neighborhood"><option value="">Jump to area</option>${options(areas, -1)}</select><button type=button class=soft>${icon("map-pin")}Locate me</button></div>
 <div class=canvas><div id=streetMap></div><div class=marker>${icon("map-pin")}</div><span class=pinHint>Move map to adjust</span></div>
 <small class=position aria-live=polite></small><small class=mapError role=status></small>
 <button class=primary>Use this pin</button><button type=button class="plain manual">Enter address for this pin manually</button></div>
 <form hidden><p class=chosen></p><button type=button class=soft>Change pin</button>
 <label>Flat, house or shop number<input required name=unit maxlength=80 placeholder="Flat 204, Lotus Apartments"></label>
 <label>Street and locality<input name=street required maxlength=130 placeholder="100 Feet Road, Indiranagar"></label>
 <label>Landmark (optional)<input name=landmark maxlength=80 placeholder="Near the metro station"></label>
 <label>Postal code<input name=post inputmode=numeric required maxlength=6 pattern="[1-9][0-9]{5}" placeholder="560038"></label>
 <button class=primary>Save address</button></form>`;
  const get = (s) => box.querySelector(s),
    form = get("form"),
    step = get(".stack");
  box.showModal();
  box.focus({ preventScroll: true });
  const map = L.map(get("#streetMap"), {
    zoomControl: true,
    attributionControl: true,
  }).setView(pin, 16);
  map.attributionControl.setPrefix(false);
  const tiles = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution:
      '© <a target="_blank" rel="noopener" href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(map);
  tiles.on(
    "tileerror",
    () =>
      (get(".mapError").textContent =
        "Map tiles unavailable. Retry online or use Locate me."),
  );
  let timer,
    generation = 0,
    lastKey = "",
    selected;
  const position = get(".position"),
    search = get(".findPlace"),
    matches = get(".matches");
  const fields = form.elements,
    cache = new Map(),
    confirmPin = get(".stack .primary");
  const label = (p) =>
    [
      ...new Set(
        [
          p.name,
          p.street,
          p.locality || p.district,
          p.city || p.county,
          p.postcode,
        ].filter(Boolean),
      ),
    ].join(", ");
  async function lookup(params) {
    const direct = new URL(params.q ? "https://photon.komoot.io/api/" : "https://photon.komoot.io/reverse");
    direct.search = new URLSearchParams({...params, lang:"en", ...(params.q ? {limit:5,countrycode:"IN"} : {})});
    for(const url of [direct, "/api/place?"+new URLSearchParams(params)]){
      try {
        const response=await fetch(url,{signal:AbortSignal.timeout(3500),referrerPolicy:"no-referrer"});
        if(response.ok){
          const {features}=await response.json();
          if(Array.isArray(features))return features;
        }
      } catch {}
    }
    throw Error("Address lookup unavailable");
  }
  const locate=get(".mapToolbar button");
  let gps=0;
  function clearLocationStatus(){
    gps++;
    locate.disabled=false;
    locate.removeAttribute("aria-busy");
    get(".mapError").textContent="";
  }
  function update() {
    const p = map.getCenter();
    pin = [p.lat, p.lng];
    const key = pin.map((x) => x.toFixed(5)).join(",");
    if (key === lastKey) return;
    const first = !lastKey;
    if(!first)clearLocationStatus();
    lastKey = key;
    const id = ++generation;
    clearTimeout(timer);
    if (!first) fields.street.value = fields.post.value = "";
    function display(place) {
      confirmPin.disabled = false;
      confirmPin.textContent = "Use this pin";
      if (place) cache.set(key, place);
      const description = place && label(place);
      position.textContent = get(".chosen").textContent =
        description || "Pin selected. Add the street on the next step.";
      if (!place) return;
      const road = place.street || (place.type === "street" ? place.name : "");
      const street = [
        ...new Set(
          [
            road,
            place.locality || place.district,
            place.city || place.county,
          ].filter(Boolean),
        ),
      ].join(", ");
      if (!fields.street.value && street)
        fields.street.value = street.slice(0, 130);
      if (!fields.post.value && /^[1-9]\d{5}$/.test(place.postcode))
        fields.post.value = place.postcode;
    }
    if (selected) {
      display(selected);
      selected = null;
      return;
    }
    if (cache.has(key)) {
      display(cache.get(key));
      return;
    }
    confirmPin.disabled = true;
    confirmPin.textContent = "Finding address…";
    position.textContent = "Finding the nearest street…";
    timer = setTimeout(async () => {
      try {
        const results = await lookup({ lat: p.lat, lon: p.lng });
        if (id === generation) display(results[0]?.properties);
      } catch {
        if (id === generation) display(null);
      }
    }, 420);
  }
  let queryId = 0;
  async function find() {
    const q = search.value.trim();
    if (q.length < 3) {
      matches.textContent = "Enter at least three letters.";
      return;
    }
    const id = ++queryId;
    matches.textContent = "Searching…";
    try {
      const results = await lookup({ q, lat: pin[0], lon: pin[1] });
      if (id !== queryId) return;
      matches.textContent = results.length
        ? ""
        : "No matches. Try the street and city.";
      for (const { geometry, properties } of results) {
        const option = document.createElement("button");
        option.textContent = label(properties);
        option.onclick = () => {
          matches.replaceChildren();
          search.value = "";
          selected = properties;
          lastKey = "search";
          map.setView([...geometry.coordinates].reverse(), 18, {
            animate: false,
          });
          update();
        };
        matches.append(option);
      }
    } catch {
      if (id === queryId)
        matches.textContent =
          "Search unavailable. Move the pin or enter your address manually.";
    }
  }
  get(".findButton").onclick = () => {clearLocationStatus();find()};
  search.oninput = () => {
    queryId++;
    matches.replaceChildren();
  };
  search.onkeydown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      find();
    }
  };
  map.on("moveend", update);
  update();
  map.on("click", (e) =>
    map.setView(e.latlng, map.getZoom(), { animate: false }),
  );
  get("select").onchange = (e) => {
    if (e.target.value !== "")
      map.setView(centers[+e.target.value], 16, { animate: false });
  };
  locate.onclick = () => {
    clearLocationStatus();
    const request=++gps;
    const notice=get(".mapError");
    const fail=err=>{
      if(request!==gps||!box.open||step.hidden)return;
      clearLocationStatus();
      notice.textContent=err?.code===1
        ? "Location access is off. Allow it in your browser or move the pin."
        : "Couldn’t locate you. Search for a street or move the pin.";
    };
    if(!navigator.geolocation)return fail();
    locate.disabled=true;
    locate.setAttribute("aria-busy","true");
    notice.textContent="Finding your location…";
    navigator.geolocation.getCurrentPosition(
      ({coords:c})=>{
        if(request!==gps||!box.open||step.hidden)return;
        clearLocationStatus();
        lastKey="gps";
        map.setView([c.latitude,c.longitude],18,{animate:false});
        update();
      },fail,{timeout:10000,maximumAge:60000,enableHighAccuracy:true});
  };
  for (const el of form.elements)
    if (el.name) el.value = initial?.[el.name] || "";
  get(".pickerHead .iconBtn").onclick = () => box.close();
  get(".stack .primary").onclick = () => {
    clearLocationStatus();
    map.stop();
    get(".chosen").textContent = get(".position").textContent;
    step.hidden = true;
    form.hidden = false;
    form.elements.unit.focus();
    box.scrollTop = 0;
  };
  get(".manual").onclick=()=>{
    generation++;clearTimeout(timer);
    confirmPin.disabled=false;confirmPin.textContent="Use this pin";
    position.textContent="Enter the address for your selected pin.";
    confirmPin.click();
  };
  get("form button.soft").onclick = () => {
    form.hidden = true;
    step.hidden = false;
    map.invalidateSize();
    lastKey="";update();
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    const v = values(form);
    if (!v) return;
    box.close();
    done({ ...v, pin, area: closest(pin) });
  };
  box.onclose = () => {
    generation++;
    queryId++;
    clearTimeout(timer);
    map.remove();
    box.remove();
  };
}
function chooseHome() {
  pickAddress(home(), (a) => {
    if (customer()){addresses();customer().address = a;customer().area=a.area;addresses();}
    else db.home = a;
    db.area = a.area;
    save();
    reset();
  });
}
function changeShopPin(i) {
  const s = shopAt(i);
  pickAddress(s.address, (a) => {
    s.address = a;
    s.area = a.area;
    save();
    go(page === 3 ? 3 : 0);
  });
}
function orderPin() {
  pickAddress(home(), (a) => {
    $("#address").value = addressText(a);
    $("#address").dataset.pin = a.pin.join(",");
  });
}

const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
function hoursPicker(s = {}) {
  const h = s.schedule || {};
  return `<fieldset class=hours><legend>Opening hours</legend>
 <div class=week>${weekdays.map((day, i) => `<button type=button aria-pressed="${!!h.days?.includes(i)}" onclick="toggleDay(this)">${day}</button>`).join("")}</div>
 <div class=times><label>Start time<input type=time step=60 value="${h.start || ""}" oninput="validateHours(this.closest('fieldset'))"></label>
 <label>End time<input type=time step=60 value="${h.end || ""}" oninput="validateHours(this.closest('fieldset'))"></label></div>
 <small aria-live=polite>${h ? hoursHint(h) : ""}</small>
 ${!s.schedule && s.hours ? "<small>Current hours · " + esc(s.hours) + "</small>" : ""}</fieldset>`;
}
function hoursHint(h) {
  if (!h.days?.length) return "Select the days you open. Times are in IST.";
  return (
    "IST · " +
    (h.end < h.start
      ? "Closes the following day"
      : "Same hours for each selected day")
  );
}
function toggleDay(button) {
  button.setAttribute(
    "aria-pressed",
    button.getAttribute("aria-pressed") !== "true",
  );
  validateHours(button.closest("fieldset"));
}
function validateHours(box) {
  const days = [...box.querySelectorAll("button")].flatMap((b, i) =>
    b.getAttribute("aria-pressed") === "true" ? [i] : [],
  );
  const [a, b] = box.querySelectorAll("input");
  const start = a.value,
    end = b.value;
  const active = !!(days.length || start || end);
  a.required = b.required = active;
  a.setCustomValidity(
    active && !days.length
      ? "Select at least one opening day before setting hours."
      : active && !start
        ? "Choose an opening start time."
        : "",
  );
  b.setCustomValidity(
    active && !end
      ? "Choose a closing end time."
      : start && start === end
        ? "Closing time must be different from opening time."
        : "",
  );
  const h = { days, start, end };
  box.querySelector("small").textContent =
    a.validationMessage && !days.length
      ? a.validationMessage
      : start && start === end
        ? b.validationMessage
        : hoursHint(h);
  return active ? h : null;
}
function scheduleLabel(h) {
  return h
    ? (h.days.length === 7
        ? "Every day"
        : h.days.map((i) => weekdays[i]).join(", ")) +
        " · " +
        h.start +
        "–" +
        h.end +
        (h.end < h.start ? " (next day)" : "") +
        " IST"
    : "";
}
function isOpen(s, now = new Date()) {
  if (!s.open || !s.schedule) return s.open;
  const { days, start, end } = s.schedule;
  const ist = new Date(now.getTime() + 330 * 60000);
  const day = (ist.getUTCDay() + 6) % 7,
    time = ist.toISOString().slice(11, 16);
  return start < end
    ? days.includes(day) && time >= start && time < end
    : (days.includes(day) && time >= start) ||
        (days.includes((day + 6) % 7) && time < end);
}
