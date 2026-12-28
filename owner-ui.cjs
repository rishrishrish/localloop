const { chromium } = require("playwright"),
  assert = require("assert");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    const p = await b.newPage({ viewport: { width: 1300, height: 860 } });
    p.setDefaultTimeout(3000);
    p.on("pageerror", console.error);
    await p.goto("file://" + __dirname + "/index.html");
    await require("./offline-member.cjs")(p);
    const click = (name) =>
      p.getByRole("button", { name, exact: true }).first().click();
    await click("Business");
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: "/tmp/ownerwide.png" });
    await click("Items & prices");
    await p.fill('[aria-label="Item or service"]', "Mangoes");
    await p.fill('[aria-label="Price in rupees"]', "240");
    await click("Save prices");
    await click("Pause orders");
    await click("Customer");
    await click("Chat");
    await click("Send order details");
    await click("Got it");
    await click("Business");
    await click("Resume orders");
    for (const width of [390, 320, 768, 1260]) {
      await p.setViewportSize({ width, height: 845 });
      for (const label of ["Dashboard", "Listings", "Enquiries", "Bookings"]) {
        await p
          .locator("nav")
          .getByRole("button", { name: label, exact: true })
          .click();
        if (width === 390)
          await p.screenshot({ path: "/tmp/owner" + label + ".png" });
        console.log(
          width,
          label,
          await p.evaluate(() => document.body.scrollWidth),
        );
      }
    }
    await click("Customer");
    await click("Fresh Basket");
    await p.getByText("Mangoes", { exact: false }).first().waitFor();
  } finally {
    await b.close();
  }
})();
