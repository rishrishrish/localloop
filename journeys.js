// Local prototype data is scoped to the active profile and stable shop indices.
function editProfile() {
  const p = profiles()[owner];
  modal(
    "Edit profile",
    `<form onsubmit="event.preventDefault();updateProfile(this)">
 <label>Full name<input name=name required maxlength=70 autocomplete=name value="${esc(p.name)}"></label>
 <label>Email<input name=email type=email autocomplete=email ${owner ? "required" : ""} maxlength=120 value="${esc(p.email || "")}"></label>
 <small>Verified mobile · +91 ${account.phone.slice(-10)}</small>
 <button class=primary>Save profile</button></form>`,
  );
}
function updateProfile(form) {
  const data = values(form);
  if (!data) return;
  Object.assign(profiles()[owner], data);
  me = data.name;
  save();
  dlg.close();
  render();
}
function addresses() {
  const p = customer();
  p.places ??= [];
  if (
    p.address &&
    !p.places.some((a) => addressText(a) === addressText(p.address))
  )
    p.places.unshift(p.address);
  return p.places;
}
function selectPlace(i) {
  const p = customer(),
    a = addresses()[i];
  if (!a) return;
  p.address = a;
  p.area = db.area = a.area;
  save();
  dlg.close();
  reset();
}
function editPlace(i = -1) {
  const list = addresses();
  pickAddress(list[i], (a) => {
    if (i < 0) list.push(a);
    else list[i] = a;
    customer().address=a;selectPlace(i < 0 ? list.length - 1 : i);
  });
}
function forgetPlace(i) {
  const list = addresses(),
    p = customer(),
    [removed] = list.splice(i, 1);
  if (addressText(p.address) === addressText(removed)) delete p.address;
  save();
  render();
  addressBook();
}
function addressBook() {
  const list = addresses();
  modal(
    "Saved addresses",
    list
      .map(
        (
          a,
          i,
        ) => `<section class=placeEntry><strong>${addressText(a) === addressText(home()) ? "Delivering here" : "Address " + (i + 1)}</strong>
 <p>${esc(addressText(a))}</p><div>${btn("Use address", "selectPlace(" + i + ")", "soft") + btn("Edit", "editPlace(" + i + ")", "plain") + btn("Remove", "forgetPlace(" + i + ")", "plain")}</div></section>`,
      )
      .join("") + btn("Add address", "editPlace()", "primary", "map-pin"),
  );
}
function pickSaved(i) {
  if (i === "") return;
  const a = addresses()[i];
  if (!a) return;
  $("#address").value = addressText(a);
  $("#address").dataset.pin = a.pin.join(",");
  $("#address").dispatchEvent(new Event("change", { bubbles: true }));
}
function addressChoices() {
  if (!customer() || !addresses().length) return "";
  return `<label>Saved addresses<select onchange="pickSaved(this.value)"><option value="">Choose a saved address</option>${addresses()
    .map((a, i) => `<option value="${i}">${esc(addressText(a))}</option>`)
    .join("")}</select></label>`;
}
let basketShop = -1;
function baskets() {
  const p = customer() || db;
  return (p.carts ??= {});
}
function restoreCart(i) {
  basketShop = i;
  return menuFor(shopAt(i)).map(
    (item) => baskets()[i]?.find((x) => x.label === item.label)?.qty || 0,
  );
}
function persistCart() {
  const rows = menuFor(shopAt(basketShop))
    .map((item, j) => ({ label: item.label, qty: basket[j] }))
    .filter((x) => x.qty);
  if (rows.length) baskets()[basketShop] = rows;
  else delete baskets()[basketShop];
  save();
  renderCartLink();
}
function renderCartLink() {
  const link = $("#cartLink");
  if (!link) return;
  const count = Object.keys(baskets()).length;
  link.hidden = !count;
  link.textContent = "Baskets (" + count + ")";
}
function cartList() {
  const rows = Object.entries(baskets())
    .map(([id, lines]) => {
      const s = shopAt(id);
      if (!s) return "";
      return `<section class=placeEntry><h3>${esc(s.name)}</h3><p>${lines.map((l) => l.qty + " × " + esc(l.label)).join(", ")}</p>${btn("Review basket", "details(" + id + ")", "soft") + btn("Remove", "clearBasket(" + id + ")", "plain")}</section>`;
    })
    .join("");
  modal("Your baskets", rows || "Your baskets are empty.");
}
function clearBasket(i) {
  delete baskets()[i];
  save();
  renderCartLink();
  cartList();
}
function reorder(i) {
  const t = db.threads[i];
  if (!t?.order || !myChat(t) || owner || ![3, 4].includes(t.state)) return;
  connect(t.id);
  if (db.threads[idx].state || paused(db.threads[idx])) return;
  orderForm(true);
  $("#detail").value = t.order.items;
  $(".draftNote").hidden = false;
  $(".draftNote").textContent =
    "Items copied from " +
    t.order.ref +
    ". Check today’s price and choose a new time.";
}
function demoProgress() {
  const t = db.threads[idx];
  if (owner || !myChat(t) || !branch(shopAt(t.id)) || !t.order) return;
  if (t.state === 5) {
    t.delivery = {
      carrier: "LocalLoop demo rider",
      tracking: "DEMO-" + t.order.ref,
      eta: t.order.slot,
      total: t.order.amount,
    };
    transition(1, true);
  } else if (t.state === 1) {
    t.state = 2;
    t.done = 1;
    t.msg.push([
      2,
      "Demo delivery marked complete by the shop. Confirm receipt to close this booking.",
    ]);
    save();
    inbox();
  }
}
function orderProgress(t) {
  if (!t.order || !t.state) return "";
  const demo = branch(shopAt(t.id)) && !owner;
  const next =
    demo && [5, 1].includes(t.state)
      ? btn(
          t.state === 5 ? "Simulate acceptance" : "Simulate delivery",
          "demoProgress()",
          "soft",
        )
      : "";
  return `<div class=progressLine><small>${esc(t.order.ref)} · ${status(t)}${demo ? " · Demo only" : ""}</small>${next}</div>`;
}
