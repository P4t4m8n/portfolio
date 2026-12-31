import { expect, test } from "@playwright/test";
import { site } from "../lib/site";
import { openWorld } from "./helpers";

test.describe("GitHub section", () => {
  for (const world of ["js", "cs"] as const) {
    test(`shows the profile and a coloured activity map in the ${world} world`, async ({ page }) => {
      const panel = await openWorld(page, world);
      const section = panel.locator('[data-section="github"]');

      await expect(section.getByRole("heading", { level: 2, name: "GitHub activity" })).toBeAttached();

      // The data comes from the GitHub API at render time; skip the details if it was unreachable.
      const profile = section.getByRole("link", { name: `@${site.githubUsername}` });
      test.skip((await profile.count()) === 0, "GitHub data was not available for this render");

      await expect(profile).toHaveAttribute("href", `https://github.com/${site.githubUsername}`);
      await expect(section.getByText("Public repos")).toBeAttached();
      await expect(section.locator(".heatmap .heat").first()).toBeAttached();

      // Five legend steps, each with its own colour.
      const colours = await section
        .locator(".heat-legend .heat")
        .evaluateAll((cells) => cells.map((cell) => getComputedStyle(cell).backgroundColor));
      expect(colours).toHaveLength(5);
      expect(new Set(colours).size).toBe(5);
    });
  }
});

test.describe("contact section", () => {
  test("links to email, GitHub and LinkedIn", async ({ page }) => {
    const panel = await openWorld(page, "js");
    const section = panel.locator('[data-section="contact"]');

    await expect(section.getByRole("link", { name: "Email" })).toHaveAttribute("href", `mailto:${site.email}`);
    await expect(section.getByRole("link", { name: "GitHub" })).toHaveAttribute(
      "href",
      `https://github.com/${site.githubUsername}`,
    );
    await expect(section.getByRole("link", { name: "LinkedIn" })).toHaveAttribute("href", site.linkedin);
  });

  test("offers the CV as a PDF download", async ({ page, request }) => {
    const panel = await openWorld(page, "cs");
    const link = panel.locator('[data-section="contact"]').getByRole("link", { name: "Download CV" });

    await expect(link).toHaveAttribute("href", site.cv);
    await expect(link).toHaveAttribute("download", "");

    const response = await request.get(site.cv);
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("application/pdf");

    const download = page.waitForEvent("download");
    await link.click();
    expect((await download).suggestedFilename()).toBe(site.cv.split("/").pop());
  });
});
