// Offline UI tests only. Actual phone verification runs in signup-test and gate.
module.exports = async function member(page) {
  await page.waitForSelector("nav");
  await page.evaluate(() => {
    account = { id: "offline-test" };
    db.members = { [uid()]: [{ name: "Aanya", saved: [] }, { name: "Mira" }] };
    db.shops[0].member = uid();
    save();
    enter(0);
  });
};
