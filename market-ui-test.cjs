const { chromium } = require("playwright"),
  assert = require("node:assert");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    const p = await b.newPage({ viewport: { width: 390, height: 840 } });
    p.setDefaultTimeout(3000);
    p.on("pageerror", console.error);
    await p.goto("file://" + __dirname + "/index.html");
    await p.waitForSelector(".card");
    for (const i of [0, 1, 2, 3, 4]) {
      await p.evaluate((i) => {
        if (i === 4) {
          db.home = { pin: [14, 80], area: 3 };
          reset();
        } else quickArea(i);
      }, i);
      await p.waitForSelector(".card");
      assert.equal(await p.evaluate(() => computeResultsList().length), 30);
      assert((await p.locator(".card").count()) < 30);
    }
    await p.reload();
    await p.waitForSelector(".card");
    assert.equal(await p.evaluate(() => computeResultsList().length), 30);
    assert((await p.locator(".card").count()) < 30);
    assert(
      await p.evaluate(async () => {
        await Promise.all(
          [...document.images].map((i) => {
            i.loading = "eager";
            return i.decode();
          }),
        );
        return document.body.scrollWidth <= 390;
      }),
    );
    await p.fill("input[type=search]", "bananas");
    await p.click("button.title");
    await p.click('[aria-label^="Add Bananas"]');
    await p.click("#review");
    await p.getByText("Create an account", { exact: true }).waitFor();
    console.log("market ok");
  } finally {
    await b.close();
  }
})();
