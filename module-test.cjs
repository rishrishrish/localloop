const { chromium } = require("playwright"),
  assert = require("node:assert");
(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
    p.setDefaultTimeout(11000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    const click = (name) =>
      p.getByRole("button", { name, exact: true }).first().click();
    const fill = (n, v) => p.fill("[name=" + n + "]", v);
    await p.goto(process.env.LOOP_URL || "http://127.0.0.1:4178/");
    const state = await p.evaluate(() =>
      fetch("/api/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      }).then((r) => r.json()),
    );
    assert(!state.live);
    await click("Sign up");
    const number = "98" + String(Date.now()).slice(-8);
    await fill("phone", number);
    await click("Get verification code");
    const code = await p.locator(".sample strong").innerText();
    await fill("code", code);
    await click("Verify & continue");
    await fill("name", "Mira Test");
    await click("Set address later");

    await p.waitForSelector(".navDock");
    for (const tab of await p.locator(".navDock button").all()) {
      await tab.click();
      await p.waitForTimeout(200);
    }
    await p.reload();
    await p.waitForSelector(".navDock");
    console.log(
      await p.innerText("header"),
      await p.innerText("main").then((x) => x.slice(0, 80)),
    );
    assert.equal(await p.evaluate(() => typeof switchMode), "undefined");
    await p.click(".langPick");
    await p.waitForSelector("html[lang=hi] .navDock");
    await p.click('[data-page="0"]');
    await p.waitForSelector(".grid .card");
    await p.screenshot({ path: "/tmp/ll-home-hi.png" });
    await p.fill(".search input", "दूध");
    await p.waitForSelector(".card");
    await p.evaluate(() => details(0));
    await p.fill(".menuFind input", "दूध");
    assert.equal(await p.locator(".product:visible").count(), 1);
    await p.fill(".menuFind input", "Milk");
    assert.equal(await p.locator(".product:visible").count(), 1);

    for (const [name, selector] of [
      ["Asha Tailors", ".plainItems .product"],
      ["Chai Corner", ".menuPoster"],
      ["Maya Flowers", ".justAsk"],
    ]) {
      await p.evaluate(
        (name) => details(db.shops.findIndex((s) => s.name === name)),
        name,
      );
      await p.waitForSelector(selector);
      if (name === "Chai Corner")
        await p.locator(".menuPoster img").evaluate((img) => img.decode());
      if (name === "Asha Tailors") {
        await p.locator(".product button:last-child").first().click();
        assert.match(await p.innerText("#review"), /120/);
      }
      await p.screenshot({ path: "/tmp/" + name.split(" ")[0] + "-hi.png" });
      assert(await p.evaluate(() => document.body.scrollWidth <= innerWidth));
    }

    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})();
