import { chromium } from "playwright";
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({
  viewport: { width: Number(process.env.WIDTH) || 1366, height: 840 },
});
page.on("pageerror", console.error);
page.on("console", (m) => {
  if (m.type() !== "log") console.log(m.text().slice(0, 240));
});
await page.goto("http://127.0.0.1:3100");
await page.locator(".gone").waitFor({ state: "attached" });
for (const id of [
  "home",
  "artist",
  "sound",
  "press",
  "live",
  "archive",
  "shows",
  "booking",
]) {
  await page
    .locator("#" + id)
    .evaluate((s) => s.scrollIntoView({ behavior: "instant" }));
  await page.waitForTimeout(id === "sound" ? 2000 : 1300);

  await page.screenshot({
    path: "test-results/" + (process.env.WIDTH || "") + id + ".jpg",
  });
}
await browser.close();
