import { expect, test } from "@playwright/test";
import { site } from "../lib/site";
import { openWorld, worlds } from "./helpers";

test.describe("split screen and world switching", () => {
  test("starts on the split screen with both worlds on offer", async ({ page }) => {
    await page.goto("/");

    await expect(page.locator(".stage")).toHaveAttribute("data-world", "split");
    await expect(page.getByText(worlds.js.enter)).toBeVisible();
    await expect(page.getByText(worlds.cs.enter)).toBeVisible();
  });

  test("enters the JS world from the split screen", async ({ page }) => {
    await page.goto("/");
    await page.getByText(worlds.js.enter).click();

    await expect(page.locator(".stage")).toHaveAttribute("data-world", "js");
    await expect(page).toHaveURL(/#js$/);
    await expect(page.locator(".panel-js")).toContainClass("is-active");
    await expect(page.locator(".panel-cs")).toHaveAttribute("inert", "");
  });

  test("enters the C# world from the split screen", async ({ page }) => {
    await page.goto("/");
    await page.getByText(worlds.cs.enter).click();

    await expect(page.locator(".stage")).toHaveAttribute("data-world", "cs");
    await expect(page).toHaveURL(/#csharp$/);
    await expect(page.locator(".panel-cs")).toContainClass("is-active");
  });

  test("a link with a hash opens that world directly", async ({ page }) => {
    const panel = await openWorld(page, "cs");

    await expect(panel.getByRole("heading", { level: 1 })).toContainText(worlds.cs.name);
  });

  test("the toggle switches worlds and the name goes back to the split screen", async ({ page }) => {
    const js = await openWorld(page, "js");

    await js.getByRole("group", { name: "Switch world" }).getByRole("button", { name: "C#" }).click();
    await expect(page.locator(".stage")).toHaveAttribute("data-world", "cs");
    await expect(page).toHaveURL(/#csharp$/);

    const cs = page.locator(".panel-cs");
    await cs.getByRole("group", { name: "Switch world" }).getByRole("button", { name: "JS" }).click();
    await expect(page.locator(".stage")).toHaveAttribute("data-world", "js");

    await js.getByRole("button", { name: "Back to the split screen" }).click();
    await expect(page.locator(".stage")).toHaveAttribute("data-world", "split");
    await expect(page).not.toHaveURL(/#/);
  });

  test("each world shows the name, role and its own headline", async ({ page }) => {
    for (const world of ["js", "cs"] as const) {
      const panel = await openWorld(page, world);

      await expect(panel.getByText(`${site.name} · ${site.role}`).first()).toBeVisible();
      await expect(panel.getByRole("heading", { level: 1 })).toContainText(worlds[world].headline);
    }
  });

  test("the section menu scrolls to its section", async ({ page, isMobile }) => {
    test.skip(isMobile, "The section menu is hidden on small screens");
    const panel = await openWorld(page, "js");

    for (const [label, section] of [
      ["Apps", "apps"],
      ["GitHub", "github"],
      ["Contact", "contact"],
      ["About", "about"],
    ]) {
      await panel.getByRole("navigation", { name: "Sections" }).getByRole("button", { name: label }).click();
      await expect(panel.locator(`[data-section="${section}"] h2`)).toBeInViewport();
    }
  });
});
