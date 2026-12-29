// A form owns its photo draft until it is saved or dismissed.
function photoEditor(form, initial = []) {
  const input = form.querySelector(".photos"),
    gallery = form.querySelector(".gallery");
  const photos = (form.photoDraft = [...initial]);
  const error = form.querySelector(".photoError");
  let urls = [];
  function release() {
    urls.forEach((url) => URL.revokeObjectURL(url));
    urls = [];
  }
  dlg.addEventListener("close", release, { once: true });
  function move(i, j) {
    if (j < 0 || j >= photos.length || i === j) return;
    photos.splice(j, 0, ...photos.splice(i, 1));
    draw();
    gallery.children[j].querySelector(".grip").focus({ preventScroll: true });
  }
  function draw() {
    release();
    gallery.replaceChildren();
    photos.forEach((photo, i) => {
      const tile = document.createElement("div"),
        url = URL.createObjectURL(photo);
      urls.push(url);
      tile.innerHTML = `<img draggable=false alt="Photo ${i + 1}" src="${url}">
        <button type=button aria-label="Remove photo ${i + 1}" class=removePhoto>×</button>
        <button type=button class=grip aria-label="Move photo ${i + 1} with arrow keys" aria-keyshortcuts="ArrowLeft ArrowRight">
        <svg viewBox="0 0 14 16" width="14" height="16" aria-hidden=true>${[3, 8, 13].map((y) => `<circle cx="4" cy="${y}" r="1.5"/><circle cx="10" cy="${y}" r="1.5"/>`).join("")}</svg>${!i && !form.classList.contains("issueForm") ? "Cover" : i + 1}</button>`;
      gallery.append(tile);
      tile.querySelector(".removePhoto").onclick = () => {
        photos.splice(i, 1);
        error.textContent = "";
        draw();
      };
      const grip = tile.querySelector(".grip");
      grip.onkeydown = (e) => {
        if (!["ArrowRight", "ArrowLeft"].includes(e.key)) return;
        e.preventDefault();
        move(i, i + (e.key === "ArrowRight" ? 1 : -1));
      };
      tile.onpointerdown = (e) => {
        if (!e.isPrimary || e.button !== 0 || e.target.closest(".removePhoto"))
          return;
        tile.setPointerCapture(e.pointerId);
        tile.classList.add("dragging");
        let target = i;
        const rects = Array.from(gallery.children, (x) =>
          x.getBoundingClientRect(),
        );
        tile.onpointermove = (ev) => {
          tile.style.transform = `translate(${ev.clientX - e.clientX}px,${ev.clientY - e.clientY}px)`;
          const j = rects.findIndex(
            (r) =>
              ev.clientX >= r.left &&
              ev.clientX <= r.right &&
              ev.clientY >= r.top &&
              ev.clientY <= r.bottom,
          );
          if (j >= 0) target = j;
          Array.from(gallery.children).forEach((el, k) =>
            el.classList.toggle("dropHere", k === target && k !== i),
          );
        };
        tile.onlostpointercapture = () => {
          tile.onpointermove = null;
          tile.style.transform = "";
          tile.classList.remove("dragging");
          gallery.querySelector(".dropHere")?.classList.remove("dropHere");
        };
        tile.onpointerup = () => move(i, target);
      };
    });
    form.querySelector(".photoHelp").hidden = !photos.length;
  }
  input.onchange = () => {
    const files = Array.from(input.files);
    input.value = "";
    error.textContent = "";
    if (files.length + photos.length > 5)
      error.textContent =
        "Choose up to five photos in total. Remove one to make room.";
    else if (
      files.some(
        (f) =>
          !["image/jpeg", "image/png", "image/webp"].includes(f.type) ||
          f.size > 5242880,
      )
    )
      error.textContent = "Choose JPG, PNG or WebP photos up to 5 MB each.";
    else {
      photos.push(...files);
      draw();
    }
  };
  draw();
}
function photoFields(issue = false, saved = "") {
  return `<label>${issue ? "Photos (required)" : "Shop photos (optional)"}<input type=file accept="image/jpeg,image/png,image/webp" multiple class=photos></label>
 <small>${issue ? "1–5 photos, 5 MB each. Use fictional details only." : "Up to 5 photos, 5 MB each. First photo is the cover."}</small>
 <small class=photoError role=alert></small><div class="gallery photoTray" data-saved="${esc(saved)}"></div>
 <small class=photoHelp hidden>Drag photos to reorder or use the left and right arrow keys.</small>`;
}
const activeIssue = (t) => t?.issues?.find((issue) => !issue.resolved);
function issueBar(t) {
  const issue = activeIssue(t);
  if (issue)
    return `<div class=issueBar>${btn("View issue", "viewIssue()", "plain")}${owner ? btn("Resolve issue", "resolveIssue()", "soft") : "<small>Awaiting resolution · AI demo</small>"}</div>`;
  return owner
    ? ""
    : `<div class=issueBar>${btn("Raise an issue", "raiseIssue()", "plain", "message-circle")}</div>`;
}
function issueCard(t, n) {
  const issue = t.issues[n],
    pictures = media.get(issue.mediaId)?.images || [];
  return `<article class=issueCard data-ticket="${n}">
 <strong>Issue #${n + 1} · ${issue.resolved ? "Resolved" : "Open"}</strong>
 <p>${esc(issue.description)}</p>
 <div>${pictures.map((url, i) => `<button aria-label="View evidence ${i + 1}" onclick="openGallery('${issue.mediaId}',${i})"><img src="${url}" alt=""></button>`).join("") || "Photos unavailable on this device."}</div>
 ${issue.resolved ? `<p>${esc(issue.note || "Resolved by the shop.")}</p>` : owner ? btn("Reply", "focusReply()", "soft") : ""}</article>`;
}
function viewIssue() {
  const log = $(".log"),
    card = Array.from(log.querySelectorAll(".issueCard")).at(-1);
  if (card)
    log.scrollTop +=
      card.getBoundingClientRect().top - log.getBoundingClientRect().top - 10;
}
function raiseIssue() {
  const t = db.threads[idx];
  if (owner || !myChat(t) || activeIssue(t)) return;
  modal(
    "Raise an issue",
    `<form class=issueForm>
 <label>What happened?<textarea required maxlength=1200 name=description placeholder="Tell the shop what went wrong and what would help."></textarea></label>
 ${photoFields(true)}<small>AI replies use your description and follow-up messages. Photos stay on this device.</small><p id=problem role=alert></p><button class=primary>Send to shop</button></form>`,
  );
  const f = dlg.querySelector("form");
  photoEditor(f);
  f.onsubmit = async (e) => {
    e.preventDefault();
    const data = values(f);
    if (!data || activeIssue(t) || f.dataset.busy) return;
    if (!f.photoDraft.length)
      return failure(
        new Error("Add at least one photo so the shop can review the issue."),
      );
    f.dataset.busy = "1";
    f.querySelector(".primary").disabled = true;
    try {
      const mediaId = await filesFor(f);
      if (
        !dlg.open ||
        !f.isConnected ||
        t !== db.threads[idx] ||
        owner ||
        !myChat(t)
      )
        return;
      pending.get(t)?.controller.abort();
      pending.delete(t);
      t.issues ??= [];
      const n =
        t.issues.push({
          mediaId,
          description: data.description,
          created: Date.now(),
        }) - 1;
      t.msg.push([0, "Issue raised", false, "issue", n]);
      try {
        save();
      } catch (err) {
        t.msg.pop();
        t.issues.pop();
        throw err;
      }
      dlg.close();
      inbox();
      ask(t, 0);
    } catch (err) {
      failure(err);
    } finally {
      delete f.dataset.busy;
      f.querySelector(".primary").disabled = false;
    }
  };
}
function resolveIssue() {
  const t = db.threads[idx],
    issue = activeIssue(t);
  if (!owner || !account || !issue || !myShops(shopAt(t.id))) return;
  modal(
    "Resolve issue",
    `<form><p>${esc(issue.description)}</p>
 <label>Resolution note (optional)<textarea name=note maxlength=600 placeholder="What did you agree with the customer?"></textarea></label>
 <p id=problem role=alert></p><button class=primary>Mark as resolved</button></form>`,
  );
  dlg.querySelector("form").onsubmit = (e) => {
    e.preventDefault();
    if (activeIssue(t) !== issue || !owner || !myShops(shopAt(t.id))) return;
    pending.get(t)?.controller.abort();
    pending.delete(t);
    issue.note = e.target.elements.note.value.trim();
    issue.resolved = Date.now();
    t.msg.push([
      2,
      "Issue resolved" + (issue.note ? " · " + issue.note : ""),
      false,
      null,
      "support",
    ]);
    try {
      save();
    } catch (err) {
      delete issue.resolved;
      t.msg.pop();
      return failure(err);
    }
    enquiryGroup = "All";
    dlg.close();
    inbox();
  };
}
function focusReply() {
  const log = $(".log");
  log.scrollTop = log.scrollHeight;
  $("#msg")?.focus();
}
