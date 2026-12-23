import { chromium } from "playwright";
import assert from "node:assert/strict";

const browser = await chromium.launch({
  channel: process.env.CHANNEL || "chrome",
});
try {
  for (const width of [1440, 390]) {
    const page = await browser.newPage({
      viewport: { width, height: 844 },
      reducedMotion: "no-preference",
    });
    page.setDefaultTimeout(5000);
    await page.goto(process.env.TEST_URL || "http://127.0.0.1:3100", {
      waitUntil: "domcontentloaded",
    });
    const words = page.locator("h1 .animated-word");
    await page.waitForFunction(() => {
      const [first, second] = document.querySelectorAll("h1 .animated-word");
      return (
        first &&
        second &&
        getComputedStyle(first).transform.startsWith("matrix3d") &&
        Number(getComputedStyle(first).opacity) >
          Number(getComputedStyle(second).opacity)
      );
    });
    assert.equal(await words.count(), 2);
    const settled = (selector, opacity) =>
      page.waitForFunction(
        ([s, value]) => {
          const nodes = [...document.querySelectorAll(s + " .animated-word")];
          return (
            nodes.length &&
            nodes.every((node) => getComputedStyle(node).opacity === value)
          );
        },
        [selector, opacity],
      );
    await settled("h1", "1");
    await page.getByRole("heading", { name: "Nishant Sahu" }).waitFor();

    const jump = (selector) =>
      page
        .locator(selector)
        .first()
        .evaluate((node) =>
          node.scrollIntoView({ behavior: "instant", block: "center" }),
        );
    const scrollTitleTo = (fraction) =>
      page.locator("#artist h2 .reveal-text").evaluate((node, target) => {
        const rect = node.getBoundingClientRect();
        window.scrollBy({
          top: rect.top - innerHeight * target,
          behavior: "instant",
        });
      }, fraction);
    // Check the title's top edge just before the original 96% trigger.
    for (const position of [1.05, 0.98]) {
      await scrollTitleTo(position);
      await page.waitForTimeout(200);
      assert.equal(
        await page
          .locator("#artist .animated-word")
          .first()
          .evaluate((word) => getComputedStyle(word).opacity),
        "0",
      );
    }
    await scrollTitleTo(0.94);
    await settled("#artist h2", "1");
    await jump("h1");
    await settled("#artist h2", "0");
    await jump("#artist h2");
    await settled("#artist h2", "1");
    for (const id of ["live", "shows", "booking"]) {
      await page.evaluate((id) => {
        document.getElementById(id).scrollIntoView({ behavior: "instant" });
      }, id);
      await settled("#" + id + " h2", "1");
    }
    await page.emulateMedia({ reducedMotion: "reduce" });
    const noMotion = () =>
      page.waitForFunction(() =>
        [...document.querySelectorAll(".animated-word")].every(
          (node) =>
            getComputedStyle(node).transform === "none" &&
            getComputedStyle(node).opacity === "1",
        ),
      );
    await noMotion();
    await jump("#sound h2");
    await page.waitForTimeout(220);
    await noMotion();
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.click(".hamb");
    await page.locator(".menu .animated-word").first().waitFor();
    await page.click(".motion");
    await noMotion();
    await page.keyboard.press("Escape");
    await jump("#booking h2");
    await page.waitForTimeout(220);
    await noMotion();
    await page.close();
    console.log("Text motion passed at", width);
  }
} finally {
  await browser.close();
}
