const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    const p = await b.newPage({
      viewport: { width: 390, height: 844 },
      reducedMotion: "reduce",
    });
    p.setDefaultTimeout(4000);
    p.on("pageerror", (e) => console.error(e));
    const click = (name) =>
      p.getByRole("button", { name, exact: true }).first().click();
    await p.goto("file://" + __dirname + "/index.html");
    const login = require("./offline-member.cjs");
    await login(p);
    await p.evaluate(() => {
      switchMode();
      edit(0);
    });
    await p.setInputFiles(".photos", [
      "assets/1.jpg",
      "assets/2.jpg",
      "assets/3.jpg",
    ]);
    await click("Save changes");
    await p.waitForSelector("dialog[open]", { state: "hidden" });
    await p.reload();
    await login(p);
    await p.evaluate(() => {
      switchMode();
      edit(0);
    });
    assert.equal(await p.locator(".photoTray img").count(), 3);
    await p.locator(".photoTray").scrollIntoViewIfNeeded();
    await p.screenshot({ path: "/tmp/issue-gallery.png" });
    await click("Remove photo 2");
    await p.setInputFiles(".photos", "assets/4.jpg");
    const tiles = p.locator(".photoTray>div");
    await tiles.last().dragTo(tiles.first());
    assert.deepEqual(
      await p.evaluate(() =>
        dlg.querySelector("form").photoDraft.map((f) => f.name),
      ),
      ["4.jpg", "1.jpg", "3.jpg"],
    );
    await click("Save changes");
    await p.waitForSelector("dialog[open]", { state: "hidden" });
    await p.evaluate(() => {
      switchMode();
      connect(0);
      db.threads[idx].state = 3;
      inbox();
    });
    await click("Raise an issue");
    await p.fill("textarea[name=description]", "One item missing");
    await click("Send to shop");
    await p.getByText(/Add at least one photo/).waitFor();
    await p.setInputFiles(".photos", "assets/2.jpg");
    await click("Send to shop");
    await p.locator(".issueCard").waitFor();
    await p.reload();
    await login(p);
    await p.evaluate(() => {
      switchMode();
      go(1);
    });
    await click("Issues");
    await p.locator(".issueCard img").waitFor();
    await p.screenshot({ path: "/tmp/issue-owner.png" });
    await p.fill("#msg", "Can we bring it at noon?");
    await click("Send");
    await p.evaluate(() => {
      switchMode();
      go(1);
    });
    await p
      .locator(".log")
      .getByText("Can we bring it at noon?", { exact: true })
      .first()
      .waitFor();
    await p.fill("#msg", "Yes please");
    await click("Send");
    await p.evaluate(() => {
      switchMode();
      go(1);
    });
    await click("Resolve issue");
    await p.fill("[name=note]", "Delivered at noon");
    await click("Mark as resolved");
    await p.evaluate(() => {
      switchMode();
      go(1);
    });
    await p.locator(".issueCard").getByText("Delivered at noon").waitFor();
    assert.equal(await p.locator("#msg").count(), 0);
    assert.equal(
      await p.evaluate(() => media.get(shopAt(0).mediaId).raw.images[0].name),
      "4.jpg",
    );
    console.log("Gallery, reload, issue, follow-up and resolution passed");
  } finally {
    await b.close();
  }
})();
