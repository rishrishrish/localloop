const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
    p.setDefaultTimeout(4500);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto("file://" + __dirname + "/index.html");
    await require("./offline-member.cjs")(p);
    await p.evaluate(() => {
      account.phone = "demo:9876543210";
      editProfile();
    });
    await p.fill("[name=name]", "Dev");
    await p.click("dialog form button.primary");
    assert.equal(await p.evaluate(() => me), "Dev");
    await p.evaluate(() => {
      const a = { street: "Test Street", area: 0, pin: [12, 77] };
      customer().address = a;
      addresses();
      customer().address = { ...a, street: "Other Street" };
      addressBook();
      forgetPlace(0);
      selectPlace(0);
      details(1);
    });
    assert.equal(await p.evaluate(() => home().street), "Test Street");
    await p.locator(".quantity button:last-child").first().dblclick();
    const price = await p.evaluate(
      () => 2 * Number($(".quantity").dataset.price),
    );
    await p.evaluate(() => {
      dlg.close();
      basket = [];
      details(1);
    });
    assert.equal(await p.locator(".quantity output").first().innerText(), "2");
    await p.click("#review");
    assert.equal(Number(await p.inputValue("[name=amount]")), price);
    await p.selectOption("[name=slot]", { index: 1 });
    await p.click(".orderForm button.primary");
    await p.click("text=Simulate acceptance");
    await p.click("text=Simulate delivery");
    await p.click("text=Mark complete");
    assert.equal(await p.evaluate(() => db.threads[idx].state), 3);
    await p.evaluate(() => reorder(idx));
    assert.match(await p.inputValue("#detail"), /^2 × /);
    assert.equal(await p.inputValue("[name=amount]"), "");
    assert.deepEqual(errors, []);
    console.log("Profile, addresses, basket, fulfilment and reorder passed");
  } finally {
    await browser.close();
  }
})();
