const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const p = await browser.newPage({
      viewport: { width: 390, height: 844 },
      reducedMotion: "reduce",
    });
    p.setDefaultTimeout(8500);
    p.on("pageerror", console.error);
    await p.goto(process.env.LOOP_URL || "http://127.0.0.1:4178");
    await p.waitForSelector(".card");
    assert((await p.locator(".card").count()) < 30);
    await p.locator(".moreShops").scrollIntoViewIfNeeded();
    await p.waitForFunction(
      () => document.querySelectorAll(".card").length > 8,
    );
    await p.locator(".card .title").nth(9).click();
    await p.waitForSelector(".shopFront");
    const name = await p.innerText(".shopFront h1");
    await p.reload();
    await p.waitForSelector(".shopFront");
    assert.equal(await p.innerText(".shopFront h1"), name);
    await p.click(".shopTrail button");
    await p.waitForSelector(".grid .card");
    await p.evaluate(() => details(0));
    await p.evaluate(() =>
      details(db.shops.findIndex((s) => s.name === "Well Street")),
    );
    const images = await p.evaluate(() =>
      db.shops
        .filter((s) => branch(s) && !s.format)
        .flatMap((shop) =>
          menuFor(shop).map((item) => itemPhoto(shop, item.label)),
        ),
    );
    for (const url of new Set(images)) {
      assert.match(url, /^assets\/item-[a-z0-9-]+\.jpg$/);
      assert(
        require("node:fs").statSync(require("node:path").join(__dirname, url))
          .size > 0,
        url,
      );
    }
    await p
      .locator(".product img")
      .first()
      .evaluate((img) => img.decode());
    await p.fill(".menuFind input", "gauze");
    assert.equal(await p.locator(".product:visible").count(), 1);
    await p.click(".product:visible button:last-child");
    assert.match(await p.innerText("#review"), /₹40/);
    await p.fill(".menuFind input", "");
    await p.screenshot({ path: "/tmp/shopPhone.png" });
    for (const width of [320, 390, 768, 1320]) {
      await p.setViewportSize({ width, height: 844 });
      const columns = await p
        .locator(".menuItems")
        .evaluate(
          (grid) =>
            getComputedStyle(grid).gridTemplateColumns.split(" ").length,
        );
      assert.equal(columns, width < 500 ? 2 : 4);
      assert(
        await p.evaluate(() => document.body.scrollWidth <= innerWidth),
        "overflow " + width,
      );
    }
    await p.setViewportSize({ width: 390, height: 844 });
    await p.setViewportSize({ width: 1280, height: 840 });
    await p.screenshot({ path: "/tmp/shopWide.png" });
    await p.setViewportSize({ width: 390, height: 844 });
    await p.evaluate(() => pickAddress(null, () => {}));
    await p.waitForSelector("#streetMap");
    await p.waitForFunction(
      () => !document.querySelector(".picker .stack .primary").disabled,
    );
    console.log(await p.innerText(".position"));
    await p.screenshot({ path: "/tmp/ll-newmap.png" });
    await p.click(".mapToolbar button");
    await p.waitForTimeout(300);
    await p.locator("#streetMap").click({ position: { x: 90, y: 90 } });
    await p.waitForFunction(
      () => !document.querySelector(".mapError").textContent,
    );
    await p.click(".manual");
    await p.waitForSelector(".picker [name=street]");
    console.log("Paging, routing, sizing and map recovery passed");
  } finally {
    await browser.close();
  }
})();
